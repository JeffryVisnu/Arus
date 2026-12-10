import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type, type ColorToken, type TypeToken } from '@/theme/tokens';
import { Icon } from './Icon';

/* ------------------------------------------------------------------ */
/* Txt                                                                 */
/* ------------------------------------------------------------------ */

export function Txt({
  v = 'body',
  color = 'inkStrong',
  style,
  ...rest
}: TextProps & { v?: TypeToken; color?: ColorToken }) {
  const { c } = useTheme();
  return <Text {...rest} style={[type[v], { color: c[color] }, style]} />;
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function Screen({
  children,
  scroll = true,
  padded = true,
  bottomInset = true,
  contentStyle,
  header,
  footer,
  ...rest
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  bottomInset?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  header?: React.ReactNode;
  footer?: React.ReactNode;
} & ScrollViewProps) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const pad: ViewStyle = padded ? { paddingHorizontal: space[4] } : {};
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      {header}
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[pad, { paddingBottom: (bottomInset ? insets.bottom : 0) + space[8] }, contentStyle]}
          {...rest}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>
      )}
      {footer ? (
        <View style={{ paddingHorizontal: space[4], paddingTop: space[3], paddingBottom: insets.bottom + space[4], backgroundColor: c.bg }}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

export function Card({ children, style, padded = true }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  const { c, shadow } = useTheme();
  return (
    <View
      style={[
        { backgroundColor: c.surface, borderRadius: radius.lg, boxShadow: shadow.card },
        padded && { padding: space[4] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Divider({ inset = 0 }: { inset?: number }) {
  const { c } = useTheme();
  return <View style={{ height: 1, backgroundColor: c.line, marginLeft: inset }} />;
}

export function Gap({ h = space[6] }: { h?: number }) {
  return <View style={{ height: h }} />;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space[3] }}>
      <Txt v="heading">{title}</Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button" style={{ minHeight: 40, justifyContent: 'center' }}>
          <Txt v="labelStrong" style={{ textDecorationLine: 'underline' }}>
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* TopBar                                                              */
/* ------------------------------------------------------------------ */

export function TopBar({
  title,
  subtitle,
  onBack,
  backIcon = 'chevron-left',
  backLabel = 'Kembali',
  actions,
  small,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backIcon?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  small?: boolean;
}) {
  return (
    <View style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space[4], paddingVertical: space[2], gap: space[2] }}>
      {onBack ? <IconButton icon={backIcon} label={backLabel} onPress={onBack} style={{ marginLeft: -8 }} /> : null}
      <View style={{ flex: 1 }}>
        <Txt v={small || onBack ? 'titleSmall' : 'title'} numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt v="caption" color="inkMuted" numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {actions ? <View style={{ flexDirection: 'row', gap: space[2] }}>{actions}</View> : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  block,
  disabled,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  block?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { c } = useTheme();
  const h = { sm: 36, md: 46, lg: 54 }[size];
  const px = { sm: 16, md: 20, lg: 24 }[size];
  const fs = { sm: 14, md: 15, lg: 16 }[size];
  const palette: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: c.olive, fg: c.onOlive },
    secondary: { bg: c.surfaceSand, fg: c.inkStrong },
    ghost: { bg: 'transparent', fg: c.inkStrong },
    danger: { bg: c.danger, fg: c.onDanger },
    'danger-outline': { bg: 'transparent', fg: c.danger, border: c.danger },
  };
  const p = palette[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        {
          height: h,
          paddingHorizontal: px,
          borderRadius: size === 'sm' ? radius.md : radius.lg,
          backgroundColor: p.bg,
          borderWidth: p.border ? 1.5 : 0,
          borderColor: p.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space[2],
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        block && { alignSelf: 'stretch' },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={size === 'sm' ? 18 : 20} color={p.fg} /> : null}
      <Text style={[type.bodyStrong, { fontFamily: 'PlusJakartaSans_700Bold', fontSize: fs, color: p.fg }]} numberOfLines={1}>
        {children}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  variant = 'default',
  color,
  style,
  size = 22,
  badge,
}: {
  icon: string;
  label: string;
  onPress?: () => void;
  variant?: 'default' | 'soft' | 'surface';
  color?: string;
  style?: StyleProp<ViewStyle>;
  size?: number;
  badge?: boolean;
}) {
  const { c, shadow } = useTheme();
  const bg = variant === 'soft' ? c.sageSoft : variant === 'surface' ? c.surface : 'transparent';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [
        {
          width: 40,
          height: 40,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bg,
          boxShadow: variant === 'surface' ? shadow.card : undefined,
          opacity: pressed ? 0.7 : 1,
        },
        style,
      ]}
    >
      <Icon name={icon} size={size} color={color ?? c.inkStrong} />
      {badge ? (
        <View style={{ position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: c.warning, borderWidth: 1.5, borderColor: bg === 'transparent' ? c.bg : bg }} />
      ) : null}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */

export type BadgeKind = 'auto' | 'check' | 'duplicate' | 'income' | 'expense' | 'danger' | 'neutral' | 'active';

export function Badge({ kind, children, icon }: { kind: BadgeKind; children?: React.ReactNode; icon?: string | false }) {
  const { c } = useTheme();
  const map: Record<BadgeKind, { bg: string; fg: string; icon?: string; text?: string }> = {
    auto: { bg: c.sageSoft, fg: c.inkStrong, icon: 'bolt', text: 'Otomatis' },
    check: { bg: c.warningSoft, fg: c.warningInk, icon: 'alert', text: 'Perlu dicek' },
    duplicate: { bg: c.warningSoft, fg: c.warningInk, icon: 'copy', text: 'Kemungkinan duplikat' },
    income: { bg: c.incomeSoft, fg: c.incomeInk, icon: 'arrow-in' },
    expense: { bg: c.terracottaSoft, fg: c.expenseInk, icon: 'arrow-out' },
    danger: { bg: c.dangerSoft, fg: c.danger, icon: 'alert' },
    neutral: { bg: c.sageSoft, fg: c.inkStrong },
    active: { bg: c.incomeSoft, fg: c.incomeInk, icon: 'check' },
  };
  const m = map[kind];
  const ic = icon === false ? undefined : icon ?? m.icon;
  return (
    <View style={{ height: 22, paddingHorizontal: 8, borderRadius: radius.sm, backgroundColor: m.bg, flexDirection: 'row', alignItems: 'center', gap: space[1], alignSelf: 'flex-start' }}>
      {ic ? <Icon name={ic} size={12} stroke={2} color={m.fg} /> : null}
      <Text style={[type.caption, { color: m.fg }]}>{children ?? m.text}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Chip                                                                */
/* ------------------------------------------------------------------ */

export function Chip({
  label,
  selected,
  dropdown,
  icon,
  onPress,
}: {
  label: string;
  selected?: boolean;
  dropdown?: boolean;
  icon?: string;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  const fg = selected ? c.onOlive : c.inkStrong;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => ({
        height: 36,
        paddingHorizontal: 14,
        borderRadius: radius.md,
        backgroundColor: selected ? c.olive : c.sageSoft,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon ? <Icon name={icon} size={16} color={fg} stroke={selected ? 2 : 1.6} /> : null}
      <Text style={[type.labelStrong, { color: fg }]}>{label}</Text>
      {dropdown ? <Icon name="chevron-down" size={14} stroke={2} color={fg} /> : null}
    </Pressable>
  );
}

export function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2], paddingHorizontal: space[4] }} style={{ marginHorizontal: -space[4], flexGrow: 0 }}>
      {children}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/* Toggle, Checkbox, ProgressBar                                       */
/* ------------------------------------------------------------------ */

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange?: (v: boolean) => void; label?: string }) {
  const { c } = useTheme();
  return (
    <Pressable
      onPress={() => onChange?.(!checked)}
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      hitSlop={8}
      style={{ width: 50, height: 30, borderRadius: radius.pill, backgroundColor: checked ? c.olive : c.sage, padding: 3, justifyContent: 'center' }}
    >
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: checked ? c.onOlive : c.surface, alignSelf: checked ? 'flex-end' : 'flex-start' }} />
    </Pressable>
  );
}

