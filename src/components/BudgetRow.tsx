import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { rp } from '@/lib/format';
import { AmountText } from './AmountText';
import { Icon } from './Icon';
import { IconTile, ProgressBar, Txt } from './ui';

export function budgetStatus(spent: number, limit: number): { tone: 'ok' | 'warn' | 'over'; text: string } {
  const ratio = limit > 0 ? spent / limit : 0;
  if (ratio > 1) return { tone: 'over', text: `Lewat ${rp(spent - limit)} dari batas` };
  if (ratio >= 0.8) return { tone: 'warn', text: `Hampir habis — sisa ${rp(limit - spent)}` };
  return { tone: 'ok', text: `Sisa ${rp(limit - spent)}` };
}

export function BudgetRow({ category, icon, spent, limit, onPress }: { category: string; icon: string; spent: number; limit: number; onPress?: () => void }) {
  const { c } = useTheme();
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const st = budgetStatus(spent, limit);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ paddingVertical: 14, paddingHorizontal: 16, gap: 10, backgroundColor: pressed ? c.sageSoft : 'transparent' })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <IconTile icon={icon} tone="expense" />
        <View style={{ flex: 1 }}>
          <Txt v="bodyStrong" numberOfLines={1}>
            {category}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
            <AmountText value={spent} size="sm" kind="strong" />
            <Txt v="meta" color="inkMuted">
              dari {rp(limit)}
            </Txt>
          </View>
        </View>
        <Txt v="labelStrong" color={st.tone === 'over' ? 'danger' : st.tone === 'warn' ? 'warningInk' : 'inkStrong'}>
          {pct}%
        </Txt>
      </View>
      <ProgressBar value={spent} max={limit} label={`${category} ${pct}% terpakai`} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {st.tone !== 'ok' ? <Icon name="alert" size={14} stroke={2} color={st.tone === 'over' ? c.danger : c.warningInk} /> : null}
        <Txt v="meta" color={st.tone === 'over' ? 'danger' : st.tone === 'warn' ? 'warningInk' : 'inkMuted'}>
          {st.text}
        </Txt>
      </View>
    </Pressable>
  );
}
