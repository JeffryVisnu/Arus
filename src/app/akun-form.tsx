import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AmountText } from '@/components/AmountText';
import { ConfirmDialog, Sheet } from '@/components/Sheet';
import { Alert, Button, Chip, Gap, IconButton, Screen, SegmentedTabs, TextField, TopBar, Txt } from '@/components/ui';
import { countAccountTx, createAccount, deleteAccount, getAccount, setAccountArchived, updateAccount } from '@/db/repo';
import type { AccountKind, AccountWithBalance } from '@/db/types';
import { parseAmount, rp, thousands } from '@/lib/format';
import { SOURCES } from '@/notif/sources';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

export default function AkunForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { c } = useTheme();
  const [acc, setAcc] = useState<AccountWithBalance | null | undefined>(id ? undefined : null);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<AccountKind>('bank');
  const [number, setNumber] = useState('');
  const [initial, setInitial] = useState(0);
  const [source, setSource] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<number | null>(null);
  const [adjust, setAdjust] = useState(false);
  const [actual, setActual] = useState('');

  useEffect(() => {
    if (!id) return;
    getAccount(Number(id)).then((a) => {
      setAcc(a);
      if (a) {
        setName(a.name);
        setKind(a.kind);
        setNumber(a.number ?? '');
        setInitial(a.initial_balance);
        setSource(a.notif_source);
      }
    });
  }, [id]);

  if (acc === undefined) return null;
  const editing = !!acc;
  const txEffect = acc ? acc.balance - acc.initial_balance : 0;

  const save = async () => {
    if (!name.trim()) return;
    const input = { name, kind, number: kind === 'cash' ? null : number.replace(/\D/g, '').slice(-4) || null, initial_balance: initial, notif_source: kind === 'cash' ? null : source };
    if (acc) await updateAccount(acc.id, input);
    else await createAccount(input);
    router.back();
  };

  const sources = SOURCES.filter((s) => s.kind === kind);

  return (
    <Screen
      header={
        <TopBar
          small
          title={editing ? 'Ubah akun' : 'Tambah akun'}
          onBack={() => router.back()}
          actions={editing ? <IconButton icon="trash" label="Hapus akun" color={c.danger} onPress={async () => setConfirm(await countAccountTx(acc!.id))} /> : undefined}
        />
      }
      footer={
        <Button size="lg" block disabled={!name.trim()} onPress={save}>
          {editing ? 'Simpan perubahan' : 'Simpan'}
        </Button>
      }
    >
      <SegmentedTabs
        items={[
          { value: 'bank', label: 'Bank' },
          { value: 'ewallet', label: 'E-wallet' },
          { value: 'cash', label: 'Tunai' },
        ]}
        value={kind}
        onChange={(k) => {
          setKind(k);
          if (!SOURCES.some((s) => s.id === source && s.kind === k)) setSource(null);
        }}
      />
      <View style={{ gap: space[4], marginTop: space[5] }}>
        <TextField label="Nama akun" icon={kind === 'bank' ? 'bank' : kind === 'ewallet' ? 'phone' : 'cash'} value={name} onChangeText={setName} placeholder={kind === 'bank' ? 'Mis. BCA' : kind === 'ewallet' ? 'Mis. GoPay' : 'Mis. Dompet'} maxLength={30} />
        {kind !== 'cash' ? (
          <TextField label="4 digit terakhir (opsional)" icon="tag" value={number} onChangeText={(t) => setNumber(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="4821" maxLength={4} />
        ) : null}
        <TextField
          label="Saldo awal"
          icon="wallet"
          value={initial ? `${initial < 0 ? '−' : ''}${thousands(initial)}` : ''}
          onChangeText={(t) => setInitial(parseAmount(t))}
          keyboardType="number-pad"
          placeholder="0"
          hint={editing ? `Saldo sekarang ${rp(acc!.balance)} = saldo awal + transaksi tercatat.` : 'Saldo sebelum transaksi pertama dicatat di Arus.'}
        />
        {editing ? (
          <Button variant="secondary" size="sm" icon="edit" onPress={() => setAdjust(true)} style={{ alignSelf: 'flex-start' }}>
            Samakan dengan saldo asli
          </Button>
        ) : null}
      </View>

      {kind !== 'cash' ? (
        <>
          <Gap />
          <Txt v="heading" style={{ marginBottom: space[2] }}>
            Dibaca otomatis dari
          </Txt>
          <Txt v="meta" color="inkMuted" style={{ marginBottom: space[3] }}>
            Transaksi dari notifikasi aplikasi ini masuk ke akun ini.
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            <Chip label="Dicatat manual" selected={!source} onPress={() => setSource(null)} />
            {sources.map((s) => (
              <Chip key={s.id} label={s.label} icon="bolt" selected={source === s.id} onPress={() => setSource(s.id)} />
            ))}
          </View>
        </>
      ) : null}

      {editing ? (
        <>
          <Gap />
          <Alert tone="info" title="Hapus atau arsipkan">
            Menghapus akun juga menghapus semua transaksinya. Arsipkan bila hanya ingin menyembunyikannya dari Beranda; saldo dan riwayat tetap tersimpan.
          </Alert>
          <View style={{ flexDirection: 'row', gap: space[3], marginTop: space[3] }}>
            <Button
              variant="secondary"
              icon="archive"
              style={{ flex: 1 }}
              onPress={async () => {
                await setAccountArchived(acc!.id, !acc!.archived);
                router.back();
              }}
            >
              {acc!.archived ? 'Keluarkan dari arsip' : 'Arsipkan'}
            </Button>
            <Button variant="danger-outline" icon="trash" style={{ flex: 1 }} onPress={async () => setConfirm(await countAccountTx(acc!.id))}>
              Hapus akun
            </Button>
          </View>
        </>
      ) : null}

      <ConfirmDialog
        visible={confirm != null}
        title="Hapus akun ini?"
        body={`${acc?.name ?? ''}${confirm ? ` beserta ${confirm} transaksinya` : ''} akan dihapus permanen. Pilih Arsipkan bila ingin menyimpan riwayatnya.`}
        confirmLabel={confirm ? `Hapus akun & ${confirm} transaksi` : 'Hapus akun'}
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          setConfirm(null);
          if (acc) await deleteAccount(acc.id);
          router.back();
        }}
      />
      <Sheet
        visible={adjust}
        onClose={() => setAdjust(false)}
        title="Samakan saldo"
        footer={
          <>
            <Button variant="secondary" style={{ flex: 1 }} onPress={() => setAdjust(false)}>
              Batal
            </Button>
            <Button
              style={{ flex: 1 }}
              onPress={() => {
                setInitial(parseAmount(actual) - txEffect);
                setAdjust(false);
              }}
            >
              Pakai saldo ini
            </Button>
          </>
        }
      >
        <Txt v="body" color="inkMuted" style={{ marginBottom: space[4] }}>
          Masukkan saldo yang tertera di aplikasi bank/e-wallet. Arus mengubah saldo awal supaya saldo sekarang sama, tanpa mengubah transaksi.
        </Txt>
        <TextField label="Saldo asli sekarang" icon="wallet" value={actual ? thousands(parseAmount(actual)) : ''} onChangeText={setActual} keyboardType="number-pad" placeholder="0" />
        {acc ? (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: space[3], alignItems: 'baseline' }}>
            <Txt v="meta" color="inkMuted">
              Saldo di Arus:
            </Txt>
            <AmountText value={acc.balance} size="sm" kind="strong" />
          </View>
        ) : null}
      </Sheet>
    </Screen>
  );
}
