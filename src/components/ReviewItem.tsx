import React from 'react';
import { Text, View } from 'react-native';
import type { AccountKind, TxView } from '@/db/types';
import { dayLabel, time } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type } from '@/theme/tokens';
import { accountTone } from './AccountCard';
import { AmountText } from './AmountText';
import { txIcon, txMeta, txTitle } from './TransactionItem';
import { Alert, Badge, Button, Card, IconTile, Txt } from './ui';

export function ReviewItem({
  tx,
  sourceLabel,
  sourceKind,
  duplicate,
  onIgnore,
  onEdit,
  onConfirm,
  onMakeTransfer,
  onNotDuplicate,
}: {
  tx: TxView;
  sourceLabel: string;
  sourceKind: AccountKind;
  /** Kalimat penjelasan bila cocok dengan transaksi lain / tampak transfer. */
  duplicate?: string | null;
  onIgnore: () => void;
  onEdit: () => void;
  onConfirm: () => void;
  onMakeTransfer?: () => void;
  onNotDuplicate?: () => void;
}) {
  const { c } = useTheme();
  const tone = accountTone(c, sourceKind);
  const iconTone = tx.type === 'income' ? 'income' : tx.type === 'expense' ? 'expense' : 'neutral';
  return (
    <Card style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
        <View style={{ height: 24, paddingHorizontal: 10, borderRadius: radius.sm, backgroundColor: tone.bg, justifyContent: 'center' }}>
          <Text style={[type.caption, { color: tone.fg }]}>{sourceLabel}</Text>
        </View>
        <Txt v="caption" color="inkMuted" style={{ flex: 1 }}>
          {dayLabel(tx.occurred_at)} · {time(tx.occurred_at)}
        </Txt>
        {duplicate ? <Badge kind="duplicate">Duplikat?</Badge> : <Badge kind="check" />}
      </View>

      {tx.raw_text ? (
        <View style={{ backgroundColor: c.bg, borderRadius: radius.md, padding: 12 }}>
          <Text style={[type.meta, { color: c.inkStrong, lineHeight: 18 }]}>“{tx.raw_text}”</Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
        <IconTile icon={txIcon(tx)} tone={iconTone} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt v="bodyStrong" numberOfLines={1}>
            {txTitle(tx)}
          </Txt>
          <Txt v="meta" color="inkMuted" numberOfLines={1}>
            {txMeta(tx)}
          </Txt>
        </View>
        <AmountText value={tx.amount} kind={tx.type} size="md" />
      </View>

      {duplicate ? (
        <Alert
          tone="warning"
          title="Sepertinya ini transfer"
          action={
            onNotDuplicate ? (
              <Text onPress={onNotDuplicate} accessibilityRole="button" style={[type.labelStrong, { color: c.warningInk, textDecorationLine: 'underline', marginTop: 4 }]}>
                Bukan, biarkan terpisah
              </Text>
            ) : undefined
          }
        >
          {duplicate}
        </Alert>
      ) : null}

      <View style={{ flexDirection: 'row', gap: space[2] }}>
        <Button variant="ghost" size="sm" onPress={onIgnore} style={{ paddingHorizontal: 12 }}>
          Abaikan
        </Button>
        <Button variant="secondary" size="sm" icon="edit" onPress={onEdit}>
          Edit
        </Button>
        {duplicate && onMakeTransfer ? (
          <Button size="sm" icon="transfer" style={{ flex: 1 }} onPress={onMakeTransfer}>
            Jadikan transfer
          </Button>
        ) : (
          <Button size="sm" icon="check" style={{ flex: 1 }} onPress={onConfirm}>
            Konfirmasi
          </Button>
        )}
      </View>
    </Card>
  );
}
