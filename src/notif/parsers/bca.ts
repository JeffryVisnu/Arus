/**
 * Parser notifikasi BCA (BCA mobile `com.bca`, myBCA `com.bca.mybca.omni.android`).
 *
 * Contoh yang dikenali:
 *  - "Transaksi Debit Rp56.300,00 di INDOMARET PT SUKABIRUS BDG pada 10/12 12:10."
 *  - "Transfer Rp200.000,00 ke GOPAY 0812xxxx berhasil."
 *  - "Transaksi Kredit Rp11.000.000,00 dari PT MAJU JAYA pada 01/12 09:00."
 *  - "Pembayaran QRIS Rp25.000 ke WARUNG BU SRI berhasil."
 *  - "Tarik Tunai Rp500.000,00 pada 09/12 18:00"
 *  - "Financial Diary: Pengeluaran sebesar IDR 24,500.00 di kategori Perlengkapan Rumah Tangga."
 *    (format asli BCA mobile, Desember 2026; tanpa nama merchant)
 *
 * Format asli bisa berbeda; kirim contoh dari layar debug untuk menambah aturan.
 */
import { END, makeParser } from './engine';
import type { Rule } from './types';
import { AMOUNT, parseDateTime, parseRupiah, sourceIdFromName, tidyName } from './util';

const A = AMOUNT;
const SEB = String.raw`(?:sebesar\s+)?`;

/**
 * Kategori Financial Diary BCA → nama kategori bawaan Arus.
 * Tidak dikenali → undefined, lalu tebakan kata kunci di categorize.ts yang jalan.
 */
const DIARY_CATEGORY: [RegExp, string][] = [
  [/makan|minum|kuliner|restoran/i, 'Makan & Minum'],
  [/belanja|rumah\s*tangga|perlengkapan|kebutuhan|fashion|pakaian/i, 'Belanja'],
  [/transport|kendaraan|bensin|bbm|parkir|tol/i, 'Transportasi'],
  [/tagihan|listrik|air|telepon|internet|pulsa|asuransi|cicilan|kartu kredit/i, 'Tagihan'],
  [/hiburan|liburan|wisata|hobi|travel/i, 'Hiburan'],
  [/kesehatan|medis|obat/i, 'Kesehatan'],
  [/pendidikan|sekolah|kursus/i, 'Pendidikan'],
  [/hadiah|donasi|sumbangan|zakat|amal/i, 'Hadiah'],
  [/transfer|kirim/i, 'Kirim Uang'],
  [/gaji|penghasilan|payroll/i, 'Gaji'],
  [/investasi|bunga|dividen|deposito/i, 'Investasi'],
  [/refund|pengembalian/i, 'Refund'],
];

function diaryCategory(name: string | undefined): string | undefined {
  if (!name) return undefined;
  return DIARY_CATEGORY.find(([re]) => re.test(name))?.[1];
}

const rules: Rule[] = [
  {
    // BCA mobile "Financial Diary": jenis + nominal + kategori BCA, tanpa merchant.
    name: 'bca-financial-diary',
    re: new RegExp(
      String.raw`(?:Financial\s+Diary\s*:?\s*)?(Pengeluaran|Pemasukan)\s+${SEB}${A}(?:\s+(?:di|ke|dalam|pada)\s+kategori\s+(.+?)${END})?`,
      'i'
    ),
    map: (m, n, full) => {
      const cat = m[3] ? tidyName(m[3]) : undefined;
      return {
        type: /pemasukan/i.test(m[1]) ? 'income' : 'expense',
        amount: parseRupiah(m[2]) ?? 0,
        merchant: cat ? `BCA · ${cat}` : null,
        occurredAt: parseDateTime(full, n.postTime),
        categoryHint: diaryCategory(cat),
      };
    },
  },
  {
    name: 'bca-tarik-tunai',
    re: new RegExp(String.raw`Tarik\s+Tunai\s+${SEB}${A}`, 'i'),
    map: (m, n, full) => ({
      type: 'expense',
      amount: parseRupiah(m[1]) ?? 0,
      merchant: 'Tarik tunai',
      occurredAt: parseDateTime(full, n.postTime),
      transferHint: 'cash',
    }),
  },
  {
    name: 'bca-debit',
    re: new RegExp(String.raw`Transaksi\s+Debit\s+${SEB}${A}\s+(?:di|ke|pada)\s+(.+?)${END}`, 'i'),
    map: (m, n, full) => ({
      type: 'expense',
      amount: parseRupiah(m[1]) ?? 0,
      merchant: tidyName(m[2]),
      occurredAt: parseDateTime(full, n.postTime),
    }),
  },
  {
    name: 'bca-kredit',
    re: new RegExp(
      String.raw`(?:Transaksi\s+Kredit|Dana\s+masuk|Transfer\s+masuk|(?:Anda|Kamu)\s+menerima(?:\s+transfer)?)\s+${SEB}${A}(?:\s+dari\s+(.+?)${END})?`,
      'i'
    ),
    map: (m, n, full) => {
      const from = m[2] ? tidyName(m[2]) : null;
      return {
        type: 'income',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: from ? `Transfer dari ${from}` : 'Dana masuk',
        occurredAt: parseDateTime(full, n.postTime),
        transferHint: from ? sourceIdFromName(from) : null,
      };
    },
  },
  {
    name: 'bca-transfer-masuk',
    re: new RegExp(String.raw`Transfer\s+${SEB}${A}\s+dari\s+(.+?)${END}`, 'i'),
    map: (m, n, full) => {
      const from = tidyName(m[2]);
      return {
        type: 'income',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: `Transfer dari ${from}`,
        occurredAt: parseDateTime(full, n.postTime),
        transferHint: sourceIdFromName(from),
      };
    },
  },
  {
    name: 'bca-transfer-keluar',
    re: new RegExp(String.raw`Transfer\s+${SEB}${A}\s+ke\s+(.+?)${END}`, 'i'),
    map: (m, n, full) => {
      const to = tidyName(m[2]);
      const hint = sourceIdFromName(to);
      return {
        type: 'expense',
        amount: parseRupiah(m[1]) ?? 0,
        merchant: `Transfer ke ${to}`,
        occurredAt: parseDateTime(full, n.postTime),
        categoryHint: hint ? undefined : 'Kirim Uang',
        transferHint: hint,
      };
    },
  },
  {
    name: 'bca-bayar',
    re: new RegExp(String.raw`(?:Pembayaran|Bayar|Pembelian)\s+(?:QRIS\s+)?${SEB}${A}\s+(?:ke|di|kepada|untuk)\s+(.+?)${END}`, 'i'),
    map: (m, n, full) => ({
      type: 'expense',
      amount: parseRupiah(m[1]) ?? 0,
      merchant: tidyName(m[2]),
      occurredAt: parseDateTime(full, n.postTime),
    }),
  },
  {
    name: 'bca-bayar-merchant-dulu',
    re: new RegExp(String.raw`(?:Pembayaran|Pembelian)\s+(?:QRIS\s+)?(?:ke\s+|di\s+)?([^\n]+?)\s+${SEB}${A}`, 'i'),
    map: (m, n, full) => ({
      type: 'expense',
      amount: parseRupiah(m[2]) ?? 0,
      merchant: tidyName(m[1]),
      occurredAt: parseDateTime(full, n.postTime),
    }),
  },
];

export const parseBca = makeParser(rules, { generic: true });
