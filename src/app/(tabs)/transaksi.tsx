import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickDateTime } from '@/components/pickers';
import { Sheet } from '@/components/Sheet';
import { DateHeader, TransactionItem } from '@/components/TransactionItem';
import { Button, Chip, ChipRow, EmptyState, IconButton, SearchField, TopBar, Txt } from '@/components/ui';
import { useDeleteTx } from '@/components/useDeleteTx';
import { listAccounts, listCategories, listTx, type TxFilter } from '@/db/repo';
import { useQuery } from '@/db/store';
import type { TxType, TxView } from '@/db/types';
import { dayLabel, monthRange, monthShortLabel, MONTHS, rangeLabel, startOfDay, type Range } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

type Period = { kind: 'month'; y: number; m: number } | { kind: 'all' } | { kind: 'range'; from: number; to: number };
type TypeFilter = 'all' | TxType;

interface Filters {
  period: Period;
  accounts: number[];
  categories: number[];
  type: TypeFilter;
  needsCheck: boolean;
}

const now = new Date();
const DEFAULT: Filters = { period: { kind: 'month', y: now.getFullYear(), m: now.getMonth() }, accounts: [], categories: [], type: 'all', needsCheck: false };

function periodRange(p: Period): Range | null {
  if (p.kind === 'month') return monthRange(p.y, p.m);
  if (p.kind === 'range') return { from: p.from, to: p.to };
  return null;
}

function periodLabel(p: Period) {
  if (p.kind === 'month') return monthShortLabel(p.y, p.m);
  if (p.kind === 'range') return rangeLabel(p);
  return 'Semua waktu';
}

const TYPE_LABEL: Record<TypeFilter, string> = { all: 'Semua', expense: 'Keluar', income: 'Masuk', transfer: 'Transfer' };

export default function Transaksi() {
  const router = useRouter();
  const params = useLocalSearchParams<{ needs?: string }>();
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [f, setF] = useState<Filters>(() => (params.needs === '1' ? { ...DEFAULT, needsCheck: true, period: { kind: 'all' } } : DEFAULT));
  const [sheet, setSheet] = useState(false);
  const del = useDeleteTx();

  const { data: accounts } = useQuery(() => listAccounts(true));
  const { data: categories } = useQuery(() => listCategories());

  const range = periodRange(f.period);
  const filter: TxFilter = {
    from: range?.from,
    to: range?.to,
    accountIds: f.accounts,
    categoryIds: f.categories,
    types: f.type === 'all' ? undefined : [f.type],
    needsCheck: f.needsCheck,
    search,
  };
  const { data: txs } = useQuery(() => listTx(filter), [JSON.stringify(filter)]);

  const sections = useMemo(() => {
    const map = new Map<number, TxView[]>();
    (txs ?? []).forEach((t) => {
      const d = startOfDay(t.occurred_at);
      if (!map.has(d)) map.set(d, []);
      map.get(d)!.push(t);
    });
    return [...map.entries()].map(([day, data]) => ({
      day,
      data,
      total: data.reduce((s, t) => s + (t.type === 'income' ? t.amount : t.type === 'expense' ? -t.amount : 0), 0),
    }));
  }, [txs]);

  const activeCount = (f.accounts.length ? 1 : 0) + (f.categories.length ? 1 : 0) + (f.type !== 'all' ? 1 : 0);
  const subtitle = `${txs?.length ?? 0} transaksi · ${f.period.kind === 'month' ? MONTHS[f.period.m] : periodLabel(f.period)}`;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      <TopBar title="Transaksi" subtitle={subtitle} actions={<IconButton icon="filter" label="Filter" variant={activeCount ? 'soft' : 'default'} onPress={() => setSheet(true)} />} />
      <View style={{ paddingHorizontal: space[4], gap: space[3], paddingBottom: space[1] }}>
        <SearchField value={search} onChangeText={setSearch} placeholder="Cari merchant, catatan, nominal…" />
        <ChipRow>
          <Chip label={periodLabel(f.period)} selected dropdown icon="calendar" onPress={() => setSheet(true)} />
          <Chip label={f.accounts.length ? `Akun (${f.accounts.length})` : 'Akun'} selected={!!f.accounts.length} dropdown onPress={() => setSheet(true)} />
          <Chip label={f.categories.length ? `Kategori (${f.categories.length})` : 'Kategori'} selected={!!f.categories.length} dropdown onPress={() => setSheet(true)} />
          <Chip label={f.type === 'all' ? 'Jenis' : TYPE_LABEL[f.type]} selected={f.type !== 'all'} dropdown onPress={() => setSheet(true)} />
          <Chip label="Perlu dicek" icon="alert" selected={f.needsCheck} onPress={() => setF((x) => ({ ...x, needsCheck: !x.needsCheck }))} />
        </ChipRow>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(t) => String(t.id)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: space[4], paddingBottom: space[8] }}
        renderSectionHeader={({ section }) => <DateHeader label={dayLabel(section.day)} total={section.total} />}
        renderItem={({ item, index, section }) => {
          const first = index === 0;
          const last = index === section.data.length - 1;
          return (
            <View
              style={{
                backgroundColor: c.surface,
                overflow: 'hidden',
                borderTopLeftRadius: first ? radius.lg : 0,
                borderTopRightRadius: first ? radius.lg : 0,
                borderBottomLeftRadius: last ? radius.lg : 0,
                borderBottomRightRadius: last ? radius.lg : 0,
                boxShadow: first && last ? shadow.card : undefined,
              }}
            >
              {!first ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 70 }} /> : null}
              <TransactionItem
                tx={item}
                onPress={() => router.push({ pathname: '/tx/[id]', params: { id: String(item.id) } })}
                onEdit={() => router.push({ pathname: '/tx/[id]', params: { id: String(item.id) } })}
                onDelete={() => del.ask(item)}
              />
            </View>
          );
        }}
        ListEmptyComponent={
          txs ? (
            <EmptyState
              icon="search"
              title={search || activeCount || f.needsCheck ? 'Tidak ada yang cocok' : 'Belum ada transaksi'}
              body={search || activeCount || f.needsCheck ? 'Coba ubah kata kunci atau filter.' : 'Transaksi bulan ini akan muncul di sini.'}
            />
          ) : undefined
        }
      />

      <FilterSheet
        visible={sheet}
        value={f}
        accounts={(accounts ?? []).map((a) => ({ id: a.id, label: a.name }))}
        categories={(categories ?? []).map((x) => ({ id: x.id, label: x.type === 'income' ? `${x.name} (masuk)` : x.name }))}
        onClose={() => setSheet(false)}
        onApply={(v) => {
          setF(v);
          setSheet(false);
        }}
      />
      {del.dialog}
    </View>
  );
}

