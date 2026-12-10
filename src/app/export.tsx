import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { pickDateTime } from '@/components/pickers';
import { Alert, Button, Chip, Gap, Screen, TopBar, Txt } from '@/components/ui';
import { listAccounts, listTx } from '@/db/repo';
import { useQuery } from '@/db/store';
import { toCsv } from '@/lib/csv';
import { shareText } from '@/lib/files';
import { monthRange, monthShortLabel, rangeLabel, startOfDay, yearRange, type Range } from '@/lib/format';
import { space } from '@/theme/tokens';

type P = 'this' | 'last' | 'year' | 'all' | 'custom';

export default function Export() {
  const router = useRouter();
  const now = new Date();
  const [p, setP] = useState<P>('this');
  const [custom, setCustom] = useState<Range | null>(null);
  const [accountIds, setAccountIds] = useState<number[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const { data: accounts } = useQuery(() => listAccounts(true));

  const range: Range | null =
    p === 'this'
      ? monthRange(now.getFullYear(), now.getMonth())
      : p === 'last'
        ? monthRange(now.getFullYear(), now.getMonth() - 1)
        : p === 'year'
          ? yearRange(now.getFullYear())
          : p === 'custom'
            ? custom
            : null;

  const filter = { from: range?.from, to: range?.to, accountIds };
  const { data: rows } = useQuery(() => listTx(filter), [JSON.stringify(filter)]);
  const last = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const pickCustom = async () => {
    const from = await pickDateTime(Date.now() - 30 * 86_400_000, false);
    if (from == null) return;
    const to = await pickDateTime(Date.now(), false);
    if (to == null) return;
    setCustom({ from: startOfDay(Math.min(from, to)), to: startOfDay(Math.max(from, to)) + 86_400_000 });
    setP('custom');
  };

  const run = async () => {
    const list = rows ?? [];
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    await shareText(`arus-transaksi-${stamp}.csv`, toCsv(list), 'text/csv');
    setMsg(`${list.length} transaksi diekspor.`);
  };

  return (
    <Screen
      header={<TopBar small title="Export CSV / Excel" onBack={() => router.back()} />}
      footer={
        <Button size="lg" block icon="download" disabled={!rows?.length} onPress={run}>
          {rows?.length ? `Export ${rows.length} transaksi` : 'Tidak ada transaksi'}
        </Button>
      }
    >
      <Txt v="overline" style={{ marginBottom: space[2] }}>
        Periode
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        <Chip label="Bulan ini" selected={p === 'this'} onPress={() => setP('this')} />
        <Chip label={monthShortLabel(last.getFullYear(), last.getMonth())} selected={p === 'last'} onPress={() => setP('last')} />
        <Chip label={`Tahun ${now.getFullYear()}`} selected={p === 'year'} onPress={() => setP('year')} />
        <Chip label="Semua" selected={p === 'all'} onPress={() => setP('all')} />
        <Chip label={p === 'custom' && custom ? rangeLabel(custom) : 'Pilih rentang'} icon="calendar" selected={p === 'custom'} onPress={pickCustom} />
      </View>
      <Gap />
      <Txt v="overline" style={{ marginBottom: space[2] }}>
        Akun
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        <Chip label="Semua akun" selected={!accountIds.length} onPress={() => setAccountIds([])} />
        {(accounts ?? []).map((a) => (
          <Chip
            key={a.id}
            label={a.name}
            selected={accountIds.includes(a.id)}
            onPress={() => setAccountIds((ids) => (ids.includes(a.id) ? ids.filter((x) => x !== a.id) : [...ids, a.id]))}
          />
        ))}
      </View>
      <Gap />
      <Alert tone="info">
        File CSV memakai pemisah titik koma dan bisa langsung dibuka di Excel atau Google Sheets. Pengeluaran ditulis negatif. Pilih tujuan simpan atau aplikasi di lembar bagikan.
      </Alert>
      {msg ? (
        <>
          <Gap h={space[3]} />
          <Alert tone="income">{msg}</Alert>
        </>
      ) : null}
    </Screen>
  );
}
