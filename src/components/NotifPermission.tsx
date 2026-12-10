import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import { Icon } from './Icon';
import { Txt } from './ui';

/** Isi penjelasan izin notifikasi: tile lonceng, judul, isi, tiga poin privasi. */
export function NotifPermissionContent({ sources }: { sources: string }) {
  const { c } = useTheme();
  const points = [
    { icon: 'bell', text: `Hanya notifikasi dari ${sources} yang dibaca` },
    { icon: 'shield', text: 'Data tersimpan di HP kamu, tidak dikirim ke mana pun' },
    { icon: 'settings', text: 'Bisa dimatikan kapan saja di Pengaturan' },
  ];
  return (
    <View style={{ gap: space[4] }}>
      <View style={{ width: 88, height: 88, borderRadius: radius.xl, backgroundColor: c.terracotta, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="bell" size={40} color={c.onTerracotta} />
      </View>
      <Txt v="title" style={{ fontSize: 26, lineHeight: 32 }}>
        Izinkan Arus membaca notifikasi
      </Txt>
      <Txt v="body" color="inkMuted">
        {`Supaya transaksi ${sources} tercatat sendiri tanpa kamu ketik.`}
      </Txt>
      <View style={{ gap: space[3], marginTop: space[2] }}>
        {points.map((p) => (
          <View key={p.text} style={{ flexDirection: 'row', gap: space[3], alignItems: 'center' }}>
            <View style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: c.sageSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={p.icon} size={18} color={c.inkStrong} />
            </View>
            <Txt v="body" style={{ flex: 1 }}>
              {p.text}
            </Txt>
          </View>
        ))}
      </View>
    </View>
  );
}
