import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { type } from '@/theme/tokens';
import { Icon } from './Icon';

export type NavKey = 'home' | 'tx' | 'report' | 'settings';

const ITEMS: { key: NavKey; label: string; icon: string }[] = [
  { key: 'home', label: 'Beranda', icon: 'home' },
  { key: 'tx', label: 'Transaksi', icon: 'list' },
  { key: 'report', label: 'Laporan', icon: 'chart' },
  { key: 'settings', label: 'Pengaturan', icon: 'settings' },
];

export function BottomNav({ active, onNavigate, onAdd }: { active: NavKey; onNavigate: (k: NavKey) => void; onAdd: () => void }) {
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const renderItem = (it: (typeof ITEMS)[number]) => {
    const on = it.key === active;
    return (
      <Pressable
        key={it.key}
        onPress={() => onNavigate(it.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={it.label}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}
      >
        <View style={{ width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.sageSoft : 'transparent' }}>
          <Icon name={it.icon} size={22} color={on ? c.inkStrong : c.inkMuted} stroke={on ? 2 : 1.6} />
        </View>
        <Text style={[type.caption, { fontSize: 11, color: on ? c.inkStrong : c.inkMuted }]} numberOfLines={1}>
          {it.label}
        </Text>
      </Pressable>
    );
  };
  return (
    <View accessibilityRole="tablist" style={{ height: 72 + insets.bottom, paddingBottom: insets.bottom, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line, flexDirection: 'row' }}>
      {renderItem(ITEMS[0])}
      {renderItem(ITEMS[1])}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          accessibilityLabel="Tambah transaksi"
          style={({ pressed }) => ({
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: c.olive,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: -14,
            boxShadow: shadow.fab,
            transform: [{ scale: pressed ? 0.95 : 1 }],
          })}
        >
          <Icon name="plus" size={28} stroke={2} color={c.onOlive} />
        </Pressable>
      </View>
      {renderItem(ITEMS[2])}
      {renderItem(ITEMS[3])}
    </View>
  );
}
