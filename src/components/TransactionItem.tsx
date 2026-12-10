import React, { useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useTheme } from '@/theme/ThemeProvider';
import { space, type } from '@/theme/tokens';
import { time } from '@/lib/format';
import type { TxView } from '@/db/types';
import { AmountText } from './AmountText';
import { Icon } from './Icon';
import { Badge, IconTile, Txt } from './ui';

export function txTitle(t: TxView): string {
  if (t.merchant) return t.merchant;
  if (t.type === 'transfer') return `Transfer ke ${t.to_account_name ?? 'akun lain'}`;
  return t.category_name ?? (t.type === 'income' ? 'Pemasukan' : 'Pengeluaran');
}

export function txMeta(t: TxView): string {
  const cat = t.type === 'transfer' ? 'Transfer' : t.category_name ?? 'Tanpa kategori';
  const acc = t.type === 'transfer' ? `${t.account_name ?? '?'} → ${t.to_account_name ?? '?'}` : t.account_name ?? '?';
  return `${cat} · ${acc} · ${time(t.occurred_at)}`;
}

export function txIcon(t: TxView): string {
  if (t.type === 'transfer') return 'transfer';
  return t.category_icon ?? (t.type === 'income' ? 'arrow-in' : 'arrow-out');
}

export function TransactionItem({
  tx,
  onPress,
  onEdit,
  onDelete,
  swipe = true,
}: {
  tx: TxView;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  swipe?: boolean;
}) {
  const { c } = useTheme();
  const ref = useRef<SwipeableMethods>(null);
  const tone = tx.type === 'income' ? 'income' : tx.type === 'expense' ? 'expense' : 'neutral';

  const row = (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint="Ketuk untuk mengubah, geser ke kiri untuk aksi"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: space[3],
        backgroundColor: pressed ? c.sageSoft : c.surface,
      })}
    >
      <IconTile icon={txIcon(tx)} tone={tone} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt v="bodyStrong" color="inkStrong" numberOfLines={1}>
          {txTitle(tx)}
        </Txt>
        <Txt v="meta" color="inkMuted" numberOfLines={1}>
          {txMeta(tx)}
        </Txt>
        {tx.source === 'auto' || tx.status === 'needs_check' || tx.dup_group ? (
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
            {tx.source === 'auto' ? <Badge kind="auto" /> : null}
            {tx.status === 'needs_check' ? <Badge kind="check" /> : null}
            {tx.dup_group ? <Badge kind="duplicate">Duplikat?</Badge> : null}
          </View>
        ) : null}
      </View>
      <AmountText value={tx.amount} kind={tx.type} size="md" />
    </Pressable>
  );

  if (!swipe || (!onEdit && !onDelete)) return row;

  return (
    <Swipeable
      ref={ref}
      friction={1.6}
      rightThreshold={50}
      overshootRight={false}
      renderRightActions={() => (
        <View style={{ flexDirection: 'row', width: 152 }}>
          <SwipeAction
            label="Edit"
            icon="edit"
            bg={c.surfaceSand}
            fg={c.inkStrong}
            onPress={() => {
              ref.current?.close();
              onEdit?.();
            }}
          />
          <SwipeAction
            label="Hapus"
            icon="trash"
            bg={c.danger}
            fg={c.onDanger}
            onPress={() => {
              ref.current?.close();
              onDelete?.();
            }}
          />
        </View>
      )}
    >
      {row}
    </Swipeable>
  );
}

function SwipeAction({ label, icon, bg, fg, onPress }: { label: string; icon: string; bg: string; fg: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ width: 76, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: pressed ? 0.85 : 1 })}
    >
      <Icon name={icon} size={20} color={fg} />
      <Text style={[type.caption, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** Header grup tanggal: label kapital + total bersih hari itu. */
export function DateHeader({ label, total }: { label: string; total: number }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, marginBottom: space[2], marginTop: space[5] }}>
      <Txt v="overline">{label}</Txt>
      {total !== 0 ? (
        <AmountText value={Math.abs(total)} kind={total < 0 ? 'expense' : 'income'} size="sm" style={{ fontSize: 12.5, lineHeight: 16 }} />
      ) : null}
    </View>
  );
}

/** Kartu putih berisi beberapa TransactionItem dengan pemisah `line`. */
export function TxList({ children }: { children: React.ReactNode }) {
  const { c, shadow } = useTheme();
  const items = React.Children.toArray(children);
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 16, boxShadow: shadow.card, overflow: 'hidden' }}>
      {items.map((ch, i) => (
        <View key={(ch as React.ReactElement).key ?? i}>
          {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 70 }} /> : null}
          {ch}
        </View>
      ))}
    </View>
  );
}
