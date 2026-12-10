import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { countCategoryTx, createCategory, deleteCategory, updateCategory } from '@/db/repo';
import type { Category, CategoryType } from '@/db/types';
import { useTheme } from '@/theme/ThemeProvider';
import { chartColor, CHART_TOKENS, radius, space } from '@/theme/tokens';
import { CATEGORY_ICONS, Icon } from './Icon';
import { ConfirmDialog, Sheet } from './Sheet';
import { Button, TextField, Txt } from './ui';

/** Sheet "Ubah kategori" / "Tambah kategori": Nama, Ikon, Warna, Hapus · Simpan. */
export function CategorySheet({
  visible,
  category,
  type,
  onClose,
  onSaved,
}: {
  visible: boolean;
  category?: Category | null;
  type: CategoryType;
  onClose: () => void;
  onSaved?: (id: number) => void;
}) {
  const { c } = useTheme();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('tag');
  const [color, setColor] = useState<string>('chart-1');
  const [confirm, setConfirm] = useState<{ n: number } | null>(null);

  // Isi ulang field setiap sheet dibuka.
  const [wasVisible, setWasVisible] = useState(false);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setName(category?.name ?? '');
      setIcon(category?.icon ?? 'tag');
      setColor(category?.color ?? 'chart-1');
    }
  }

  const save = async () => {
    if (!name.trim()) return;
    if (category) {
      await updateCategory(category.id, { name, icon, color });
      onSaved?.(category.id);
    } else {
      const id = await createCategory({ name, type, icon, color });
      onSaved?.(id);
    }
    onClose();
  };

  return (
    <>
      <Sheet
        visible={visible && !confirm}
        onClose={onClose}
        title={category ? 'Ubah kategori' : 'Tambah kategori'}
        footer={
          <>
            {category ? (
              <Button variant="danger-outline" style={{ flex: 1 }} onPress={async () => setConfirm({ n: await countCategoryTx(category.id) })}>
                Hapus
              </Button>
            ) : (
              <Button variant="secondary" style={{ flex: 1 }} onPress={onClose}>
                Batal
              </Button>
            )}
            <Button style={{ flex: 1 }} disabled={!name.trim()} onPress={save}>
              Simpan
            </Button>
          </>
        }
      >
        <TextField label="Nama" value={name} onChangeText={setName} placeholder="Mis. Langganan" maxLength={30} />
        <Txt v="labelStrong" style={{ marginTop: space[5], marginBottom: space[2] }}>
          Ikon
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {CATEGORY_ICONS.map((ic) => {
            const sel = ic === icon;
            return (
              <Pressable
                key={ic}
                onPress={() => setIcon(ic)}
                accessibilityRole="button"
                accessibilityLabel={`Ikon ${ic}`}
                accessibilityState={{ selected: sel }}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: radius.md,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: sel ? (type === 'income' ? c.income : c.terracotta) : c.sageSoft,
                  borderWidth: sel ? 2 : 0,
                  borderColor: c.focus,
                }}
              >
                <Icon name={ic} size={22} color={sel ? (type === 'income' ? c.onIncome : c.onTerracotta) : c.inkStrong} />
              </Pressable>
            );
          })}
        </View>
        <Txt v="labelStrong" style={{ marginTop: space[5], marginBottom: space[2] }}>
          Warna di laporan
        </Txt>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {CHART_TOKENS.map((t) => {
            const sel = t === color;
            return (
              <Pressable
                key={t}
                onPress={() => setColor(t)}
                accessibilityRole="button"
                accessibilityLabel={`Warna ${t}`}
                accessibilityState={{ selected: sel }}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: chartColor(c, t), borderWidth: sel ? 3 : 0, borderColor: c.focus, alignItems: 'center', justifyContent: 'center' }}
              >
                {sel ? <Icon name="check" size={18} stroke={2.2} color={c.surface} /> : null}
              </Pressable>
            );
          })}
        </View>
        <View style={{ height: space[4] }} />
      </Sheet>
      <ConfirmDialog
        visible={!!confirm}
        title="Hapus kategori ini?"
        body={
          confirm
            ? confirm.n > 0
              ? `${category?.name}: ${confirm.n} transaksi akan dipindah ke "Lainnya". Anggaran kategori ini ikut dihapus.`
              : `${category?.name} belum dipakai transaksi apa pun.`
            : undefined
        }
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          if (category) await deleteCategory(category.id);
          setConfirm(null);
          onClose();
        }}
      />
    </>
  );
}
