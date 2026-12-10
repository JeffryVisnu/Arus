import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, type } from '@/theme/tokens';
import { Icon } from './Icon';

export interface GridItem {
  key: number | string;
  label: string;
  icon: string;
}

/** Grid ikon 4 kolom. Terpilih: isi terracotta (pemasukan: income) + cincin. */
export function CategoryGrid({
  items,
  value,
  onChange,
  type: kind = 'expense',
  onAdd,
}: {
  items: GridItem[];
  value?: number | string | null;
  onChange: (key: number | string) => void;
  type?: 'expense' | 'income';
  onAdd?: () => void;
}) {
  const { c } = useTheme();
  const selBg = kind === 'income' ? c.income : c.terracotta;
  const selFg = kind === 'income' ? c.onIncome : c.onTerracotta;
  const all: (GridItem & { add?: boolean })[] = onAdd ? [...items, { key: '__add', label: 'Tambah', icon: 'plus', add: true }] : items;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
      {all.map((it) => {
        const sel = !it.add && it.key === value;
        return (
          <Pressable
            key={it.key}
            onPress={() => (it.add ? onAdd?.() : onChange(it.key))}
            accessibilityRole="button"
            accessibilityState={{ selected: sel }}
            accessibilityLabel={it.label}
            style={({ pressed }) => ({ width: '25%', alignItems: 'center', gap: 6, opacity: pressed ? 0.75 : 1, paddingHorizontal: 4 })}
          >
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: radius.lg,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: it.add ? 'transparent' : sel ? selBg : c.sageSoft,
                borderWidth: it.add ? 1.5 : sel ? 2 : 0,
                borderStyle: it.add ? 'dashed' : 'solid',
                borderColor: it.add ? c.sage : c.focus,
              }}
            >
              <Icon name={it.icon} size={24} color={sel ? selFg : c.inkStrong} stroke={sel ? 2 : 1.6} />
            </View>
            <Text style={[type.caption, { color: c.inkStrong, textAlign: 'center' }]} numberOfLines={2}>
              {it.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
