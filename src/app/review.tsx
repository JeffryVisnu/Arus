import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import * as Native from '../../modules/arus-notif';
import { ReviewItem } from '@/components/ReviewItem';
import { ConfirmDialog } from '@/components/Sheet';
import { txTitle } from '@/components/TransactionItem';
import { Alert, Button, EmptyState, Gap, Screen, TopBar } from '@/components/ui';
import { clearDupGroup, clearTransferHint, confirmTx, convertToTransfer, deleteTx, listAccounts, listTx, mergeAsTransfer } from '@/db/repo';
import { useQuery } from '@/db/store';
import type { AccountWithBalance, TxView } from '@/db/types';
import { isToday, signed } from '@/lib/format';
import { parseList, useSettings } from '@/lib/settings';
import { DEFAULT_WATCHED, sourceById } from '@/notif/sources';
import { space } from '@/theme/tokens';

interface Hint {
  text: string;
  merge?: () => Promise<void>;
  dismiss: () => Promise<void>;
}

export default function Review() {
  const router = useRouter();
  const { settings } = useSettings();
  const { data: items } = useQuery(() => listTx({ needsCheck: true }));
  const { data: dupPeers } = useQuery(async () => {
    // Transaksi pasangan duplikat bisa saja sudah terkonfirmasi; ambil semua yang punya grup.
    const all = await listTx({ from: Date.now() - 90 * 86_400_000 });
    return all.filter((t) => t.dup_group);
  });
  const { data: accounts } = useQuery(() => listAccounts(true));
  const [ignore, setIgnore] = useState<TxView | null>(null);

  const watched = parseList(settings.watched_sources, DEFAULT_WATCHED)
    .map((id) => sourceById(id)?.label)
    .filter(Boolean)
    .join(' & ');
  const list = items ?? [];
  const today = list.filter((t) => isToday(t.created_at)).length;

  const hintFor = (t: TxView): Hint | null => {
    if (t.dup_group) {
      const peer = (dupPeers ?? []).find((p) => p.dup_group === t.dup_group && p.id !== t.id);
      if (peer) {
        const out = t.type === 'expense' ? t : peer;
        const inc = t.type === 'expense' ? peer : t;
        return {
          text: `Cocok dengan ${txTitle(peer)} ${signed(peer.amount, peer.type)} di ${peer.account_name}. Kemungkinan satu transfer ${out.account_name} → ${inc.account_name}, bukan dua transaksi.`,
          merge: () => mergeAsTransfer(out.id, inc.id),
          dismiss: () => clearDupGroup(t.dup_group!),
        };
      }
    }
    if (t.transfer_hint && t.type !== 'transfer') {
      const other = findAccountForHint(accounts ?? [], t.transfer_hint, t.account_id);
      const label = t.transfer_hint === 'cash' ? 'Tunai' : sourceById(t.transfer_hint)?.label ?? t.transfer_hint;
      const dir = t.type === 'income' ? `dari ${label}` : `ke ${label}`;
      return {
        text: other
          ? `Uang ${dir} biasanya pindah antar akunmu sendiri. Jadikan transfer ${t.type === 'income' ? `${other.name} → ${t.account_name}` : `${t.account_name} → ${other.name}`} agar tidak terhitung sebagai ${t.type === 'income' ? 'pemasukan' : 'pengeluaran'}.`
          : `Uang ${dir} sepertinya transfer antar akunmu. Tambah akun ${label} dulu untuk menjadikannya transfer.`,
        merge: other ? () => convertToTransfer(t.id, other.id) : undefined,
        dismiss: () => clearTransferHint(t.id),
      };
    }
    return null;
  };

  const plain = list.filter((t) => !hintFor(t));

  return (
    <Screen
      header={<TopBar title="Review otomatis" subtitle={list.length ? `${list.length} perlu dicek · ${today} dari notifikasi hari ini` : 'Semua sudah dicek'} onBack={() => router.back()} />}
      footer={
        list.length ? (
          <View style={{ flexDirection: 'row', gap: space[3] }}>
            <Button variant="ghost" onPress={() => router.back()}>
              Nanti saja
            </Button>
            <Button style={{ flex: 1 }} icon="check" disabled={!plain.length} onPress={() => confirmTx(plain.map((t) => t.id))}>
              {`Konfirmasi semua (${plain.length})`}
            </Button>
          </View>
        ) : undefined
      }
    >
      <Alert tone="info" icon="shield">
        {`Arus membaca notifikasi ${watched || 'bank & e-wallet'}. Cek dulu sebelum masuk ke catatan.`}
      </Alert>
      {Native.isAvailable && !Native.isPermissionGranted() ? (
        <>
          <Gap h={space[3]} />
          <Alert tone="warning" title="Akses notifikasi mati" onPress={() => router.push('/izin-notifikasi')}>
            Transaksi baru tidak akan tercatat otomatis sampai akses dinyalakan lagi.
          </Alert>
        </>
      ) : null}
      <Gap h={space[4]} />
      {items && !list.length ? (
        <EmptyState icon="check" title="Tidak ada yang perlu dicek" body="Transaksi baru dari notifikasi akan muncul di sini dengan label Perlu dicek." />
      ) : null}
      <View style={{ gap: space[4] }}>
        {list.map((t) => {
          const hint = hintFor(t);
          const src = sourceById(t.raw_source);
          return (
            <ReviewItem
              key={t.id}
              tx={t}
              sourceLabel={src?.label ?? t.account_name ?? 'Manual'}
              sourceKind={src?.kind ?? t.account_kind ?? 'cash'}
              duplicate={hint?.text}
              onIgnore={() => setIgnore(t)}
              onEdit={() => router.push({ pathname: '/tx/[id]', params: { id: String(t.id) } })}
              onConfirm={() => confirmTx([t.id])}
              onMakeTransfer={hint?.merge}
              onNotDuplicate={hint?.dismiss}
            />
          );
        })}
      </View>
      <ConfirmDialog
        visible={!!ignore}
        title="Abaikan transaksi ini?"
        body={ignore ? `${txTitle(ignore)} · ${signed(ignore.amount, ignore.type)} tidak akan masuk catatan. Teks notifikasi aslinya tetap ada di log debug.` : undefined}
        confirmLabel="Abaikan"
        onCancel={() => setIgnore(null)}
        onConfirm={async () => {
          const t = ignore;
          setIgnore(null);
          if (t) await deleteTx(t.id);
        }}
      />
    </Screen>
  );
}

function findAccountForHint(accounts: AccountWithBalance[], hint: string, exclude: number) {
  if (hint === 'cash') return accounts.find((a) => a.kind === 'cash' && !a.archived && a.id !== exclude);
  const bySource = accounts.find((a) => a.notif_source === hint && a.id !== exclude);
  if (bySource) return bySource;
  const label = sourceById(hint)?.label.toLowerCase();
  return label ? accounts.find((a) => a.name.toLowerCase() === label && a.id !== exclude) : undefined;
}
