import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { NotifPermissionContent } from '@/components/NotifPermission';
import { ConfirmDialog } from '@/components/Sheet';
import { Alert, Button, Checkbox, Screen, StepDots, Txt } from '@/components/ui';
import { createAccount, findAccountBySource, setSetting } from '@/db/repo';
import { applyBackup, pickBackup, type BackupFile } from '@/lib/backup';
import { SOURCES } from '@/notif/sources';
import { useNotifPermission } from '@/notif/usePermission';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, space } from '@/theme/tokens';

export default function Onboarding() {
  const router = useRouter();
  const { c } = useTheme();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>(['bca', 'gopay']);
  const [restore, setRestore] = useState<BackupFile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const perm = useNotifPermission();

  const finish = async () => {
    await setSetting('watched_sources', JSON.stringify(selected), true);
    for (const id of selected) {
      const s = SOURCES.find((x) => x.id === id);
      if (s && !(await findAccountBySource(s.id))) {
        await createAccount({ name: s.label, kind: s.kind, initial_balance: 0, notif_source: s.id }, true);
      }
    }
    await setSetting('onboarding_done', '1');
    router.replace('/(tabs)');
  };

  // Izin baru saja diberikan dari layar sistem → lanjut otomatis.
  useEffect(() => {
    if (step === 2 && perm.granted) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perm.granted, step]);

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space[4], height: 56 }}>
      <StepDots active={step} />
      {step < 2 ? (
        <Pressable onPress={finish} accessibilityRole="button" hitSlop={12} style={{ minHeight: 40, justifyContent: 'center' }}>
          <Txt v="labelStrong">Lewati</Txt>
        </Pressable>
      ) : null}
    </View>
  );

  if (step === 0)
    return (
      <Screen
        header={header}
        footer={
          <View style={{ gap: space[2] }}>
            <Button size="lg" block onPress={() => setStep(1)}>
              Mulai
            </Button>
            <Button
              variant="ghost"
              block
              icon="upload"
              onPress={async () => {
                try {
                  setError(null);
                  const d = await pickBackup();
                  if (d) setRestore(d);
                } catch (e) {
                  setError(e instanceof Error ? e.message : String(e));
                }
              }}
            >
              Pulihkan dari backup
            </Button>
          </View>
        }
      >
        <View style={{ height: 220, marginTop: space[8], marginBottom: space[8] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={{ position: 'absolute', left: 8, top: 20, width: 190, height: 120, borderRadius: radius.xl, backgroundColor: c.olive }} />
          <View style={{ position: 'absolute', right: 20, top: 0, width: 120, height: 120, borderRadius: 60, backgroundColor: c.terracotta }} />
          <View style={{ position: 'absolute', right: 52, top: 110, width: 150, height: 96, borderRadius: radius.lg, backgroundColor: c.surfaceSand }} />
          <View style={{ position: 'absolute', left: 30, top: 168, width: 140, height: 18, borderRadius: 9, backgroundColor: c.sage }} />
          <View style={{ position: 'absolute', left: 30, top: 196, width: 90, height: 18, borderRadius: 9, backgroundColor: c.income }} />
        </View>
        <Text style={{ fontFamily: fonts[800], fontSize: 56, lineHeight: 62, letterSpacing: -1.7, color: c.ink }}>Arus</Text>
        <Txt v="title" style={{ marginTop: space[3], fontSize: 26, lineHeight: 32 }}>
          Catat uang tanpa ribet
        </Txt>
        <Txt v="body" color="inkMuted" style={{ marginTop: space[3] }}>
          Arus membaca notifikasi bank & e-wallet, lalu mencatat transaksimu otomatis. Kamu tinggal cek.
        </Txt>
        {error ? (
          <View style={{ marginTop: space[4] }}>
            <Alert tone="danger">{error}</Alert>
          </View>
        ) : null}
        <ConfirmDialog
          visible={!!restore}
          title="Pulihkan dari backup ini?"
          body={restore ? `${restore.accounts.length} akun dan ${restore.transactions.length} transaksi akan dimuat ke HP ini.` : undefined}
          confirmLabel="Pulihkan"
          danger={false}
          icon="upload"
          onCancel={() => setRestore(null)}
          onConfirm={async () => {
            const d = restore;
            setRestore(null);
            if (!d) return;
            try {
              await applyBackup(d);
              await setSetting('onboarding_done', '1');
              router.replace('/(tabs)');
            } catch (e) {
              setError(`Gagal memulihkan: ${String(e)}`);
            }
          }}
        />
      </Screen>
    );

  if (step === 1)
    return (
      <Screen
        header={header}
        footer={
          <Button size="lg" block onPress={() => setStep(2)}>
            {`Lanjut · ${selected.length} dipilih`}
          </Button>
        }
      >
        <Txt v="title" style={{ marginTop: space[6], fontSize: 26, lineHeight: 32 }}>
          Kamu pakai apa saja?
        </Txt>
        <Txt v="body" color="inkMuted" style={{ marginTop: space[3], marginBottom: space[6] }}>
          Pilih bank & e-wallet yang notifikasinya mau dicatat. Tunai selalu tersedia.
        </Txt>
        <View style={{ backgroundColor: c.surface, borderRadius: radius.lg, overflow: 'hidden' }}>
          {SOURCES.map((s, i) => {
            const on = selected.includes(s.id);
            return (
              <View key={s.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: c.line, marginLeft: 16 }} /> : null}
                <Pressable
                  onPress={() => setSelected((x) => (on ? x.filter((y) => y !== s.id) : [...x, s.id]))}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: space[3], padding: 16, backgroundColor: pressed ? c.sageSoft : 'transparent' })}
                >
                  <Checkbox checked={on} />
                  <View style={{ flex: 1 }}>
                    <Txt v="bodyStrong">{s.label}</Txt>
                    <Txt v="meta" color="inkMuted">
                      {s.kind === 'bank' ? 'Bank' : 'E-wallet'}
                      {s.dedicated ? '' : ' · dukungan awal'}
                    </Txt>
                  </View>
                </Pressable>
              </View>
            );
          })}
        </View>
      </Screen>
    );

  const names = SOURCES.filter((s) => selected.includes(s.id))
    .map((s) => s.label)
    .join(' & ');
  return (
    <Screen
      header={header}
      footer={
        <View style={{ gap: space[2] }}>
          <Button size="lg" block icon="settings" onPress={perm.available ? perm.open : finish}>
            Buka pengaturan izin
          </Button>
          <Button variant="ghost" block onPress={finish}>
            Nanti saja, catat manual
          </Button>
        </View>
      }
    >
      <View style={{ marginTop: space[6] }}>
        <NotifPermissionContent sources={names || 'bank & e-wallet pilihanmu'} />
      </View>
      {!perm.available ? (
        <View style={{ marginTop: space[6] }}>
          <Alert tone="warning">Modul notifikasi hanya tersedia di APK Arus, bukan Expo Go.</Alert>
        </View>
      ) : null}
    </Screen>
  );
}
