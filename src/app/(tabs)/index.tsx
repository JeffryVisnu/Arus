import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { AccountCard, AccountCarousel } from '@/components/AccountCard';
import { AmountText } from '@/components/AmountText';
import { Icon } from '@/components/Icon';
import { TransactionItem, TxList } from '@/components/TransactionItem';
import { Alert, Card, EmptyState, Gap, IconButton, IconTile, ProgressBar, Screen, SectionHeader, TopBar, Txt } from '@/components/ui';
import { useDeleteTx } from '@/components/useDeleteTx';
import { countNeedsCheck, listAccounts, listTx, totals } from '@/db/repo';
import { useQuery } from '@/db/store';
import { currentMonth, greeting, longDate, MONTHS, rp, time } from '@/lib/format';
import { settingOn, toggleSetting, useSettings } from '@/lib/settings';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

export default function Beranda() {
  const router = useRouter();
  const { c } = useTheme();
  const { settings } = useSettings();
  const hidden = settingOn(settings, 'hide_balance');
  const month = currentMonth();
  const { data: accounts } = useQuery(() => listAccounts());
  const { data: sum } = useQuery(() => totals(month.from, month.to));
  const { data: recent } = useQuery(() => listTx({ limit: 5 }));
  const { data: needs } = useQuery(countNeedsCheck);
  const del = useDeleteTx();

  const total = (accounts ?? []).reduce((s, a) => s + a.balance, 0);
  const income = sum?.income ?? 0;
  const expense = sum?.expense ?? 0;
  const pct = income > 0 ? Math.round((expense / income) * 100) : 0;
  const now = new Date();

  return (
    <Screen
      header={
        <TopBar
          title={greeting(now)}
          subtitle={longDate(now.getTime())}
          actions={
            <IconButton icon="bell" label={needs ? `Review otomatis, ${needs} perlu dicek` : 'Review otomatis'} variant="surface" badge={!!needs} onPress={() => router.push('/review')} />
          }
        />
      }
    >
      {/* BalanceHero */}
      <View style={{ paddingTop: space[6], paddingBottom: space[6] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Txt v="labelStrong">Total saldo semua akun</Txt>
          <Pressable
            onPress={() => toggleSetting('hide_balance', !hidden)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
            hitSlop={12}
          >
            <Icon name={hidden ? 'eye-off' : 'eye'} size={20} color={c.inkStrong} />
          </Pressable>
        </View>
        <AmountText value={total} size="display" hidden={hidden} kind={total < 0 ? 'expense' : 'neutral'} style={{ marginTop: space[1] }} />
        <Txt v="caption" color="inkMuted" style={{ marginTop: space[1] }}>
          Diperbarui {time(now.getTime())} · {accounts?.length ?? 0} akun
        </Txt>
      </View>

      {/* SummaryPair */}
      <Card>
        <Txt v="overline" style={{ marginBottom: space[3] }}>
          {MONTHS[now.getMonth()]} ini
        </Txt>
        <View style={{ flexDirection: 'row', gap: space[3] }}>
          <SummaryCell icon="arrow-in" tone="income" label="Pemasukan" value={income} kind="income" hidden={hidden} />
          <SummaryCell icon="arrow-out" tone="expense" label="Pengeluaran" value={expense} kind="expense" hidden={hidden} />
        </View>
        <View style={{ marginTop: space[4], gap: space[2] }}>
          <ProgressBar value={expense} max={income || 1} tone="expense" label={`Pengeluaran ${pct}% dari pemasukan`} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt v="meta" color="inkMuted">
              {income > 0 ? `Terpakai ${pct}% dari pemasukan` : 'Belum ada pemasukan bulan ini'}
            </Txt>
            <Txt v="meta" color={income - expense < 0 ? 'danger' : 'inkStrong'}>
              {hidden ? 'Sisa Rp ••••••' : income - expense < 0 ? `Lewat ${rp(expense - income)}` : `Sisa ${rp(income - expense)}`}
            </Txt>
          </View>
        </View>
      </Card>

      <Gap />
      <SectionHeader title="Akun" action="Kelola" onAction={() => router.push('/akun-kategori')} />
      <AccountCarousel onAdd={() => router.push('/akun-form')}>
        {(accounts ?? []).map((a) => (
          <AccountCard
            key={a.id}
            name={a.name}
            kind={a.kind}
            number={a.number}
            balance={a.balance}
            hidden={hidden}
            onPress={() => router.push({ pathname: '/akun-form', params: { id: String(a.id) } })}
          />
        ))}
      </AccountCarousel>

      {needs ? (
        <>
          <Gap />
          <Alert tone="warning" icon="bolt" onPress={() => router.push('/review')}>
            {`${needs} transaksi otomatis perlu dicek`}
          </Alert>
        </>
      ) : null}

      <Gap />
      <SectionHeader title="Transaksi terakhir" action="Lihat semua" onAction={() => router.push('/(tabs)/transaksi')} />
      {recent && recent.length ? (
        <TxList>
          {recent.map((t) => (
            <TransactionItem
              key={t.id}
              tx={t}
              onPress={() => router.push({ pathname: '/tx/[id]', params: { id: String(t.id) } })}
              onEdit={() => router.push({ pathname: '/tx/[id]', params: { id: String(t.id) } })}
              onDelete={() => del.ask(t)}
            />
          ))}
        </TxList>
      ) : recent ? (
        <Card>
          <EmptyState icon="list" title="Belum ada transaksi" body="Ketuk tombol + untuk mencatat, atau aktifkan akses notifikasi agar BCA & GoPay tercatat sendiri." />
        </Card>
      ) : null}
      {del.dialog}
    </Screen>
  );
}

function SummaryCell({ icon, tone, label, value, kind, hidden }: { icon: string; tone: 'income' | 'expense'; label: string; value: number; kind: 'income' | 'expense'; hidden: boolean }) {
  return (
    <View style={{ flex: 1, gap: space[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <IconTile icon={icon} tone={tone} size={28} iconSize={16} />
        <Txt v="label" color="inkMuted">
          {label}
        </Txt>
      </View>
      <AmountText value={value} kind={kind} size="lg" sign={false} hidden={hidden} style={{ fontSize: 20, lineHeight: 26 }} />
    </View>
  );
}
