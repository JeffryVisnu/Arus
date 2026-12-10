import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { PIN_LENGTH, PinDots, PinPad } from '@/components/PinPad';
import { IconTile, Txt } from '@/components/ui';
import { authenticateBiometric, verifyPin } from './pin';
import { settingOn, useSettings } from './settings';

/** Lama di latar belakang sebelum kunci diminta lagi. */
const GRACE_MS = 10_000;

let suppressUntil = 0;
/** Panggil sebelum membuka picker/kamera/share agar kembali ke app tidak memicu kunci. */
export function suppressLock(ms = 120_000) {
  suppressUntil = Date.now() + ms;
}

const Ctx = createContext<{ lockNow: () => void }>({ lockNow: () => {} });
export const useLock = () => useContext(Ctx);

export function LockGate({ children }: { children: React.ReactNode }) {
  const { settings, loading } = useSettings();
  const enabled = settingOn(settings, 'lock_enabled');
  const bio = settingOn(settings, 'lock_biometric');
  const [locked, setLocked] = useState(false);
  const [initDone, setInitDone] = useState(false);
  const bgAt = useRef<number | null>(null);

  // Kunci saat aplikasi dibuka (begitu pengaturan selesai dimuat).
  if (!loading && !initDone) {
    setInitDone(true);
    setLocked(enabled);
  }
  const showLock = locked && enabled;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') bgAt.current = Date.now();
      if (s === 'active' && bgAt.current != null) {
        const away = Date.now() - bgAt.current;
        bgAt.current = null;
        if (enabled && away > GRACE_MS && Date.now() > suppressUntil) setLocked(true);
        suppressUntil = 0;
      }
    });
    return () => sub.remove();
  }, [enabled]);

  const lockNow = useCallback(() => setLocked(true), []);

  return (
    <Ctx.Provider value={{ lockNow }}>
      <View style={{ flex: 1 }}>
        {children}
        {showLock ? <LockScreen biometric={bio} onUnlock={() => setLocked(false)} /> : null}
      </View>
    </Ctx.Provider>
  );
}

function LockScreen({ biometric, onUnlock }: { biometric: boolean; onUnlock: () => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const tryBio = useCallback(async () => {
    if (await authenticateBiometric()) onUnlock();
  }, [onUnlock]);

  useEffect(() => {
    if (biometric) tryBio();
  }, [biometric, tryBio]);

  const onDigit = async (d: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + d;
    setError(false);
    setPin(next);
    if (next.length === PIN_LENGTH) {
      if (await verifyPin(next)) onUnlock();
      else {
        setError(true);
        setTimeout(() => setPin(''), 400);
      }
    }
  };

  return (
    <View
      style={{ position: 'absolute', inset: 0, backgroundColor: c.bg, paddingTop: insets.top + space[10], paddingBottom: insets.bottom + space[6], justifyContent: 'space-between' }}
      accessibilityViewIsModal
    >
      <View style={{ alignItems: 'center', gap: space[4], paddingHorizontal: space[6] }}>
        <IconTile icon="lock" size={64} iconSize={30} />
        <Txt v="title">Masukkan PIN</Txt>
        <Txt v="body" color="inkMuted" style={{ textAlign: 'center' }}>
          {error ? 'PIN salah. Coba lagi.' : 'Arus terkunci untuk menjaga catatan keuanganmu.'}
        </Txt>
        <View style={{ marginTop: space[4] }}>
          <PinDots length={pin.length} error={error} />
        </View>
      </View>
      <PinPad
        onDigit={onDigit}
        onDelete={() => setPin((p) => p.slice(0, -1))}
        extra={biometric ? { icon: 'fingerprint', label: 'Buka dengan sidik jari', onPress: tryBio } : undefined}
      />
    </View>
  );
}
