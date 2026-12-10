import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type } from '@/theme/tokens';
import { Icon } from './Icon';

export const PIN_LENGTH = 6;

export function PinDots({ length, error }: { length: number; error?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 14, justifyContent: 'center' }} accessibilityLabel={`${length} dari ${PIN_LENGTH} angka`}>
      {Array.from({ length: PIN_LENGTH }).map((_, i) => (
        <View
          key={i}
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: i < length ? (error ? c.danger : c.olive) : 'transparent',
            borderWidth: 1.6,
            borderColor: error ? c.danger : i < length ? c.olive : c.sage,
          }}
        />
      ))}
    </View>
  );
}

export function PinPad({ onDigit, onDelete, extra }: { onDigit: (d: string) => void; onDelete: () => void; extra?: { icon: string; label: string; onPress: () => void } }) {
  const { c } = useTheme();
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'extra', '0', 'del'];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: space[3], maxWidth: 300, alignSelf: 'center' }}>
      {keys.map((k) => {
        if (k === 'extra' && !extra) return <View key={k} style={{ width: '33.33%', height: 64 }} />;
        const isIcon = k === 'extra' || k === 'del';
        return (
          <View key={k} style={{ width: '33.33%', alignItems: 'center' }}>
            <Pressable
              onPress={() => (k === 'del' ? onDelete() : k === 'extra' ? extra?.onPress() : onDigit(k))}
              accessibilityRole="button"
              accessibilityLabel={k === 'del' ? 'Hapus angka' : k === 'extra' ? extra?.label : k}
              style={({ pressed }) => ({
                width: 68,
                height: 64,
                borderRadius: radius.lg,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: pressed ? c.sageSoft : isIcon ? 'transparent' : c.surface,
              })}
            >
              {k === 'del' ? (
                <Icon name="backspace" size={24} color={c.inkStrong} />
              ) : k === 'extra' ? (
                <Icon name={extra!.icon} size={26} color={c.inkStrong} />
              ) : (
                <Text style={[type.amountLg, { color: c.inkStrong }]}>{k}</Text>
              )}
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
