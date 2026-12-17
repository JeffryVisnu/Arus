import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Share, View } from 'react-native';
import * as Native from '../../modules/arus-notif';
import { ConfirmDialog, Sheet } from '@/components/Sheet';
import { SettingGroup, SettingRow } from '@/components/SettingRow';
import { Alert, Badge, Button, Card, Chip, EmptyState, Gap, IconButton, Screen, TextField, TopBar, Txt, type BadgeKind } from '@/components/ui';
import { useQuery } from '@/db/store';
import { dateTime, signed } from '@/lib/format';
import { suppressLock } from '@/lib/lock';
import { settingOn, toggleSetting, useSettings } from '@/lib/settings';
import { processPending } from '@/notif/ingest';
import { SOURCES, sourceForPackage } from '@/notif/sources';
import type { ParsedTx } from '@/notif/parsers/types';
import { space } from '@/theme/tokens';

const SAMPLES: Record<string, string[]> = {
  bca: [
    'Financial Diary: Pengeluaran sebesar IDR 24,500.00 di kategori Perlengkapan Rumah Tangga.',
    'Transaksi Debit Rp56.300,00 di INDOMARET PT SUKABIRUS BDG pada 10/12 12:10.',
    'Transfer Rp200.000,00 ke GOPAY 0812xxxx berhasil.',
    'Transaksi Kredit Rp11.000.000,00 dari PT MAJU JAYA pada 01/12 09:00.',
  ],
  gopay: [
    'Top up GoPay Rp200.000 dari BCA berhasil. Saldo kamu sekarang Rp363.500.',
    'Pembayaran GoFood Rp38.000 berhasil. Pesananmu sedang disiapkan.',
    'Kamu terima Rp50.000 dari Budi.',
  ],
};

const STATUS: Record<Native.RawStatus, { kind: BadgeKind; label: string }> = {
  pending: { kind: 'neutral', label: 'Antre' },
  parsed: { kind: 'active', label: 'Jadi transaksi' },
  ignored: { kind: 'check', label: 'Diabaikan' },
  unparsed: { kind: 'neutral', label: 'Tidak didukung' },
  error: { kind: 'danger', label: 'Galat' },
};

