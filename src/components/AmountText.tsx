import React, { useRef } from 'react';
import { Pressable, Text, TextInput, View, type StyleProp, type TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { type, type Colors } from '@/theme/tokens';
import { HIDDEN, signFor, thousands, type AmountKind } from '@/lib/format';
import { Txt } from './ui';

const SIZE = {
  input: type.amountInput,
  display: type.amountDisplay,
  lg: type.amountLg,
  md: type.amountMd,
  sm: type.amountSm,
} as const;

export type AmountSize = keyof typeof SIZE;

export function amountColor(c: Colors, kind: AmountKind) {
  switch (kind) {
    case 'income':
      return c.incomeInk;
    case 'expense':
      return c.expenseInk;
    case 'transfer':
      return c.inkMuted;
    case 'strong':
      return c.inkStrong;
    default:
      return c.ink;
  }
}

/**
 * Nominal Rupiah. "Rp" dirender ±58% ukuran angka (82% bila ≤16px).
 * Pemasukan/pengeluaran selalu bertanda; warna hanya penguat.
 */
export function AmountText({
  value,
  kind = 'neutral',
  size = 'md',
  sign = true,
  hidden,
  color,
  style,
}: {
  value: number;
  kind?: AmountKind;
  size?: AmountSize;
  sign?: boolean;
  hidden?: boolean;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  const { c } = useTheme();
  const base = SIZE[size];
  const fs = base.fontSize ?? 16;
  const rpSize = Math.round(fs * (fs <= 16 ? 0.82 : 0.58));
  const col = color ?? amountColor(c, kind);
  const s = sign ? signFor(kind) : '';
  const label = hidden ? 'Saldo disembunyikan' : `${s === '+' ? 'plus ' : s ? 'minus ' : ''}Rp ${thousands(value)}`;
  return (
    <Text style={[base, { color: col }, style]} numberOfLines={1} accessibilityLabel={label}>
      {s}
      <Text style={{ fontSize: rpSize }}>Rp{' '}</Text>
      {hidden ? HIDDEN : thousands(value)}
    </Text>
  );
}

/** Input nominal besar, langsung diformat ribuan. */
export function AmountInput({
  value,
  onChange,
  kind,
  label = 'Nominal',
  autoFocus,
}: {
  value: number;
  onChange: (n: number) => void;
  kind: 'expense' | 'income' | 'transfer';
  label?: string;
  autoFocus?: boolean;
}) {
  const { c } = useTheme();
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const col = kind === 'expense' ? c.expenseInk : kind === 'income' ? c.incomeInk : c.ink;
  const s = kind === 'expense' ? '−' : kind === 'income' ? '+' : '';
  const text = value ? thousands(value) : '';
  return (
    <Pressable onPress={() => ref.current?.focus()} style={{ alignItems: 'center', gap: 4 }} accessible={false}>
      <Txt v="labelStrong">{label}</Txt>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center' }}>
        <Text style={[type.amountInput, { fontSize: 26, lineHeight: 56, color: col }]}>
          {s}Rp{' '}
        </Text>
        <TextInput
          ref={ref}
          value={text}
          autoFocus={autoFocus}
          onChangeText={(t) => {
            const d = t.replace(/[^\d]/g, '').replace(/^0+/, '');
            onChange(d ? Math.min(parseInt(d, 10), 999_999_999_999) : 0);
          }}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={c.sage}
          accessibilityLabel={label}
          cursorColor={col}
          selectionColor={c.sage}
          style={[type.amountInput, { color: col, padding: 0, minWidth: 40, textAlign: 'left' }]}
        />
      </View>
    </Pressable>
  );
}
