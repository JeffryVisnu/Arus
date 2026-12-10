import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AmountText } from '@/components/AmountText';
import { BarChart, CategoryLegend, DonutChart, toSlices } from '@/components/charts';
import { pickDateTime } from '@/components/pickers';
import { SettingGroup, SettingRow } from '@/components/SettingRow';
import { Card, EmptyState, Gap, IconButton, Screen, SegmentedTabs, TopBar, Txt } from '@/components/ui';
import { sumByCategory, totals } from '@/db/repo';
import { useQuery } from '@/db/store';
import { monthLabel, monthRange, MONTHS_SHORT, rangeLabel, startOfDay, weekRange, yearRange, type Range } from '@/lib/format';
import { space } from '@/theme/tokens';

type PeriodKind = 'week' | 'month' | 'year' | 'custom';

export default function Laporan() {
  const router = useRouter();
  const [kind, setKind] = useState<PeriodKind>('month');
  const [offset, setOffset] = useState(0);
  const [custom, setCustom] = useState<Range | null>(null);

  const now = new Date();
  let range: Range;
  let label: string;
  if (kind === 'week') {
    const ref = new Date(now);
    ref.setDate(ref.getDate() + offset * 7);
    range = weekRange(ref);
    label = rangeLabel(range);
  } else if (kind === 'year') {
    range = yearRange(now.getFullYear() + offset);
    label = String(now.getFullYear() + offset);
  } else if (kind === 'custom' && custom) {
    range = custom;
    label = rangeLabel(custom);
  } else {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    range = monthRange(d.getFullYear(), d.getMonth());
    label = monthLabel(d.getFullYear(), d.getMonth());
  }

  // Bulan acuan untuk bar chart: akhir periode terpilih.
  const anchor = new Date(range.to - 1);
  const { data: cats } = useQuery(() => sumByCategory(range.from, range.to), [range.from, range.to]);
  const { data: sum } = useQuery(() => totals(range.from, range.to), [range.from, range.to]);
  const { data: series } = useQuery(async () => {
    const out = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(anchor.getFullYear(), anchor.getMonth() - i, 1);
      const r = monthRange(d.getFullYear(), d.getMonth());
      const t = await totals(r.from, r.to);
      out.push({ month: MONTHS_SHORT[d.getMonth()], income: t.income, expense: t.expense, current: i === 0 });
    }
    return out;
  }, [anchor.getFullYear(), anchor.getMonth()]);

  const expense = sum?.expense ?? 0;
  const income = sum?.income ?? 0;
  const slices = toSlices(cats ?? []);
  const allSlices = (cats ?? []).map((r, i) => ({ label: r.name, value: r.total, icon: r.icon, color: i < 5 ? `chart-${i + 1}` : 'chart-6' }));
  const monthsWithData = (series ?? []).filter((s) => s.expense > 0);
  const avg = monthsWithData.length ? Math.round(monthsWithData.reduce((s, x) => s + x.expense, 0) / monthsWithData.length) : 0;
  const saved = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
  const periodName = kind === 'week' ? 'minggu ini' : kind === 'year' ? 'tahun ini' : kind === 'custom' ? 'periode ini' : 'bulan ini';

  const pickCustom = async () => {
    const from = await pickDateTime(custom?.from ?? Date.now() - 30 * 86_400_000, false);
    if (from == null) return;
    const to = await pickDateTime(custom ? custom.to - 1 : Date.now(), false);
    if (to == null) return;
    setCustom({ from: startOfDay(Math.min(from, to)), to: startOfDay(Math.max(from, to)) + 86_400_000 });
  };

  return (
    <Screen header={<TopBar title="Laporan" actions={<IconButton icon="download" label="Export" onPress={() => router.push('/export')} />} />}>
      <SegmentedTabs
        items={[
          { value: 'week', label: 'Minggu' },
          { value: 'month', label: 'Bulan' },
          { value: 'year', label: 'Tahun' },
          { value: 'custom', label: 'Kustom' },
        ]}
        value={kind}
        onChange={(k) => {
          setKind(k);
          setOffset(0);
          if (k === 'custom' && !custom) pickCustom();
        }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space[3] }}>
        <IconButton icon="chevron-left" label="Periode sebelumnya" onPress={() => (kind === 'custom' ? pickCustom() : setOffset((o) => o - 1))} />
        <Txt v="heading" onPress={kind === 'custom' ? pickCustom : undefined}>
          {label}
        </Txt>
        <IconButton icon="chevron-right" label="Periode berikutnya" onPress={() => (kind === 'custom' ? pickCustom() : setOffset((o) => Math.min(o + 1, 0)))} />
      </View>

      <Gap h={space[4]} />
      <Card style={{ gap: space[5] }}>
        {expense > 0 ? (
          <>
            <DonutChart data={slices} label="Total pengeluaran" total={expense} />
            <CategoryLegend data={slices} />
          </>
        ) : (
          <EmptyState icon="chart" title="Belum ada pengeluaran" body={`Pengeluaran ${periodName} akan tampil per kategori di sini.`} />
        )}
      </Card>

      <Gap />
      <Card>
        <Txt v="heading" style={{ marginBottom: space[3] }}>
          Pemasukan vs pengeluaran
        </Txt>
        {series ? <BarChart data={series} /> : <View style={{ height: 190 }} />}
      </Card>

      <Gap />
      <View style={{ flexDirection: 'row', gap: space[3] }}>
        <Card style={{ flex: 1, gap: space[2] }}>
          <Txt v="label" color="inkMuted">
            Rata-rata keluar/bulan
          </Txt>
          <AmountText value={avg} size="lg" kind="strong" style={{ fontSize: 20, lineHeight: 26 }} />
          <Txt v="caption" color="inkMuted">
            {`${monthsWithData.length} bulan terakhir`}
          </Txt>
        </Card>
        <Card style={{ flex: 1, gap: space[2] }}>
          <Txt v="label" color="inkMuted">
            {`Ditabung ${periodName}`}
          </Txt>
          <Txt v="amountLg" color={saved < 0 ? 'danger' : 'inkStrong'} style={{ fontSize: 20, lineHeight: 26 }}>
            {income > 0 ? `${saved}%` : '–'}
          </Txt>
          <Txt v="caption" color="inkMuted">
            {income > 0 ? (saved < 0 ? 'Pengeluaran melebihi pemasukan' : 'dari pemasukan') : 'Belum ada pemasukan'}
          </Txt>
        </Card>
      </View>

      {allSlices.length > 0 ? (
        <>
          <Gap />
          <Txt v="heading" style={{ marginBottom: space[3] }}>
            Kategori terbesar
          </Txt>
          <Card>
            <CategoryLegend data={allSlices} total={expense} />
          </Card>
        </>
      ) : null}

      <SettingGroup>
        <SettingRow icon="flag" title="Anggaran" desc="Batas pengeluaran per kategori setiap bulan" onPress={() => router.push('/anggaran')} />
        <SettingRow icon="download" title="Export CSV" desc="Unduh transaksi per periode & akun" onPress={() => router.push('/export')} />
      </SettingGroup>
    </Screen>
  );
}
