import * as Native from '../../modules/arus-notif';
import { createAccount, createTx, findAccountBySource, findDuplicateCandidate, getSetting, setDupGroup, setSetting } from '@/db/repo';
import { bump } from '@/db/store';
import { db } from '@/db/client';
import { guessCategory } from './categorize';
import { sourceForPackage } from './sources';
import type { ParsedTx } from './parsers/types';

let running: Promise<number> | null = null;

/**
 * Naikkan setiap kali aturan parser bertambah/berubah. Saat versi berubah,
 * notifikasi yang dulu "Diabaikan" dikembalikan ke antrean supaya dicoba lagi
 * dengan aturan baru. Aman: notifikasi yang sudah jadi transaksi tidak disentuh,
 * dan createFromParsed menolak duplikat per native_notif_id.
 */
const PARSER_VERSION = '3';

export async function requeueIgnoredAfterParserUpdate(): Promise<void> {
  if (!Native.isAvailable) return;
  if ((await getSetting('parser_version')) === PARSER_VERSION) return;
  const rows = await Native.getRecent(500);
  const ids = rows.filter((r) => r.status === 'ignored').map((r) => r.id);
  if (ids.length) await Native.requeue(ids);
  await setSetting('parser_version', PARSER_VERSION, true);
}

/**
 * Proses semua notifikasi `pending` di antrean native menjadi transaksi
 * berstatus "Perlu dicek". Aman dipanggil berkali-kali (satu proses sekaligus).
 * Mengembalikan jumlah transaksi baru.
 */
export function processPending(): Promise<number> {
  if (!Native.isAvailable) return Promise.resolve(0);
  if (running) return running;
  running = (async () => {
    let created = 0;
    try {
      for (let round = 0; round < 10; round++) {
        const rows = await Native.getPending(50);
        if (!rows.length) break;
        for (const row of rows) {
          try {
            const r = await processOne(row);
            if (r) created++;
          } catch (e) {
            await Native.markProcessed(row.id, 'error', String(e).slice(0, 200));
          }
        }
      }
    } finally {
      running = null;
      if (created) bump();
    }
    return created;
  })();
  return running;
}

async function processOne(row: Native.RawNotif): Promise<boolean> {
  const source = sourceForPackage(row.pkg);
  if (!source) {
    await Native.markProcessed(row.id, 'unparsed', 'Aplikasi belum didukung');
    return false;
  }
  const parsed = source.parser({ pkg: row.pkg, title: row.title, content: row.content, postTime: row.postTime });
  if (!parsed) {
    await Native.markProcessed(row.id, 'ignored', source.dedicated ? 'Tidak dikenali sebagai transaksi' : 'Belum ada parser khusus');
    return false;
  }
  const txId = await createFromParsed(parsed, source.id, source.label, source.kind, row);
  await Native.markProcessed(row.id, 'parsed', `Aturan: ${parsed.rule}`, txId);
  return true;
}

async function accountFor(sourceId: string, label: string, kind: 'bank' | 'ewallet' | 'cash'): Promise<number> {
  const existing = await findAccountBySource(sourceId);
  if (existing) return existing.id;
  return createAccount({ name: label, kind, initial_balance: 0, notif_source: sourceId }, true);
}

async function createFromParsed(
  p: ParsedTx,
  sourceId: string,
  label: string,
  kind: 'bank' | 'ewallet' | 'cash',
  row: Native.RawNotif
): Promise<number> {
  // Sudah pernah dibuat dari notifikasi ini (mis. app tertutup sebelum markProcessed).
  const dupe = await db().getFirstAsync<{ id: number }>('SELECT id FROM transactions WHERE native_notif_id = ?', row.id);
  if (dupe) return dupe.id;

  const accountId = await accountFor(sourceId, label, kind);
  const categoryId = await guessCategory(p.type, p.merchant, p.categoryHint, row.content);
  const occurredAt = p.occurredAt ?? row.postTime;
  const raw = [row.title, row.content].filter(Boolean).join(' — ');

  const txId = await createTx(
    {
      type: p.type,
      amount: p.amount,
      account_id: accountId,
      to_account_id: null,
      category_id: categoryId,
      occurred_at: occurredAt,
      merchant: p.merchant,
      note: null,
      receipt_uri: null,
      source: 'auto',
      status: 'needs_check',
      raw_text: raw,
      raw_source: sourceId,
      native_notif_id: row.id,
      transfer_hint: p.transferHint ?? null,
    },
    true
  );

  // Tandai pasangan duplikat: arah berlawanan, nominal sama, akun lain, waktu berdekatan.
  const cand = await findDuplicateCandidate({ id: txId, type: p.type, amount: p.amount, account_id: accountId, occurred_at: occurredAt });
  if (cand) {
    const group = `d${Math.min(cand.id, txId)}-${Math.max(cand.id, txId)}`;
    await setDupGroup([txId, cand.id], group);
  }
  return txId;
}
