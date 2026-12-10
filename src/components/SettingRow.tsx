import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { IconTile, Toggle, Txt } from './ui';

export function SettingGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  const { c, shadow } = useTheme();
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ marginTop: space[6] }}>
      {title ? (
        <Txt v="overline" style={{ marginBottom: space[2], paddingHorizontal: 4 }}>
          {title}
        </Txt>
      ) : null}
      <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, boxShadow: shadow.card, overflow: 'hidden' }}>
        {items.map((ch, i) => (
          <View key={(ch as React.ReactElement).key ?? i}>
            {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 64 }} /> : null}
            {ch}
          </View>
        ))}
      </View>
    </View>
  );
}

export function SettingRow({
  icon,
  tone = 'neutral',
  title,
  desc,
  trailing = 'chevron',
  checked,
  value,
  onPress,
  onToggle,
  danger,
}: {
  icon: string;
  tone?: 'neutral' | 'income' | 'expense' | 'warning' | 'danger';
  title: string;
  desc?: string;
  trailing?: 'toggle' | 'chevron' | 'none' | React.ReactNode;
  checked?: boolean;
  value?: string;
  onPress?: () => void;
  onToggle?: (v: boolean) => void;
  danger?: boolean;
}) {
  const { c } = useTheme();
  const isToggle = trailing === 'toggle';
  const press = isToggle ? () => onToggle?.(!checked) : onPress;
  return (
    <Pressable
      onPress={press}
      disabled={!press}
      accessibilityRole={isToggle ? 'switch' : 'button'}
      accessibilityState={isToggle ? { checked } : undefined}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, gap: space[3], backgroundColor: pressed ? c.sageSoft : 'transparent' })}
    >
      <IconTile icon={icon} tone={tone} size={36} iconSize={20} />
      <View style={{ flex: 1 }}>
        <Txt v="bodyStrong" color={danger ? 'danger' : 'inkStrong'}>
          {title}
        </Txt>
        {desc ? (
          <Txt v="meta" color="inkMuted">
            {desc}
          </Txt>
        ) : null}
      </View>
      {isToggle ? (
        <Toggle checked={!!checked} onChange={onToggle} label={title} />
      ) : trailing === 'chevron' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {value ? (
            <Txt v="label" color="inkMuted">
              {value}
            </Txt>
          ) : null}
          <Icon name="chevron-right" size={18} color={c.inkMuted} />
        </View>
      ) : trailing === 'none' ? null : (
        trailing
      )}
    </Pressable>
  );
}
