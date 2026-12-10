import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ConfirmDialog } from '@/components/Sheet';
import { SettingGroup, SettingRow } from '@/components/SettingRow';
import { Alert, Gap, Screen, TopBar } from '@/components/ui';
import { applyBackup, makeBackup, pickBackup, type BackupFile } from '@/lib/backup';
import { dateTime } from '@/lib/format';
import { space } from '@/theme/tokens';

export default function Backup() {
  const router = useRouter();
  const [msg, setMsg] = useState<{ tone: 'income' | 'danger'; text: string } | null>(null);
  const [pending, setPending] = useState<BackupFile | null>(null);

  return (
    <Screen header={<TopBar small title="Backup & pulihkan" onBack={() => router.back()} />}>
      <Alert tone="info" icon="shield">
        Arus tidak punya server. Backup berupa satu file JSON yang kamu simpan sendiri, misalnya ke Google Drive lewat lembar bagikan. PIN tidak ikut disimpan.
      </Alert>
      <SettingGroup title="Backup">
        <SettingRow
          icon="cloud"
          title="Buat backup sekarang"
          desc="Akun, kategori, transaksi, anggaran, dan pengaturan"
          onPress={async () => {
            try {
              const n = await makeBackup();
              setMsg({ tone: 'income', text: `Backup berisi ${n} transaksi siap disimpan.` });
            } catch (e) {
              setMsg({ tone: 'danger', text: `Backup gagal: ${String(e)}` });
            }
          }}
        />
      </SettingGroup>
      <SettingGroup title="Pulihkan">
        <SettingRow
          icon="upload"
          title="Pulihkan dari file backup"
          desc="Mengganti semua data di HP ini"
          onPress={async () => {
            try {
              const data = await pickBackup();
              if (data) setPending(data);
            } catch (e) {
              setMsg({ tone: 'danger', text: e instanceof Error ? e.message : String(e) });
            }
          }}
        />
      </SettingGroup>
      {msg ? (
        <>
          <Gap h={space[4]} />
          <Alert tone={msg.tone}>{msg.text}</Alert>
        </>
      ) : null}
      <ConfirmDialog
        visible={!!pending}
        title="Ganti semua data dengan backup?"
        body={
          pending
            ? `Backup ${dateTime(pending.exported_at)}: ${pending.accounts.length} akun, ${pending.transactions.length} transaksi. Semua data di HP ini sekarang akan diganti dan tidak bisa dikembalikan.`
            : undefined
        }
        confirmLabel="Pulihkan"
        icon="upload"
        onCancel={() => setPending(null)}
        onConfirm={async () => {
          const d = pending;
          setPending(null);
          if (!d) return;
          try {
            await applyBackup(d);
            setMsg({ tone: 'income', text: `Data dipulihkan: ${d.transactions.length} transaksi.` });
          } catch (e) {
            setMsg({ tone: 'danger', text: `Gagal memulihkan: ${String(e)}` });
          }
        }}
      />
    </Screen>
  );
}
