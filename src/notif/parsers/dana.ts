/**
 * Parser notifikasi DANA (`id.dana`).
 *
 * Format asli (Desember 2026):
 *  - "DANA" · "Berhasil top up saldo Rp10.000 dari GoPay. Lihat detailnya di sini!"
 *
 * Aturan lain di bawah mengikuti pola umum e-wallet dan belum dicocokkan dengan
 * notifikasi asli; kirim contoh dari layar debug untuk memastikannya.
 */
import { END, makeParser } from './engine';
import type { Rule } from './types';
import { AMOUNT, parseRupiah, SEB, sourceIdFromName, tidyName } from './util';

const A = AMOUNT;

function transferOut(m: RegExpExecArray, amountIdx: number, toIdx: number) {
  const to = tidyName(m[toIdx]);
  const hint = sourceIdFromName(to);
  return {
    type: 'expense' as const,
    amount: parseRupiah(m[amountIdx]) ?? 0,
    merchant: `Kirim ke ${to}`,
    occurredAt: null,
    categoryHint: hint ? undefined : 'Kirim Uang',
    transferHint: hint,
  };
}

const rules: Rule[] = [
  {
    name: 'dana-topup',
    re: new RegExp(String.raw`top[\s-]?up(?:\s+saldo)?(?:\s+DANA)?\s+${SEB}${A}(?:\s+(?:dari|via|pakai)\s+(.+?)${END})?`, 'i'),
    map: (m) => {
      const from = m[2] ? tidyName(m[2]) : null;
      return {
        type: 'income',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: from ? `Top-up DANA dari ${from}` : 'Top-up DANA',
        occurredAt: null,
        transferHint: from ? sourceIdFromName(from) : null,
      };
    },
  },
  {
    name: 'dana-refund',
    re: new RegExp(String.raw`(?:Refund|Pengembalian(?:\s+dana)?)\s+${SEB}${A}|${A}\s+(?:telah\s+|sudah\s+)?dikembalikan`, 'i'),
    map: (m) => ({
      type: 'income',
      amount: parseRupiah(m[1] ?? m[2]) ?? 0,
      merchant: 'Refund DANA',
      occurredAt: null,
      categoryHint: 'Refund',
    }),
  },
  {
    name: 'dana-dikirim',
    re: new RegExp(String.raw`${A}\s+(?:(?:udah|sudah|telah|berhasil)\s+)?(?:di)?kirim(?:kan)?\s+ke\s+(.+?)${END}`, 'i'),
    map: (m) => transferOut(m, 1, 2),
  },
  {
    name: 'dana-kirim',
    re: new RegExp(String.raw`(?:Transfer|Kirim(?:\s+uang)?)\s+${SEB}${A}\s+ke\s+(.+?)${END}`, 'i'),
    map: (m) => transferOut(m, 1, 2),
  },
  {
    name: 'dana-terima',
    re: new RegExp(String.raw`(?:terima|menerima|dapat)\s+(?:(?:uang|saldo|DANA)\s+)?${SEB}${A}(?:\s+dari\s+(.+?)${END})?`, 'i'),
    map: (m) => {
      const from = m[2] ? tidyName(m[2]) : null;
      return {
        type: 'income',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: from ? `Terima dari ${from}` : 'Terima uang',
        occurredAt: null,
        transferHint: from ? sourceIdFromName(from) : null,
      };
    },
  },
  {
    name: 'dana-bayar',
    re: new RegExp(String.raw`(?:bayar|membayar|pembayaran)\s+${SEB}${A}\s+(?:ke|di|untuk)\s+(.+?)${END}`, 'i'),
    map: (m) => ({ type: 'expense', amount: parseRupiah(m[1]) ?? 0, merchant: tidyName(m[2]), occurredAt: null }),
  },
];

export const parseDana = makeParser(rules, { generic: true });
