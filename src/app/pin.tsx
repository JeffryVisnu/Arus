import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { PIN_LENGTH, PinDots, PinPad } from '@/components/PinPad';
import { IconTile, Screen, TopBar, Txt } from '@/components/ui';
import { setSetting } from '@/db/repo';
import { biometricAvailable, setPin } from '@/lib/pin';
import { space } from '@/theme/tokens';

export default function PinSetup() {
  const router = useRouter();
  const [first, setFirst] = useState<string | null>(null);
  const [pin, setPinValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const onDigit = async (d: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + d;
    setPinValue(next);
    setError(null);
    if (next.length < PIN_LENGTH) return;
    if (!first) {
      setFirst(next);
      setTimeout(() => setPinValue(''), 150);
      return;
    }
    if (next !== first) {
      setError('PIN tidak sama. Ulangi dari awal.');
      setFirst(null);
      setTimeout(() => setPinValue(''), 400);
      return;
    }
    await setPin(next);
    if (await biometricAvailable()) await setSetting('lock_biometric', '1', true);
    await setSetting('lock_enabled', '1');
    router.back();
  };

  return (
    <Screen scroll={false} header={<TopBar small title="Kunci dengan PIN" onBack={() => router.back()} />}>
      <View style={{ flex: 1, justifyContent: 'space-between', paddingBottom: space[6] }}>
        <View style={{ alignItems: 'center', gap: space[4], paddingTop: space[6] }}>
          <IconTile icon="lock" size={64} iconSize={30} />
          <Txt v="title">{first ? 'Ulangi PIN' : 'Buat PIN 6 angka'}</Txt>
          <Txt v="body" color={error ? 'danger' : 'inkMuted'} style={{ textAlign: 'center' }}>
            {error ?? (first ? 'Ketik sekali lagi untuk memastikan.' : 'PIN diminta setiap kali Arus dibuka. Simpan baik-baik; PIN tidak bisa dipulihkan.')}
          </Txt>
          <View style={{ marginTop: space[3] }}>
            <PinDots length={pin.length} error={!!error} />
          </View>
        </View>
        <PinPad onDigit={onDigit} onDelete={() => setPinValue((p) => p.slice(0, -1))} />
      </View>
    </Screen>
  );
}
