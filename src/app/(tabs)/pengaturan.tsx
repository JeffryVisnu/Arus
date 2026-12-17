import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import * as Native from '../../../modules/arus-notif';
import { ConfirmDialog, Sheet } from '@/components/Sheet';
import { SettingGroup, SettingRow } from '@/components/SettingRow';
import { Alert, Badge, Button, Card, Checkbox, Screen, TopBar, Txt } from '@/components/ui';
import { setSetting } from '@/db/repo';
import { biometricAvailable, clearPin } from '@/lib/pin';
import { parseList, settingOn, toggleSetting, useSettings } from '@/lib/settings';
import { DEFAULT_WATCHED, SOURCES } from '@/notif/sources';
import { useNotifPermission } from '@/notif/usePermission';
import type { ThemeMode } from '@/theme/ThemeProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

const THEME_LABEL: Record<ThemeMode, string> = { system: 'Ikuti sistem', light: 'Terang', dark: 'Gelap' };

export default function Pengaturan() {
  const router = useRouter();
  const { mode } = useTheme();
  const { settings } = useSettings();
  const perm = useNotifPermission();
  const watched = parseList(settings.watched_sources, DEFAULT_WATCHED);
  const lockOn = settingOn(settings, 'lock_enabled');
  const bioOn = settingOn(settings, 'lock_biometric');
  const autoOn = !settingOn(settings, 'notif_auto_off');
  const [bioOk, setBioOk] = useState(false);
  const [themeSheet, setThemeSheet] = useState(false);
  const [sourceSheet, setSourceSheet] = useState(false);
  const [confirmPinOff, setConfirmPinOff] = useState(false);

  useEffect(() => {
    biometricAvailable().then(setBioOk);
  }, []);

  const setWatched = (ids: string[]) => setSetting('watched_sources', JSON.stringify(ids));
  const toggleSource = (id: string, on: boolean) => setWatched(on ? [...new Set([...watched, id])] : watched.filter((x) => x !== id));
  const shown = SOURCES.filter((s) => s.dedicated || watched.includes(s.id));

  return (
    <Screen header={<TopBar title="Pengaturan" />}>
      <Card style={{ gap: space[3] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt v="heading">Akses notifikasi</Txt>
          {!perm.granted ? <Badge kind="check">Mati</Badge> : autoOn ? <Badge kind="active">Aktif</Badge> : <Badge kind="neutral">Dijeda</Badge>}
        </View>
        <Txt v="meta" color="inkMuted">
          Arus membaca notifikasi transaksi dari bank & e-wallet yang kamu pilih untuk mencatat otomatis. Isi notifikasi lain tidak dibaca dan data tidak keluar dari HP.
        </Txt>
        {perm.available ? (
          <SettingRow
            icon="bolt"
            title="Pencatatan otomatis"
            desc={
              autoOn
                ? 'Berjalan di latar belakang, juga saat Arus tertutup dan setelah HP dinyalakan ulang. Hanya bekerja sebentar saat notifikasi bank/e-wallet masuk.'
                : 'Dijeda. Arus tidak berjalan di latar belakang dan notifikasi transaksi tidak dibaca. Catat manual selama dijeda.'
            }
            trailing="toggle"
            checked={autoOn}
            onToggle={(on) => {
              Native.setAutoEnabled(on);
              toggleSetting('notif_auto_off', !on);
            }}
          />
        ) : null}
        {!perm.granted ? (
          <>
            <Alert tone="warning">{perm.available ? 'Transaksi baru tidak tercatat otomatis selama akses mati.' : 'Butuh APK/development build, bukan Expo Go.'}</Alert>
            <Button icon="bell" onPress={() => router.push('/izin-notifikasi')}>
              Aktifkan lagi
            </Button>
          </>
        ) : null}
      </Card>

      <SettingGroup title="Bank & e-wallet yang dibaca">
        {shown.map((s) => (
          <SettingRow
            key={s.id}
            icon={s.kind === 'bank' ? 'bank' : 'phone'}
            tone={s.kind === 'bank' ? 'neutral' : 'expense'}
            title={s.label}
            desc={[s.dedicated ? 'Pola khusus' : 'Tebakan umum, butuh contoh notifikasi', s.packages.some((p) => Native.isPackageInstalled(p)) ? 'terpasang' : perm.available ? 'aplikasi tidak ditemukan' : null]
              .filter(Boolean)
              .join(' · ')}
            trailing="toggle"
            checked={watched.includes(s.id)}
            onToggle={(on) => toggleSource(s.id, on)}
          />
        ))}
        <SettingRow icon="plus" title="Tambah bank/e-wallet" desc="Mandiri, BRI, OVO, DANA" onPress={() => setSourceSheet(true)} />
      </SettingGroup>

      <SettingGroup title="Keamanan">
        <SettingRow
          icon="lock"
          title="Kunci dengan PIN"
          desc="Diminta setiap membuka Arus"
          trailing="toggle"
          checked={lockOn}
          onToggle={(on) => (on ? router.push('/pin') : setConfirmPinOff(true))}
        />
        <SettingRow
          icon="fingerprint"
          title="Sidik jari"
          desc={!bioOk ? 'Tidak tersedia atau belum didaftarkan di HP ini' : lockOn ? 'Buka kunci tanpa mengetik PIN' : 'Nyalakan kunci PIN dulu'}
          trailing="toggle"
          checked={bioOn && lockOn}
          onToggle={(on) => {
            if (lockOn && bioOk) toggleSetting('lock_biometric', on);
          }}
        />
        {lockOn ? <SettingRow icon="edit" title="Ganti PIN" onPress={() => router.push('/pin')} /> : null}
      </SettingGroup>

      <SettingGroup title="Data">
        <SettingRow icon="download" title="Export CSV / Excel" desc="Per periode & akun" onPress={() => router.push('/export')} />
        <SettingRow icon="cloud" title="Backup & pulihkan" desc="Simpan salinan ke Drive atau penyimpanan pilihanmu" value="Manual" onPress={() => router.push('/backup')} />
        <SettingRow icon="wallet" title="Akun & kategori" onPress={() => router.push('/akun-kategori')} />
        <SettingRow icon="flag" title="Anggaran" onPress={() => router.push('/anggaran')} />
      </SettingGroup>

      <SettingGroup title="Tampilan">
        <SettingRow icon="moon" title="Mode gelap" value={THEME_LABEL[mode]} onPress={() => setThemeSheet(true)} />
      </SettingGroup>

      <SettingGroup title="Lainnya">
        <SettingRow icon="bug" title="Debug notifikasi" desc="Lihat notifikasi mentah yang tertangkap" onPress={() => router.push('/notif-debug')} />
        <SettingRow icon="info" title="Tentang Arus" desc={`Versi ${Constants.expoConfig?.version ?? '1.0.0'} · data hanya di HP ini`} trailing="none" />
      </SettingGroup>

      <Sheet visible={themeSheet} onClose={() => setThemeSheet(false)} title="Mode gelap" scroll={false}>
        {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
          <Pressable
            key={m}
            onPress={async () => {
              await setSetting('theme', m === 'system' ? null : m);
              setThemeSheet(false);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: mode === m }}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}
          >
            <Txt v="bodyStrong">{THEME_LABEL[m]}</Txt>
            <Checkbox checked={mode === m} />
          </Pressable>
        ))}
      </Sheet>

      <Sheet visible={sourceSheet} onClose={() => setSourceSheet(false)} title="Bank & e-wallet">
        <Txt v="meta" color="inkMuted" style={{ marginBottom: space[3] }}>
          Yang belum punya pola khusus tetap dicoba dibaca dengan tebakan umum. Kirim contoh notifikasinya dari layar Debug agar pembacaannya akurat.
        </Txt>
        {SOURCES.map((s) => {
          const on = watched.includes(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => toggleSource(s.id, !on)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: 12 }}
            >
              <Checkbox checked={on} />
              <View style={{ flex: 1 }}>
                <Txt v="bodyStrong">{s.label}</Txt>
                <Txt v="meta" color="inkMuted">
                  {s.dedicated ? 'Pola khusus' : 'Tebakan umum'}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </Sheet>

      <ConfirmDialog
        visible={confirmPinOff}
        title="Matikan kunci PIN?"
        body="Arus bisa dibuka tanpa PIN atau sidik jari. Catatan keuanganmu terlihat oleh siapa pun yang memegang HP ini."
        confirmLabel="Matikan"
        icon="lock"
        onCancel={() => setConfirmPinOff(false)}
        onConfirm={async () => {
          setConfirmPinOff(false);
          await clearPin();
          await setSetting('lock_biometric', null, true);
          await setSetting('lock_enabled', null);
        }}
      />
    </Screen>
  );
}
