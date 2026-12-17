/**
 * Parser notifikasi GoPay (`com.gojek.gopay`) dan Gojek (`com.gojek.app`).
 *
 * Contoh yang dikenali:
 *  - "Top up GoPay Rp200.000 dari BCA berhasil. Saldo kamu sekarang Rp363.500."
 *  - "Pembayaran GoFood Rp38.000 berhasil. Pesananmu sedang disiapkan."
 *  - "Kamu bayar Rp24.000 ke Kopi Kenangan."
 *  - "Kamu terima Rp50.000 dari Budi."
 *  - "Transfer Rp100.000 ke Rina berhasil."
 *  - "Refund Rp15.000 sudah masuk ke GoPay kamu."
 *  Format asli (Desember 2026, aplikasi GoPay):
 *  - "Transfer berhasil" · "Rp10.000 udah dikirim ke DANA DNID I TJAXXXX VISXX."
 *  - "GoPay" · "Anda telah menerima GoPay sebanyak Rp10.000."
 */
import { END, makeParser } from './engine';
import type { Rule } from './types';
import { AMOUNT, parseRupiah, SEB, sourceIdFromName, tidyName } from './util';

const A = AMOUNT;

const rules: Rule[] = [
  {
    // Nominal di depan: "Rp10.000 udah dikirim ke DANA …"
    name: 'gopay-dikirim',
    re: new RegExp(String.raw`${A}\s+(?:(?:udah|sudah|telah|berhasil)\s+)?(?:di)?kirim(?:kan)?\s+ke\s+(.+?)${END}`, 'i'),
    map: (m) => {
      const to = tidyName(m[2]);
      const hint = sourceIdFromName(to);
      return {
        type: 'expense',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: `Kirim ke ${to}`,
        occurredAt: null,
        categoryHint: hint ? undefined : 'Kirim Uang',
        transferHint: hint,
      };
    },
  },
  {
    name: 'gopay-topup',
    re: new RegExp(String.raw`Top[\s-]?up\s+(?:GoPay\s+|saldo\s+)?${SEB}${A}(?:\s+(?:dari|via|pakai)\s+(.+?)${END})?`, 'i'),
    map: (m) => {
      const from = m[2] ? tidyName(m[2]) : null;
      return {
        type: 'income',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: from ? `Top-up GoPay dari ${from}` : 'Top-up GoPay',
        occurredAt: null,
        transferHint: from ? sourceIdFromName(from) : null,
      };
    },
  },
  {
    name: 'gopay-refund',
    re: new RegExp(String.raw`(?:Refund|Pengembalian(?:\s+dana)?)\s+${SEB}${A}|${A}\s+(?:telah\s+|sudah\s+)?dikembalikan`, 'i'),
    map: (m) => ({
      type: 'income',
      amount: parseRupiah(m[1] ?? m[2]) ?? 0,
      merchant: 'Refund GoPay',
      occurredAt: null,
      categoryHint: 'Refund',
    }),
  },
  {
    name: 'gopay-transfer-keluar',
    re: new RegExp(String.raw`(?:Transfer|Kirim(?:\s+uang)?)\s+${SEB}${A}\s+ke\s+(.+?)${END}`, 'i'),
    map: (m) => {
      const to = tidyName(m[2]);
      const hint = sourceIdFromName(to);
      return {
        type: 'expense',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: `Kirim ke ${to}`,
        occurredAt: null,
        categoryHint: hint ? undefined : 'Kirim Uang',
        transferHint: hint,
      };
    },
  },
  {
    name: 'gopay-terima',
    re: new RegExp(String.raw`(?:terima|menerima|dapat)\s+(?:(?:uang|saldo|GoPay)\s+)?${SEB}${A}(?:\s+dari\s+(.+?)${END})?`, 'i'),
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
    name: 'gopay-bayar',
    re: new RegExp(String.raw`(?:bayar|membayar|pembayaran)\s+${SEB}${A}\s+(?:ke|di|untuk)\s+(.+?)${END}`, 'i'),
    map: (m) => ({
      type: 'expense',
      amount: parseRupiah(m[1]) ?? 0,
      merchant: tidyName(m[2]),
      occurredAt: null,
    }),
  },
  {
    name: 'gopay-bayar-merchant-dulu',
    re: new RegExp(String.raw`(?:Pembayaran|Bayar)\s+(?:ke\s+|di\s+)?([^\n]+?)\s+${SEB}${A}`, 'i'),
    map: (m) => {
      const merchant = tidyName(m[1]);
      if (/^(berhasil|sukses|kamu)$/i.test(merchant)) return null;
      return { type: 'expense', amount: parseRupiah(m[2]) ?? 0, merchant, occurredAt: null };
    },
  },
];

export const parseGopay = makeParser(rules, { generic: true });
