import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { NotifPermissionContent } from '@/components/NotifPermission';
import { Alert, Button, Gap, Screen, TopBar } from '@/components/ui';
import { parseList, useSettings } from '@/lib/settings';
import { DEFAULT_WATCHED, sourceById } from '@/notif/sources';
import { useNotifPermission } from '@/notif/usePermission';
import { space } from '@/theme/tokens';

export default function IzinNotifikasi() {
  const router = useRouter();
  const { settings } = useSettings();
  const perm = useNotifPermission();
  const names = parseList(settings.watched_sources, DEFAULT_WATCHED)
    .map((id) => sourceById(id)?.label)
    .filter(Boolean)
    .join(' & ');

  return (
    <Screen
      header={<TopBar small title="Akses notifikasi" onBack={() => router.back()} />}
      footer={
        <View style={{ gap: space[2] }}>
          <Button size="lg" block icon="settings" onPress={perm.open} disabled={!perm.available}>
            Buka pengaturan izin
          </Button>
          <Button variant="ghost" block onPress={() => router.back()}>
            {perm.granted ? 'Selesai' : 'Nanti saja, catat manual'}
          </Button>
        </View>
      }
    >
      <Gap h={space[4]} />
      <NotifPermissionContent sources={names || 'bank & e-wallet pilihanmu'} />
      <Gap />
      {!perm.available ? (
        <Alert tone="danger" title="Modul notifikasi tidak tersedia">
          Fitur ini butuh development build atau APK Arus, bukan Expo Go.
        </Alert>
      ) : perm.granted ? (
        <Alert tone="income" title="Akses aktif">
          Arus sudah bisa membaca notifikasi transaksi. Kamu bisa mematikannya dari pengaturan izin kapan saja.
        </Alert>
      ) : (
        <Alert tone="warning" title="Akses belum aktif">
          Di layar berikutnya, cari Arus lalu nyalakan izin akses notifikasi. Android mungkin menampilkan peringatan umum; Arus hanya menyimpan notifikasi dari aplikasi yang kamu pilih.
        </Alert>
      )}
    </Screen>
  );
}
