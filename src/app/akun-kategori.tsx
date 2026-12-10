import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { accountTone, KIND_ICON, KIND_LABEL } from '@/components/AccountCard';
import { AmountText } from '@/components/AmountText';
import { CategoryGrid } from '@/components/CategoryGrid';
import { CategorySheet } from '@/components/CategorySheet';
import { Icon } from '@/components/Icon';
import { Alert, Badge, Button, Card, Gap, Screen, SegmentedTabs, TopBar, Txt } from '@/components/ui';
import { listAccounts, listCategories } from '@/db/repo';
import { useQuery } from '@/db/store';
import type { Category, CategoryType } from '@/db/types';
import { rp } from '@/lib/format';
import { sourceById } from '@/notif/sources';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export default function AkunKategori() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const { c, shadow } = useTheme();
  const [tab, setTab] = useState<'akun' | 'kategori'>(params.tab === 'kategori' ? 'kategori' : 'akun');
  const [catType, setCatType] = useState<CategoryType>('expense');
  const [editCat, setEditCat] = useState<Category | null | 'new'>(null);
  const { data: accounts } = useQuery(() => listAccounts(true));
  const { data: cats } = useQuery(() => listCategories(catType), [catType]);

  const active = (accounts ?? []).filter((a) => !a.archived);
  const archived = (accounts ?? []).filter((a) => a.archived);
  const total = active.reduce((s, a) => s + a.balance, 0);

  const renderAccount = (a: (typeof active)[number], i: number) => {
    const t = accountTone(c, a.kind);
    const src = sourceById(a.notif_source);
    const desc = [KIND_LABEL[a.kind], a.number ? `••${a.number}` : null, src ? 'dibaca otomatis' : 'Dicatat manual'].filter(Boolean).join(' · ');
    return (
      <View key={a.id}>
        {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 70 }} /> : null}
        <Pressable
          onPress={() => router.push({ pathname: '/akun-form', params: { id: String(a.id) } })}
          accessibilityRole="button"
          accessibilityLabel={`Ubah ${a.name}`}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: 16, backgroundColor: pressed ? c.sageSoft : 'transparent' })}
        >
          <View style={{ width: 42, height: 42, borderRadius: radius.md, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={KIND_ICON[a.kind]} size={20} color={t.fg} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt v="bodyStrong" numberOfLines={1}>
              {a.name}
            </Txt>
            <Txt v="meta" color="inkMuted" numberOfLines={1}>
              {desc}
            </Txt>
          </View>
          <AmountText value={a.balance} size="md" kind={a.balance < 0 ? 'expense' : 'strong'} sign={a.balance < 0} />
          <Icon name="edit" size={18} color={c.inkMuted} />
        </Pressable>
      </View>
    );
  };

  return (
    <Screen header={<TopBar title="Akun & Kategori" onBack={() => router.back()} />}>
      <SegmentedTabs
        items={[
          { value: 'akun', label: 'Akun' },
          { value: 'kategori', label: 'Kategori' },
        ]}
        value={tab}
        onChange={setTab}
      />
      <Gap />
      {tab === 'akun' ? (
        <>
          <Txt v="overline" style={{ marginBottom: space[2], paddingHorizontal: 4 }}>
            {`Akun kamu · total ${rp(total)}`}
          </Txt>
          <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, boxShadow: shadow.card, overflow: 'hidden' }}>{active.map(renderAccount)}</View>
          <Button variant="secondary" icon="plus" block style={{ marginTop: space[4] }} onPress={() => router.push('/akun-form')}>
            Tambah akun
          </Button>
          {archived.length ? (
            <>
              <Gap />
              <Txt v="overline" style={{ marginBottom: space[2], paddingHorizontal: 4 }}>
                Diarsipkan
              </Txt>
              <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, overflow: 'hidden', opacity: 0.85 }}>{archived.map(renderAccount)}</View>
            </>
          ) : null}
          <Gap />
          <Alert tone="info">Menghapus akun ikut menghapus transaksinya. Kalau hanya ingin menyembunyikan, pilih Arsipkan di halaman ubah akun.</Alert>
        </>
      ) : (
        <>
          <SegmentedTabs
            items={[
              { value: 'expense', label: 'Pengeluaran', tone: 'expense' },
              { value: 'income', label: 'Pemasukan', tone: 'income' },
            ]}
            value={catType}
            onChange={setCatType}
          />
          <Gap h={space[4]} />
          <Card>
            <CategoryGrid
              type={catType}
              items={(cats ?? []).map((x) => ({ key: x.id, label: x.name, icon: x.icon }))}
              value={null}
              onChange={(k) => setEditCat(cats?.find((x) => x.id === k) ?? null)}
              onAdd={() => setEditCat('new')}
            />
          </Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space[3] }}>
            <Badge kind="neutral" icon="info">
              Ketuk kategori untuk mengubah nama, ikon, atau warna
            </Badge>
          </View>
        </>
      )}
      <CategorySheet visible={editCat != null} category={editCat === 'new' ? null : editCat} type={catType} onClose={() => setEditCat(null)} />
    </Screen>
  );
}