export function Checkbox({ checked }: { checked: boolean }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        width: 24,
        height: 24,
        borderRadius: 7,
        borderWidth: checked ? 0 : 1.6,
        borderColor: c.sage,
        backgroundColor: checked ? c.olive : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {checked ? <Icon name="check" size={16} stroke={2.2} color={c.onOlive} /> : null}
    </View>
  );
}

export function ProgressBar({ value, max = 100, tone, label }: { value: number; max?: number; tone?: 'income' | 'expense' | 'olive'; label?: string }) {
  const { c } = useTheme();
  const ratio = max > 0 ? value / max : 0;
  let fill = ratio > 1 ? c.danger : ratio >= 0.8 ? c.warning : c.olive;
  if (tone === 'income') fill = c.income;
  if (tone === 'expense') fill = c.terracotta;
  if (tone === 'olive') fill = c.olive;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(ratio, 1) * 100) }}
      style={{ height: 10, borderRadius: radius.pill, backgroundColor: c.sageSoft, overflow: 'hidden' }}
    >
      <View style={{ width: `${Math.min(ratio, 1) * 100}%`, height: '100%', borderRadius: radius.pill, backgroundColor: fill }} />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Alert                                                               */
/* ------------------------------------------------------------------ */

export function Alert({
  tone = 'info',
  title,
  children,
  icon,
  onPress,
  action,
}: {
  tone?: 'warning' | 'danger' | 'info' | 'income';
  title?: string;
  children?: React.ReactNode;
  icon?: string;
  onPress?: () => void;
  action?: React.ReactNode;
}) {
  const { c } = useTheme();
  const map = {
    warning: { bg: c.warningSoft, fg: c.warningInk, icon: 'alert' },
    danger: { bg: c.dangerSoft, fg: c.danger, icon: 'alert' },
    info: { bg: c.sageSoft, fg: c.inkStrong, icon: 'info' },
    income: { bg: c.incomeSoft, fg: c.incomeInk, icon: 'check' },
  }[tone];
  const body = (
    <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: map.bg, alignItems: 'flex-start' }}>
      <View style={{ paddingTop: 1 }}>
        <Icon name={icon ?? map.icon} size={18} color={map.fg} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        {title ? <Text style={[type.labelStrong, { color: map.fg, lineHeight: 19 }]}>{title}</Text> : null}
        {children ? <Text style={[type.label, { color: map.fg, lineHeight: 19 }]}>{children}</Text> : null}
        {action}
      </View>
      {onPress ? <Icon name="chevron-right" size={18} color={map.fg} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      {body}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* SegmentedTabs                                                       */
/* ------------------------------------------------------------------ */

export interface SegItem<T extends string> {
  value: T;
  label: string;
  tone?: 'expense' | 'income' | 'transfer';
}

export function SegmentedTabs<T extends string>({ items, value, onChange }: { items: SegItem<T>[]; value: T; onChange: (v: T) => void }) {
  const { c, shadow } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: c.surfaceSand, borderRadius: radius.pill, padding: 4 }}>
      {items.map((it) => {
        const active = it.value === value;
        let bg = c.surface;
        let fg = c.inkStrong;
        if (active && it.tone === 'expense') {
          bg = c.terracotta;
          fg = c.onTerracotta;
        } else if (active && it.tone === 'income') {
          bg = c.income;
          fg = c.onIncome;
        } else if (active && it.tone === 'transfer') {
          bg = c.olive;
          fg = c.onOlive;
        }
        return (
          <Pressable
            key={it.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(it.value)}
            style={{
              flex: 1,
              height: 38,
              borderRadius: radius.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? bg : 'transparent',
              boxShadow: active && !it.tone ? shadow.card : undefined,
            }}
          >
            <Text style={[type.bodyStrong, { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 14, color: active ? fg : c.inkStrong }]} numberOfLines={1}>
              {it.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Fields                                                              */
/* ------------------------------------------------------------------ */

export function TextField({
  label,
  icon,
  trailing,
  hint,
  multiline,
  readOnly,
  onPress,
  value,
  placeholder,
  ...rest
}: {
  label?: string;
  icon?: string;
  trailing?: string;
  hint?: string;
  multiline?: boolean;
  readOnly?: boolean;
  onPress?: () => void;
} & TextInputProps) {
  const { c } = useTheme();
  const [focused, setFocused] = useState(false);
  const box: ViewStyle = {
    minHeight: multiline ? 96 : 52,
    borderRadius: radius.lg,
    backgroundColor: c.surface,
    borderWidth: focused ? 2 : 1,
    borderColor: focused ? c.focus : c.line,
    paddingHorizontal: focused ? 13 : 14,
    flexDirection: 'row',
    alignItems: multiline ? 'flex-start' : 'center',
    gap: 10,
    paddingVertical: multiline ? 12 : 0,
  };
  const content = readOnly ? (
    <Text style={[type.body, { flex: 1, color: value ? c.inkStrong : c.inkMuted }]} numberOfLines={1}>
      {value || placeholder}
    </Text>
  ) : (
    <TextInput
      value={value}
      placeholder={placeholder}
      placeholderTextColor={c.inkMuted}
      multiline={multiline}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[type.body, { flex: 1, color: c.inkStrong, paddingVertical: multiline ? 0 : 12, textAlignVertical: multiline ? 'top' : 'center', minHeight: multiline ? 72 : undefined }]}
      cursorColor={c.focus}
      selectionColor={c.sage}
      {...rest}
    />
  );
  return (
    <View style={{ gap: 6 }}>
      {label ? <Txt v="labelStrong">{label}</Txt> : null}
      {readOnly ? (
        <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label ? `${label}: ${value || placeholder}` : undefined} style={({ pressed }) => [box, { opacity: pressed ? 0.8 : 1 }]}>
          {icon ? <Icon name={icon} size={20} color={c.inkStrong} /> : null}
          {content}
          {trailing ? <Icon name={trailing} size={18} color={c.inkMuted} /> : null}
        </Pressable>
      ) : (
        <View style={box}>
          {icon ? <View style={{ paddingTop: multiline ? 1 : 0 }}><Icon name={icon} size={20} color={c.inkStrong} /></View> : null}
          {content}
          {trailing ? <Icon name={trailing} size={18} color={c.inkMuted} /> : null}
        </View>
      )}
      {hint ? <Txt v="caption" color="inkMuted">{hint}</Txt> : null}
    </View>
  );
}

export function SearchField({ value, onChangeText, placeholder, label }: { value: string; onChangeText: (s: string) => void; placeholder?: string; label?: string }) {
  const { c, shadow } = useTheme();
  return (
    <View style={{ height: 46, borderRadius: radius.md, backgroundColor: c.surface, boxShadow: shadow.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 }}>
      <Icon name="search" size={20} color={c.inkMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.inkMuted}
        accessibilityLabel={label ?? placeholder}
        style={[type.body, { flex: 1, color: c.inkStrong, paddingVertical: 0 }]}
        returnKeyType="search"
        cursorColor={c.focus}
      />
      {value ? <IconButton icon="x" label="Hapus pencarian" size={18} onPress={() => onChangeText('')} style={{ width: 32, height: 32 }} /> : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* StepDots                                                            */
/* ------------------------------------------------------------------ */

export function StepDots({ count = 3, active }: { count?: number; active: number }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Langkah ${active + 1} dari ${count}`}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={{ height: 8, width: i === active ? 24 : 8, borderRadius: 4, backgroundColor: i === active ? c.olive : c.sage }} />
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Tile ikon kategori                                                  */
/* ------------------------------------------------------------------ */

export function IconTile({ icon, tone = 'neutral', size = 42, iconSize = 20 }: { icon: string; tone?: 'expense' | 'income' | 'neutral' | 'warning' | 'danger'; size?: number; iconSize?: number }) {
  const { c } = useTheme();
  const map = {
    expense: { bg: c.terracottaSoft, fg: c.expenseInk },
    income: { bg: c.incomeSoft, fg: c.incomeInk },
    neutral: { bg: c.sageSoft, fg: c.inkStrong },
    warning: { bg: c.warningSoft, fg: c.warningInk },
    danger: { bg: c.dangerSoft, fg: c.danger },
  }[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size >= 40 ? radius.md : radius.sm, backgroundColor: map.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={iconSize} color={map.fg} />
    </View>
  );
}

export function PressableRow({ children, style, ...rest }: PressableProps & { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable {...rest} style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }, style]}>
      {children}
    </Pressable>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: string; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: space[10], paddingHorizontal: space[6], gap: space[3] }}>
      <IconTile icon={icon} size={56} iconSize={26} />
      <Txt v="heading" style={{ textAlign: 'center' }}>
        {title}
      </Txt>
      {body ? (
        <Txt v="body" color="inkMuted" style={{ textAlign: 'center' }}>
          {body}
        </Txt>
      ) : null}
      {action}
    </View>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
