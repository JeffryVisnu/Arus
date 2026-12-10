import React from 'react';
import { Pressable, View } from 'react-native';
import type { AccountWithBalance } from '@/db/types';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import { accountTone, KIND_ICON, KIND_LABEL } from './AccountCard';
import { AmountText } from './AmountText';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { Button, Txt } from './ui';

export function AccountPicker({
  visible,
  title,
  accounts,
  value,
  exclude,
  onPick,
  onClose,
  onAdd,
}: {
  visible: boolean;
  title: string;
  accounts: AccountWithBalance[];
  value?: number | null;
  exclude?: number | null;
  onPick: (id: number) => void;
  onClose: () => void;
  onAdd?: () => void;
}) {
  const { c } = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {accounts
        .filter((a) => a.id !== exclude)
        .map((a) => {
          const t = accountTone(c, a.kind);
          const sel = a.id === value;
          return (
            <Pressable
              key={a.id}
              onPress={() => {
                onPick(a.id);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: sel }}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: 12, opacity: pressed ? 0.7 : 1 })}
            >
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={KIND_ICON[a.kind]} size={20} color={t.fg} />
              </View>
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">{a.name}</Txt>
                <Txt v="meta" color="inkMuted">
                  {KIND_LABEL[a.kind]}
                  {a.number ? ` · ••${a.number}` : ''}
                </Txt>
              </View>
              <AmountText value={a.balance} size="sm" kind="strong" />
              {sel ? <Icon name="check" size={20} stroke={2} color={c.inkStrong} /> : <View style={{ width: 20 }} />}
            </Pressable>
          );
        })}
      {onAdd ? (
        <Button variant="secondary" icon="plus" onPress={onAdd} style={{ marginTop: space[3] }}>
          Tambah akun
        </Button>
      ) : null}
    </Sheet>
  );
}
