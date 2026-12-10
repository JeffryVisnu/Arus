import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { colors, shadows, type Colors, type ThemeName } from './tokens';
import { useSettings } from '@/lib/settings';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeCtx {
  name: ThemeName;
  mode: ThemeMode;
  c: Colors;
  shadow: { card: string; fab: string };
}

const Ctx = createContext<ThemeCtx>({ name: 'light', mode: 'system', c: colors.light, shadow: shadows.light });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const { settings } = useSettings();
  const mode = (settings.theme as ThemeMode) || 'system';
  const name: ThemeName = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const value = useMemo(() => ({ name, mode, c: colors[name], shadow: shadows[name] }), [name, mode]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  return useContext(Ctx);
}
