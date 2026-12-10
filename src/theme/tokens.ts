/**
 * Arus design tokens — satu-satunya sumber warna, tipografi, spasi, radius,
 * dan bayangan. Nilai disalin dari DESIGN.md (§4–§6, §13). Komponen tidak boleh
 * menulis warna hex sendiri; selalu ambil dari `useTheme().c`.
 */
import type { TextStyle } from 'react-native';

export type ThemeName = 'light' | 'dark';

const palette = {
  bg: { light: '#ffe8d6', dark: '#26241d' },
  surface: { light: '#ffffff', dark: '#322f27' },
  surfaceSand: { light: '#ddbea9', dark: '#463f34' },
  line: { light: '#f0ddcf', dark: '#4a4438' },
  ink: { light: '#6b705c', dark: '#efe3d3' },
  inkStrong: { light: '#4d5242', dark: '#fbf3ea' },
  inkMuted: { light: '#6a6656', dark: '#bdb4a5' },
  olive: { light: '#6b705c', dark: '#a5a98f' },
  onOlive: { light: '#ffffff', dark: '#26241d' },
  terracotta: { light: '#cb997e', dark: '#cb997e' },
  onTerracotta: { light: '#3a2a20', dark: '#2a1e16' },
  terracottaSoft: { light: '#f6e1d3', dark: '#4a372c' },
  expenseInk: { light: '#8f553a', dark: '#ddaa8e' },
  income: { light: '#7e9a63', dark: '#9db582' },
  onIncome: { light: '#1f2a16', dark: '#1f2a16' },
  incomeSoft: { light: '#e3ead5', dark: '#333a28' },
  incomeInk: { light: '#4e6b3c', dark: '#b5cb9c' },
  sage: { light: '#b7b7a4', dark: '#7c7d6c' },
  sageSoft: { light: '#ecebe1', dark: '#3a3830' },
  warning: { light: '#e2b45c', dark: '#e2b45c' },
  warningSoft: { light: '#fbebc8', dark: '#4a3e22' },
  warningInk: { light: '#85590f', dark: '#ebc77e' },
  danger: { light: '#a84b33', dark: '#e08a72' },
  onDanger: { light: '#ffffff', dark: '#26241d' },
  dangerSoft: { light: '#fbe9e2', dark: '#4d2e25' },
  focus: { light: '#4d5242', dark: '#e3c3a6' },
  scrim: { light: 'rgba(43, 38, 30, 0.45)', dark: 'rgba(10, 9, 6, 0.6)' },
  chart1: { light: '#cb997e', dark: '#cb997e' },
  chart2: { light: '#6b705c', dark: '#a5a98f' },
  chart3: { light: '#ddbea9', dark: '#8a7564' },
  chart4: { light: '#7e9a63', dark: '#9db582' },
  chart5: { light: '#8f553a', dark: '#e7c0a6' },
  chart6: { light: '#b7b7a4', dark: '#7c7d6c' },
} as const;

export type ColorToken = keyof typeof palette;
export type Colors = Record<ColorToken, string>;

function resolve(theme: ThemeName): Colors {
  const out = {} as Colors;
  (Object.keys(palette) as ColorToken[]).forEach((k) => {
    out[k] = palette[k][theme];
  });
  return out;
}

export const colors: Record<ThemeName, Colors> = {
  light: resolve('light'),
  dark: resolve('dark'),
};

/** Nama token warna chart yang disimpan di DB untuk kategori. */
export const CHART_TOKENS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'] as const;
export type ChartToken = (typeof CHART_TOKENS)[number];

export function chartColor(c: Colors, token: string | null | undefined): string {
  switch (token) {
    case 'chart-1':
      return c.chart1;
    case 'chart-2':
      return c.chart2;
    case 'chart-3':
      return c.chart3;
    case 'chart-4':
      return c.chart4;
    case 'chart-5':
      return c.chart5;
    default:
      return c.chart6;
  }
}

export const shadows: Record<ThemeName, { card: string; fab: string }> = {
  light: {
    card: '0px 1px 2px rgba(107, 112, 92, 0.08), 0px 6px 20px rgba(107, 112, 92, 0.08)',
    fab: '0px 6px 18px rgba(107, 112, 92, 0.35)',
  },
  dark: {
    card: '0px 1px 2px rgba(0, 0, 0, 0.35)',
    fab: '0px 6px 18px rgba(0, 0, 0, 0.5)',
  },
};

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

/** Keluarga font per bobot (Android tidak memetakan fontWeight ke file font kustom). */
export const fonts = {
  400: 'PlusJakartaSans_400Regular',
  500: 'PlusJakartaSans_500Medium',
  600: 'PlusJakartaSans_600SemiBold',
  700: 'PlusJakartaSans_700Bold',
  800: 'PlusJakartaSans_800ExtraBold',
} as const;

type Weight = keyof typeof fonts;

function t(size: number, lineHeight: number, weight: Weight, letterSpacingEm = 0, tabular = false): TextStyle {
  return {
    fontFamily: fonts[weight],
    fontSize: size,
    lineHeight,
    letterSpacing: letterSpacingEm * size,
    ...(tabular ? { fontVariant: ['tabular-nums'] } : null),
  };
}

export const type = {
  amountInput: t(48, 56, 800, -0.03, true),
  amountDisplay: t(40, 46, 800, -0.03, true),
  amountLg: t(26, 32, 700, -0.02, true),
  amountMd: t(16, 22, 700, -0.01, true),
  amountSm: t(14, 20, 700, -0.01, true),
  title: t(22, 28, 700, -0.01),
  titleSmall: t(18, 24, 700, -0.01),
  heading: t(17, 24, 700),
  body: t(15, 22, 400),
  bodyStrong: t(15, 22, 600),
  label: t(13, 18, 500),
  labelStrong: t(13, 18, 600),
  meta: t(12.5, 17, 500),
  caption: t(12, 16, 600),
  overline: { ...t(11, 14, 700, 0.08), textTransform: 'uppercase' } as TextStyle,
} satisfies Record<string, TextStyle>;

export type TypeToken = keyof typeof type;