export default function NotifDebug() {
  const router = useRouter();
  const { settings } = useSettings();
  const { data, reload: load } = useQuery(() => Native.getRecent(200));
  const rows = data ?? [];
  const [test, setTest] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const captureAll = settingOn(settings, 'notif_capture_all');

  const shareAll = async () => {
    const text = rows
      .map((r) => `[${dateTime(r.postTime)}] ${r.pkg} · ${r.status}${r.note ? ` (${r.note})` : ''}\nJudul: ${r.title ?? '-'}\nIsi: ${r.content}`)
      .join('\n\n');
    suppressLock();
    await Share.share({ message: text || 'Belum ada notifikasi tertangkap.' });
  };

  const watchedPkgs = Native.getWatchedPackages();

  return (
    <Screen
      header={
        <TopBar
          small
          title="Debug notifikasi"
          subtitle={`${rows.length} notifikasi tersimpan`}
          onBack={() => router.back()}
          actions={<IconButton icon="send" label="Bagikan semua" onPress={shareAll} />}
        />
      }
    >
      {!Native.isAvailable ? (
        <Alert tone="danger" title="Modul native tidak tersedia">
          Jalankan lewat development build atau APK, bukan Expo Go.
        </Alert>
      ) : (
        <Alert tone="info">
          Kirim contoh notifikasi asli dari sini (tombol bagikan di kanan atas) supaya pola pembacaannya bisa diperbaiki. Data hanya keluar dari HP bila kamu sendiri yang membagikannya.
        </Alert>
      )}

      <SettingGroup title="Status">
        <SettingRow icon="shield" title="Akses notifikasi" desc={Native.isPermissionGranted() ? 'Aktif' : 'Mati'} onPress={() => router.push('/izin-notifikasi')} />
        <SettingRow icon="phone" title="Paket yang dibaca" desc={watchedPkgs.join(', ') || '-'} trailing="none" />
        <SettingRow
          icon="bug"
          tone="warning"
          title="Tangkap semua aplikasi"
          desc="Simpan notifikasi dari aplikasi apa pun untuk mencari nama paket bank baru. Matikan setelah selesai."
          trailing="toggle"
          checked={captureAll}
          onToggle={(on) => toggleSetting('notif_capture_all', on)}
        />
      </SettingGroup>

      <View style={{ flexDirection: 'row', gap: space[2], marginTop: space[4], flexWrap: 'wrap' }}>
        <Button variant="secondary" size="sm" icon="sparkle" onPress={() => setTest(true)}>
          Uji parser
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon="transfer"
          onPress={async () => {
            await processPending();
            load();
          }}
        >
          Proses antrean
        </Button>
        <Button variant="ghost" size="sm" icon="trash" onPress={() => setConfirmClear(true)}>
          Hapus log
        </Button>
      </View>

      <Gap />
      {!rows.length ? <EmptyState icon="bell" title="Belum ada notifikasi tertangkap" body="Lakukan transaksi kecil di BCA atau GoPay, lalu buka layar ini lagi." /> : null}
      <View style={{ gap: space[3] }}>
        {rows.map((r) => {
          const st = STATUS[r.status] ?? STATUS.pending;
          const src = sourceForPackage(r.pkg);
          return (
            <Card key={r.id} style={{ gap: space[2] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                <Txt v="caption" style={{ flex: 1 }} numberOfLines={1}>
                  {src?.label ?? r.pkg}
                </Txt>
                <Badge kind={st.kind} icon={false}>
                  {st.label}
                </Badge>
              </View>
              <Txt v="caption" color="inkMuted">
                {`${dateTime(r.postTime)} · ${r.pkg} · #${r.id}`}
              </Txt>
              {r.title ? (
                <Txt v="labelStrong" selectable>
                  {r.title}
                </Txt>
              ) : null}
              <Txt v="meta" selectable>
                {r.content || '(kosong)'}
              </Txt>
              {r.note ? (
                <Txt v="caption" color="inkMuted">
                  {r.note}
                </Txt>
              ) : null}
              <View style={{ flexDirection: 'row', gap: space[2], marginTop: 4 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  icon="send"
                  onPress={() => {
                    suppressLock();
                    Share.share({ message: `${r.pkg}\nJudul: ${r.title ?? '-'}\nIsi: ${r.content}` });
                  }}
                >
                  Bagikan
                </Button>
                {r.status !== 'parsed' && r.status !== 'pending' ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="transfer"
                    onPress={async () => {
                      await Native.requeue([r.id]);
                      await processPending();
                      load();
                    }}
                  >
                    Coba lagi
                  </Button>
                ) : null}
                {r.txId ? (
                  <Button variant="ghost" size="sm" icon="chevron-right" onPress={() => router.push({ pathname: '/tx/[id]', params: { id: String(r.txId) } })}>
                    Transaksi
                  </Button>
                ) : null}
              </View>
            </Card>
          );
        })}
      </View>

      <ParserTestSheet visible={test} onClose={() => setTest(false)} onInjected={load} />
      <ConfirmDialog
        visible={confirmClear}
        title="Hapus log notifikasi?"
        body="Semua notifikasi mentah yang sudah diproses dihapus dari HP. Transaksi yang sudah tercatat tidak ikut terhapus."
        confirmLabel="Hapus log"
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          setConfirmClear(false);
          await Native.clearLog();
          load();
        }}
      />
    </Screen>
  );
}

function ParserTestSheet({ visible, onClose, onInjected }: { visible: boolean; onClose: () => void; onInjected: () => void }) {
  const [sourceId, setSourceId] = useState('bca');
  const [title, setTitle] = useState('');
  const [text, setText] = useState(SAMPLES.bca[0]);
  const [refTime] = useState(() => Date.now());
  const source = SOURCES.find((s) => s.id === sourceId)!;
  const result: ParsedTx | null = text.trim() ? source.parser({ pkg: source.packages[0], title: title || null, content: text, postTime: refTime }) : null;

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title="Uji parser"
      footer={
        <>
          <Button variant="secondary" style={{ flex: 1 }} onPress={onClose}>
            Tutup
          </Button>
          <Button
            style={{ flex: 1 }}
            disabled={!Native.isAvailable || !text.trim()}
            onPress={async () => {
              await Native.injectTest(source.packages[0], title || null, text);
              await processPending();
              onInjected();
              onClose();
            }}
          >
            Masukkan ke antrean
          </Button>
        </>
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginBottom: space[4] }}>
        {SOURCES.map((s) => (
          <Chip
            key={s.id}
            label={s.label}
            selected={s.id === sourceId}
            onPress={() => {
              setSourceId(s.id);
              if (SAMPLES[s.id]) setText(SAMPLES[s.id][0]);
            }}
          />
        ))}
      </View>
      {SAMPLES[sourceId] ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2], marginBottom: space[4] }}>
          {SAMPLES[sourceId].map((s, i) => (
            <Chip key={i} label={`Contoh ${i + 1}`} selected={text === s} onPress={() => setText(s)} />
          ))}
        </View>
      ) : null}
      <View style={{ gap: space[3] }}>
        <TextField label="Judul notifikasi (opsional)" value={title} onChangeText={setTitle} placeholder="Mis. BCA mobile" />
        <TextField label="Isi notifikasi" value={text} onChangeText={setText} multiline placeholder="Tempel teks notifikasi di sini" />
      </View>
      <Gap h={space[4]} />
      {result ? (
        <Alert tone="income" title={`Dikenali (aturan: ${result.rule})`}>
          {`${result.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} ${signed(result.amount, result.type)}\nMerchant: ${result.merchant ?? '-'}${result.occurredAt ? `\nWaktu: ${dateTime(result.occurredAt)}` : ''}${result.categoryHint ? `\nKategori: ${result.categoryHint}` : ''}${result.transferHint ? `\nKemungkinan transfer dengan: ${result.transferHint}` : ''}`}
        </Alert>
      ) : text.trim() ? (
        <Alert tone="warning" title="Tidak dikenali">
          Pola ini belum cocok dengan aturan mana pun. Bagikan contohnya supaya aturannya bisa ditambah di src/notif/parsers.
        </Alert>
      ) : null}
    </Sheet>
  );
}
