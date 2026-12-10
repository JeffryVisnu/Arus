import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type, type Colors } from '@/theme/tokens';
import type { AccountKind } from '@/db/types';
import { AmountText } from './AmountText';
import { Icon } from './Icon';

export function accountTone(c: Colors, kind: AccountKind) {
  if (kind === 'bank') return { bg: c.olive, fg: c.onOlive };
  if (kind === 'ewallet') return { bg: c.terracotta, fg: c.onTerracotta };
  return { bg: c.surfaceSand, fg: c.inkStrong };
}

export const KIND_LABEL: Record<AccountKind, string> = { bank: 'Bank', ewallet: 'E-wallet', cash: 'Tunai' };
export const KIND_ICON: Record<AccountKind, string> = { bank: 'bank', ewallet: 'phone', cash: 'cash' };

export function AccountCard({
  name,
  kind,
  number,
  balance,
  hidden,
  onPress,
}: {
  name: string;
  kind: AccountKind;
  number?: string | null;
  balance: number;
  hidden?: boolean;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  const t = accountTone(c, kind);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ width: 216, height: 132, borderRadius: radius.lg, backgroundColor: t.bg, padding: 16, overflow: 'hidden', justifyContent: 'space-between', opacity: pressed ? 0.9 : 1 })}
    >
      <View style={{ position: 'absolute', width: 112, height: 112, borderRadius: 56, right: -28, bottom: -36, backgroundColor: t.fg, opacity: 0.18 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name={KIND_ICON[kind]} size={20} color={t.fg} />
        <Text style={[type.bodyStrong, { color: t.fg, flex: 1 }]} numberOfLines={1}>
          {name}
        </Text>
        {number ? <Text style={[type.caption, { color: t.fg }]}>••{number}</Text> : null}
      </View>
      <View>
        <Text style={[type.caption, { color: t.fg, opacity: 0.9 }]}>{KIND_LABEL[kind]}</Text>
        <AmountText value={balance} size="lg" hidden={hidden} color={t.fg} sign={false} />
      </View>
    </Pressable>
  );
}

export function AddAccountCard({ onPress }: { onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Tambah akun"
      style={({ pressed }) => ({
        width: 132,
        height: 132,
        borderRadius: radius.lg,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: c.sage,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Icon name="plus" size={24} color={c.inkStrong} />
      <Text style={[type.labelStrong, { color: c.inkStrong }]}>Tambah akun</Text>
    </Pressable>
  );
}

export function AccountCarousel({ children, onAdd }: { children: React.ReactNode; onAdd?: () => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={216 + space[3]}
      decelerationRate="fast"
      style={{ marginHorizontal: -space[4], flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: space[4], gap: space[3] }}
    >
      {children}
      {onAdd ? <AddAccountCard onPress={onAdd} /> : null}
    </ScrollView>
  );
}