function FilterSheet({
  visible,
  value,
  accounts,
  categories,
  onClose,
  onApply,
}: {
  visible: boolean;
  value: Filters;
  accounts: { id: number; label: string }[];
  categories: { id: number; label: string }[];
  onClose: () => void;
  onApply: (f: Filters) => void;
}) {
  const [d, setD] = useState<Filters>(value);
  // Setiap sheet dibuka, mulai dari filter yang sedang aktif.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setD(value);
  }

  const months = Array.from({ length: 6 }).map((_, i) => {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return { y: dt.getFullYear(), m: dt.getMonth() };
  });
  const toggle = (arr: number[], id: number) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  const count = (d.accounts.length ? 1 : 0) + (d.categories.length ? 1 : 0) + (d.type !== 'all' ? 1 : 0) + (d.needsCheck ? 1 : 0) + 1;

  const pickRange = async () => {
    const from = await pickDateTime(Date.now() - 7 * 86_400_000, false);
    if (from == null) return;
    const to = await pickDateTime(Math.max(from, Date.now()), false);
    if (to == null) return;
    setD((x) => ({ ...x, period: { kind: 'range', from: startOfDay(Math.min(from, to)), to: startOfDay(Math.max(from, to)) + 86_400_000 } }));
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Filter"
      footer={
        <>
          <Button variant="secondary" style={{ flex: 1 }} onPress={() => setD(DEFAULT)}>
            Reset
          </Button>
          <Button style={{ flex: 2 }} onPress={() => onApply(d)}>
            {`Terapkan (${count})`}
          </Button>
        </>
      }
    >
      <FilterSection title="Bulan">
        {months.map((mo) => (
          <Chip
            key={`${mo.y}-${mo.m}`}
            label={monthShortLabel(mo.y, mo.m)}
            selected={d.period.kind === 'month' && d.period.y === mo.y && d.period.m === mo.m}
            onPress={() => setD((x) => ({ ...x, period: { kind: 'month', ...mo } }))}
          />
        ))}
        <Chip label="Semua waktu" selected={d.period.kind === 'all'} onPress={() => setD((x) => ({ ...x, period: { kind: 'all' } }))} />
        <Chip label={d.period.kind === 'range' ? rangeLabel(d.period) : 'Pilih rentang'} icon="calendar" selected={d.period.kind === 'range'} onPress={pickRange} />
      </FilterSection>
      <FilterSection title="Akun">
        {accounts.map((a) => (
          <Chip key={a.id} label={a.label} selected={d.accounts.includes(a.id)} onPress={() => setD((x) => ({ ...x, accounts: toggle(x.accounts, a.id) }))} />
        ))}
      </FilterSection>
      <FilterSection title="Kategori">
        {categories.map((a) => (
          <Chip key={a.id} label={a.label} selected={d.categories.includes(a.id)} onPress={() => setD((x) => ({ ...x, categories: toggle(x.categories, a.id) }))} />
        ))}
      </FilterSection>
      <FilterSection title="Jenis">
        {(['all', 'expense', 'income', 'transfer'] as TypeFilter[]).map((t) => (
          <Chip key={t} label={TYPE_LABEL[t]} selected={d.type === t} onPress={() => setD((x) => ({ ...x, type: t }))} />
        ))}
      </FilterSection>
      <FilterSection title="Status">
        <Chip label="Perlu dicek" icon="alert" selected={d.needsCheck} onPress={() => setD((x) => ({ ...x, needsCheck: !x.needsCheck }))} />
      </FilterSection>
    </Sheet>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: space[5] }}>
      <Txt v="overline" style={{ marginBottom: space[2] }}>
        {title}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>{children}</View>
    </View>
  );
}
