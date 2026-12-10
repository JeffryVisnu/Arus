import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Button, IconTile, Txt } from './ui';

/** Bottom sheet di atas scrim. */
export function Sheet({
  visible,
  onClose,
  title,
  children,
  footer,
  scroll = true,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  scroll?: boolean;
}) {
  const { c, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Animated.View entering={FadeIn.duration(160)} style={{ flex: 1, backgroundColor: c.scrim, justifyContent: 'flex-end' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Tutup" accessibilityRole="button" />
        <Animated.View
          entering={SlideInDown.duration(220)}
          style={{
            backgroundColor: c.surface,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            boxShadow: shadow.fab,
            maxHeight: '88%',
            paddingBottom: insets.bottom + space[4],
          }}
        >
          <View style={{ alignItems: 'center', paddingTop: 10 }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: c.sage }} />
          </View>
          {title ? (
            <Txt v="titleSmall" style={{ paddingHorizontal: space[5], paddingTop: space[4], paddingBottom: space[2] }}>
              {title}
            </Txt>
          ) : null}
          {scroll ? (
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: space[5], paddingVertical: space[3] }}>
              {children}
            </ScrollView>
          ) : (
            <View style={{ paddingHorizontal: space[5], paddingVertical: space[3] }}>{children}</View>
          )}
          {footer ? <View style={{ paddingHorizontal: space[5], paddingTop: space[3], flexDirection: 'row', gap: space[3] }}>{footer}</View> : null}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

/** Dialog konfirmasi berbentuk sheet bawah. */
export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  danger = true,
  icon,
  onConfirm,
  onCancel,
  extra,
}: {
  visible: boolean;
  title: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  icon?: string;
  onConfirm: () => void;
  onCancel: () => void;
  extra?: React.ReactNode;
}) {
  return (
    <Sheet visible={visible} onClose={onCancel} scroll={false}>
      <View style={{ paddingTop: space[3], gap: space[3] }}>
        <IconTile icon={icon ?? (danger ? 'trash' : 'info')} tone={danger ? 'danger' : 'neutral'} size={48} iconSize={24} />
        <Txt v="titleSmall">{title}</Txt>
        {body ? (
          <Txt v="body" color="inkMuted">
            {body}
          </Txt>
        ) : null}
        {extra}
        <View style={{ flexDirection: 'row', gap: space[3], marginTop: space[2] }}>
          <Button variant="secondary" style={{ flex: 1 }} onPress={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} style={{ flex: 1 }} onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </View>
      </View>
    </Sheet>
  );
}
