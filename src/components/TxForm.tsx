import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { createTx, deleteTx, getSetting, listAccounts, listCategories, setSetting, updateTx } from '@/db/repo';
import { useQuery } from '@/db/store';
import type { TxType, TxView } from '@/db/types';
import { dateTime, signed } from '@/lib/format';
import { deleteReceipt, pickReceipt } from '@/lib/files';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { AccountPicker } from './AccountPicker';
import { AmountInput } from './AmountText';
import { CategoryGrid } from './CategoryGrid';
import { CategorySheet } from './CategorySheet';
import { Icon } from './Icon';
import { pickDateTime } from './pickers';
import { ConfirmDialog, Sheet } from './Sheet';
import { txTitle } from './TransactionItem';
import { Badge, Button, Card, Gap, IconButton, Screen, SegmentedTabs, TextField, TopBar, Txt } from './ui';

export function TxForm({ tx }: { tx?: TxView | null }) {
  const router = useRouter();
  const { c } = useTheme();
  const editing = !!tx;
  const [type, setType] = useState<TxType>(tx?.type ?? 'expense');
  const [amount, setAmount] = useState(tx?.amount ?? 0);
  const [accountId, setAccountId] = useState<number | null>(tx?.account_id ?? null);
  const [toAccountId, setToAccountId] = useState<number | null>(tx?.to_account_id ?? null);
  const [categoryId, setCategoryId] = useState<number | null>(tx?.category_id ?? null);
  const [occurredAt, setOccurredAt] = useState(() => tx?.occurred_at ?? Date.now());
  const [merchant, setMerchant] = useState(tx?.merchant ?? '');
  const [note, setNote] = useState(tx?.note ?? '');
  const [receipt, setReceipt] = useState<string | null>(tx?.receipt_uri ?? null);
  const [picker, setPicker] = useState<null | 'account' | 'from' | 'to'>(null);
  const [catSheet, setCatSheet] = useState(false);
  const [photoSheet, setPhotoSheet] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: accounts } = useQuery(() => listAccounts());
  const catType = type === 'income' ? 'income' : 'expense';
  const { data: categories } = useQuery(() => listCategories(catType), [catType]);

  // Akun bawaan: terakhir dipakai, atau akun pertama.
  useEffect(() => {
    if (editing || accountId != null || !accounts?.length) return;
    getSetting('last_account').then((v) => {
      const id = v ? parseInt(v, 10) : NaN;
      setAccountId(accounts.some((a) => a.id === id) ? id : accounts[0].id);
    });
  }, [accounts, accountId, editing]);

  const account = useMemo(() => accounts?.find((a) => a.id === accountId), [accounts, accountId]);
  const toAccount = useMemo(() => accounts?.find((a) => a.id === toAccountId), [accounts, toAccountId]);

  const changeType = (t: TxType) => {
    if ((t === 'income') !== (type === 'income') || t === 'transfer') setCategoryId(null);
    setType(t);
    setError(null);
  };

  const save = async () => {
    if (amount <= 0) return setError('Isi nominal dulu.');
    if (!accountId) return setError('Pilih akun.');
    if (type === 'transfer' && (!toAccountId || toAccountId === accountId)) return setError('Pilih akun tujuan yang berbeda.');
    setSaving(true);
    const input = {
      type,
      amount,
      account_id: accountId,
      to_account_id: type === 'transfer' ? toAccountId : null,
      category_id: type === 'transfer' ? null : categoryId,
      occurred_at: occurredAt,
      merchant,
      note,
      receipt_uri: receipt,
      source: tx?.source ?? ('manual' as const),
      status: 'confirmed' as const,
    };
    try {
      if (tx) {
        if (tx.receipt_uri && tx.receipt_uri !== receipt) deleteReceipt(tx.receipt_uri);
        await updateTx(tx.id, input);
      } else {
        await createTx(input);
        await setSetting('last_account', String(accountId), true);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const addPhoto = async (src: 'camera' | 'library') => {
    setPhotoSheet(false);
    const uri = await pickReceipt(src);
    if (uri) {
      if (receipt && receipt !== tx?.receipt_uri) deleteReceipt(receipt);
      setReceipt(uri);
    }
  };

  return (
    <Screen
      header={
        <TopBar
          small
          title={editing ? 'Edit transaksi' : 'Tambah transaksi'}
          onBack={() => router.back()}
          backIcon={editing ? 'chevron-left' : 'x'}
          backLabel={editing ? 'Kembali' : 'Tutup'}
          actions={editing ? <IconButton icon="trash" label="Hapus transaksi" color={c.danger} onPress={() => setConfirmDelete(true)} /> : undefined}
        />
      }
      footer={
        <View style={{ gap: space[3] }}>
          {error ? (
            <Txt v="label" color="danger" style={{ textAlign: 'center' }}>
              {error}
            </Txt>
          ) : null}
          <Button size="lg" block onPress={save} disabled={saving}>
            {editing ? (tx?.status === 'needs_check' ? 'Simpan & konfirmasi' : 'Simpan perubahan') : 'Simpan'}
          </Button>
        </View>
      }
    >
      <SegmentedTabs
        items={[
          { value: 'expense', label: 'Pengeluaran', tone: 'expense' },
          { value: 'income', label: 'Pemasukan', tone: 'income' },
          { value: 'transfer', label: 'Transfer', tone: 'transfer' },
        ]}
        value={type}
        onChange={changeType}
      />
      <View style={{ paddingTop: space[8], paddingBottom: space[6] }}>
        <AmountInput value={amount} onChange={setAmount} kind={type} autoFocus={!editing} />
        {tx && (tx.source === 'auto' || tx.status === 'needs_check') ? (
          <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: space[3] }}>
            {tx.source === 'auto' ? <Badge kind="auto" /> : null}
            {tx.status === 'needs_check' ? <Badge kind="check" /> : null}
          </View>
        ) : null}
      </View>

      {tx?.raw_text ? (
        <View style={{ backgroundColor: c.surface, borderRadius: radius.md, padding: 12, marginBottom: space[5] }}>
          <Txt v="caption" color="inkMuted" style={{ marginBottom: 4 }}>
            Dari notifikasi
          </Txt>
          <Txt v="meta" color="inkStrong">
            {tx.raw_text}
          </Txt>
        </View>
      ) : null}

      {type === 'transfer' ? (
        <View style={{ gap: space[4] }}>
          <TextField label="Dari akun" icon="wallet" trailing="chevron-down" readOnly value={account?.name ?? ''} placeholder="Pilih akun" onPress={() => setPicker('from')} />
          <TextField label="Ke akun" icon="transfer" trailing="chevron-down" readOnly value={toAccount?.name ?? ''} placeholder="Pilih akun tujuan" onPress={() => setPicker('to')} />
        </View>
      ) : (
        <Card>
          <Txt v="heading" style={{ marginBottom: space[3] }}>
            Kategori
          </Txt>
          <CategoryGrid
            type={catType}
            items={(categories ?? []).map((x) => ({ key: x.id, label: x.name, icon: x.icon }))}
            value={categoryId}
            onChange={(k) => setCategoryId(Number(k))}
            onAdd={() => setCatSheet(true)}
          />
        </Card>
      )}

      <View style={{ gap: space[4], marginTop: space[5] }}>
        {type !== 'transfer' ? (
          <TextField label="Akun" icon="wallet" trailing="chevron-down" readOnly value={account?.name ?? ''} placeholder="Pilih akun" onPress={() => setPicker('account')} />
        ) : null}
        <TextField
          label="Tanggal & jam"
          icon="calendar"
          trailing="chevron-down"
          readOnly
          value={dateTime(occurredAt)}
          onPress={async () => {
            const v = await pickDateTime(occurredAt);
            if (v) setOccurredAt(v);
          }}
        />
        <TextField label={type === 'income' ? 'Dari' : 'Merchant'} icon="store" value={merchant} onChangeText={setMerchant} placeholder={type === 'income' ? 'Mis. Gaji Desember' : 'Mis. Indomaret'} maxLength={80} />
        <TextField label="Catatan" icon="note" value={note} onChangeText={setNote} placeholder="Opsional" multiline maxLength={500} />
      </View>

      <Txt v="labelStrong" style={{ marginTop: space[5], marginBottom: 6 }}>
        Foto struk
      </Txt>
      <View style={{ flexDirection: 'row', gap: space[3] }}>
        <Pressable
          onPress={() => setPhotoSheet(true)}
          accessibilityRole="button"
          accessibilityLabel="Tambah foto struk"
          style={{ width: 76, height: 76, borderRadius: radius.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.sage, alignItems: 'center', justifyContent: 'center', gap: 4 }}
        >
          <Icon name="camera" size={22} color={c.inkStrong} />
          <Txt v="caption">{receipt ? 'Ganti' : 'Tambah'}</Txt>
        </Pressable>
        {receipt ? (
          <View>
            <Image source={{ uri: receipt }} style={{ width: 76, height: 76, borderRadius: radius.lg }} contentFit="cover" accessibilityLabel="Foto struk" />
            <Pressable
              onPress={() => setReceipt(null)}
              accessibilityRole="button"
              accessibilityLabel="Hapus foto struk"
              hitSlop={8}
              style={{ position: 'absolute', top: -8, right: -8, width: 26, height: 26, borderRadius: 13, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name="x" size={14} stroke={2.2} color={c.onDanger} />
            </Pressable>
          </View>
        ) : null}
      </View>

      {editing ? (
        <>
          <Gap />
          <Button variant="danger-outline" icon="trash" block onPress={() => setConfirmDelete(true)}>
            Hapus transaksi
          </Button>
        </>
      ) : null}

      <AccountPicker
        visible={picker != null}
        title={picker === 'to' ? 'Ke akun' : picker === 'from' ? 'Dari akun' : 'Pilih akun'}
        accounts={accounts ?? []}
        value={picker === 'to' ? toAccountId : accountId}
        exclude={picker === 'to' ? accountId : picker === 'from' ? toAccountId : null}
        onPick={(id) => (picker === 'to' ? setToAccountId(id) : setAccountId(id))}
        onClose={() => setPicker(null)}
        onAdd={() => {
          setPicker(null);
          router.push('/akun-form');
        }}
      />
      <CategorySheet visible={catSheet} type={catType} onClose={() => setCatSheet(false)} onSaved={(id) => setCategoryId(id)} />
      <Sheet visible={photoSheet} onClose={() => setPhotoSheet(false)} title="Foto struk" scroll={false}>
        <View style={{ gap: space[3] }}>
          <Button variant="secondary" icon="camera" onPress={() => addPhoto('camera')}>
            Ambil foto
          </Button>
          <Button variant="secondary" icon="image" onPress={() => addPhoto('library')}>
            Pilih dari galeri
          </Button>
        </View>
      </Sheet>
      <ConfirmDialog
        visible={confirmDelete}
        title="Hapus transaksi ini?"
        body={tx ? `${txTitle(tx)} · ${signed(tx.amount, tx.type)} akan dihapus dan saldo ${tx.account_name ?? 'akun'} ikut berubah. Tindakan ini tidak bisa dibatalkan.` : undefined}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          if (tx) {
            await deleteTx(tx.id);
            deleteReceipt(tx.receipt_uri);
          }
          router.back();
        }}
      />
    </Screen>
  );
}
