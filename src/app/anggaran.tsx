import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { AmountText } from '@/components/AmountText';
import { BudgetRow } from '@/components/BudgetRow';
import { CategoryGrid } from '@/components/CategoryGrid';
import { ConfirmDialog, Sheet } from '@/components/Sheet';
import { Alert, Button, Card, EmptyState, Gap, IconButton, ProgressBar, Screen, TextField, TopBar, Txt } from '@/components/ui';
import { deleteBudget, listBudgets, listCategories, upsertBudget, type BudgetView } from '@/db/repo';
import { useQuery } from '@/db/store';
import { currentMonth, daysLeftInMonth, monthLabel, parseAmount, rp, thousands } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export default function Anggaran() {
  const router = useRouter();
  const { c, shadow } = useTheme();
  const month = currentMonth();
  const now = new Date();
  const { data: budgets } = useQuery(() => listBudgets(month.from, month.to));
  const [edit, setEdit] = useState<BudgetView | 'new' | null>(null);

  const list = [...(budgets ?? [])].sort((a, b) => b.spent / b.amount - a.spent / a.amount);
  const spent = list.reduce((s, b) => s + b.spent, 0);
  const limit = list.reduce((s, b) => s + b.amount, 0);
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const over = list.filter((b) => b.spent > b.amount);
  const days = daysLeftInMonth(now);

  return (
    <Screen
      header={
        <TopBar
          title="Anggaran"
          subtitle={`${monthLabel(now.getFullYear(), now.getMonth())} · ${days === 0 ? 'hari terakhir' : `${days} hari lagi`}`}
          onBack={() => router.back()}
          actions={<IconButton icon="plus" label="Tambah anggaran" onPress={() => setEdit('new')} />}
        />
      }
    >
      {list.length ? (
        <>
          <Card style={{ gap: space[3] }}>
            <Txt v="label" color="inkMuted">
              Total anggaran bulan ini
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
              <AmountText value={spent} size="lg" kind="strong" />
              <Txt v="body" color="inkMuted">
                {`/ ${rp(limit)}`}
              </Txt>
            </View>
            <ProgressBar value={spent} max={limit} label={`${pct}% terpakai`} />
            <Txt v="meta" color={spent > limit ? 'danger' : pct >= 80 ? 'warningInk' : 'inkMuted'}>
              {spent > limit ? `${pct}% terpakai · Lewat ${rp(spent - limit)}` : `${pct}% terpakai · Sisa ${rp(limit - spent)}`}
            </Txt>
          </Card>

          {over.length ? (
            <>
              <Gap h={space[4]} />
              <Alert tone="danger" title={over.length === 1 ? `${over[0].name} lewat anggaran` : `${over.length} kategori lewat anggaran`}>
                {over.map((b) => `${b.name}: lewat ${rp(b.spent - b.amount)}`).join('\n')}
              </Alert>
            </>
          ) : null}

          <Gap />
          <Txt v="heading" style={{ marginBottom: space[3] }}>
            Per kategori
          </Txt>
          <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, boxShadow: shadow.card, overflow: 'hidden' }}>
            {list.map((b, i) => (
              <View key={b.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 70 }} /> : null}
                <BudgetRow category={b.name} icon={b.icon} spent={b.spent} limit={b.amount} onPress={() => setEdit(b)} />
              </View>
            ))}
          </View>
        </>
      ) : budgets ? (
        <Card>
          <EmptyState
            icon="flag"
            title="Belum ada anggaran"
            body="Tentukan batas bulanan per kategori. Arus memberi tanda saat terpakai 80% dan saat lewat batas."
            action={
              <Button icon="plus" onPress={() => setEdit('new')}>
                Tambah anggaran
              </Button>
            }
          />
        </Card>
      ) : null}
      <BudgetSheet edit={edit} existing={(budgets ?? []).map((b) => b.category_id)} onClose={() => setEdit(null)} />
    </Screen>
  );
}

function BudgetSheet({ edit, existing, onClose }: { edit: BudgetView | 'new' | null; existing: number[]; onClose: () => void }) {
  const { data: cats } = useQuery(() => listCategories('expense'));
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [amount, setAmount] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [lastEdit, setLastEdit] = useState<typeof edit>(null);
  if (edit !== lastEdit) {
    setLastEdit(edit);
    setCategoryId(edit && edit !== 'new' ? edit.category_id : null);
    setAmount(edit && edit !== 'new' ? edit.amount : 0);
  }
  const isNew = edit === 'new';
  const available = (cats ?? []).filter((x) => !isNew || !existing.includes(x.id));

  return (
    <>
      <Sheet
        visible={!!edit && !confirm}
        onClose={onClose}
        title={isNew ? 'Tambah anggaran' : `Anggaran ${typeof edit === 'object' && edit ? edit.name : ''}`}
        footer={
          <>
            {isNew ? (
              <Button variant="secondary" style={{ flex: 1 }} onPress={onClose}>
                Batal
              </Button>
            ) : (
              <Button variant="danger-outline" style={{ flex: 1 }} onPress={() => setConfirm(true)}>
                Hapus
              </Button>
            )}
            <Button
              style={{ flex: 1 }}
              disabled={!categoryId || amount <= 0}
              onPress={async () => {
                if (categoryId) await upsertBudget(categoryId, amount);
                onClose();
              }}
            >
              Simpan
            </Button>
          </>
        }
      >
        {isNew ? (
          <>
            <Txt v="labelStrong" style={{ marginBottom: space[3] }}>
              Kategori
            </Txt>
            {available.length ? (
              <CategoryGrid items={available.map((x) => ({ key: x.id, label: x.name, icon: x.icon }))} value={categoryId} onChange={(k) => setCategoryId(Number(k))} />
            ) : (
              <Txt v="body" color="inkMuted">
                Semua kategori pengeluaran sudah punya anggaran.
              </Txt>
            )}
            <Gap h={space[5]} />
          </>
        ) : null}
        <TextField
          label="Batas per bulan"
          icon="wallet"
          value={amount ? thousands(amount) : ''}
          onChangeText={(t) => setAmount(parseAmount(t))}
          keyboardType="number-pad"
          placeholder="Mis. 1.500.000"
          hint="Peringatan muncul saat terpakai 80% dan saat lewat batas."
        />
        <Gap h={space[4]} />
      </Sheet>
      <ConfirmDialog
        visible={confirm}
        title="Hapus anggaran ini?"
        body={edit && edit !== 'new' ? `Batas ${rp(edit.amount)} untuk ${edit.name} dihapus. Transaksinya tidak ikut terhapus.` : undefined}
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          setConfirm(false);
          if (edit && edit !== 'new') await deleteBudget(edit.id);
          onClose();
        }}
      />
    </>
  );
}
