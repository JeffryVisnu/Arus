/**
 * Uji cepat parser notifikasi tanpa HP: `npm run test:parsers`.
 * Tambahkan contoh notifikasi asli ke CASES saat memperbaiki regex.
 */
import { parseBca } from '../src/notif/parsers/bca';
import { parseDana } from '../src/notif/parsers/dana';
import { parseGopay } from '../src/notif/parsers/gopay';
import type { ParsedTx, Parser } from '../src/notif/parsers/types';

type Expect = Partial<Pick<ParsedTx, 'type' | 'amount' | 'merchant' | 'transferHint' | 'categoryHint'>> | null;

const REF = new Date(2026, 11, 10, 20, 0).getTime();

const CASES: [string, Parser, string | null, string, Expect][] = [
  // [label, parser, title, content, expected]
  ['BCA debit', parseBca, null, 'Transaksi Debit Rp56.300,00 di INDOMARET PT SUKABIRUS BDG pada 10/12 12:10.', { type: 'expense', amount: 56300, merchant: 'Indomaret PT Sukabirus Bdg' }],
  ['BCA transfer ke GoPay', parseBca, null, 'Transfer Rp200.000,00 ke GOPAY 0812xxxx berhasil.', { type: 'expense', amount: 200000, transferHint: 'gopay' }],
  ['BCA transfer ke orang', parseBca, null, 'Transfer Rp150.000,00 ke RINA APRILIA berhasil.', { type: 'expense', amount: 150000, merchant: 'Transfer ke Rina Aprilia', categoryHint: 'Kirim Uang' }],
  ['BCA kredit', parseBca, 'BCA mobile', 'Transaksi Kredit Rp11.000.000,00 dari PT MAJU JAYA pada 01/12 09:00.', { type: 'income', amount: 11000000, merchant: 'Transfer dari PT Maju Jaya' }],
  ['BCA QRIS', parseBca, null, 'Pembayaran QRIS Rp25.000 ke WARUNG BU SRI berhasil.', { type: 'expense', amount: 25000, merchant: 'Warung Bu Sri' }],
  ['BCA tarik tunai', parseBca, null, 'Tarik Tunai Rp500.000,00 pada 09/12 18:00', { type: 'expense', amount: 500000, transferHint: 'cash' }],
  ['BCA format IDR', parseBca, null, 'Transaksi Debit IDR 56,300.00 di INDOMARET pada 10/12 12:10', { type: 'expense', amount: 56300 }],
  ['BCA Financial Diary pengeluaran', parseBca, 'BCA mobile', 'Financial Diary: Pengeluaran sebesar IDR 24,500.00 di kategori Perlengkapan Rumah Tangga.', { type: 'expense', amount: 24500, merchant: 'BCA · Perlengkapan Rumah Tangga', categoryHint: 'Belanja' }],
  ['BCA Financial Diary pemasukan', parseBca, 'BCA mobile', 'Financial Diary: Pemasukan sebesar IDR 1,250,000.00 di kategori Gaji.', { type: 'income', amount: 1250000, categoryHint: 'Gaji' }],
  ['BCA Financial Diary tanpa kategori', parseBca, 'BCA mobile', 'Financial Diary: Pengeluaran sebesar IDR 10,000.00', { type: 'expense', amount: 10000 }],
  ['BCA OTP diabaikan', parseBca, null, 'Kode OTP Anda 123456 untuk transaksi Rp500.000. Jangan berikan kode ini kepada siapa pun.', null],
  ['GoPay top-up', parseGopay, null, 'Top up GoPay Rp200.000 dari BCA berhasil. Saldo kamu sekarang Rp363.500.', { type: 'income', amount: 200000, transferHint: 'bca' }],
  ['GoPay GoFood', parseGopay, null, 'Pembayaran GoFood Rp38.000 berhasil. Pesananmu sedang disiapkan.', { type: 'expense', amount: 38000, merchant: 'GoFood' }],
  ['GoPay bayar ke', parseGopay, 'Pembayaran berhasil', 'Kamu bayar Rp24.000 ke Kopi Kenangan.', { type: 'expense', amount: 24000, merchant: 'Kopi Kenangan' }],
  ['GoPay terima', parseGopay, null, 'Kamu terima Rp50.000 dari Budi.', { type: 'income', amount: 50000, merchant: 'Terima dari Budi' }],
  ['GoPay kirim', parseGopay, null, 'Transfer Rp100.000 ke Rina berhasil.', { type: 'expense', amount: 100000, categoryHint: 'Kirim Uang' }],
  ['GoPay refund', parseGopay, null, 'Refund Rp15.000 sudah masuk ke GoPay kamu.', { type: 'income', amount: 15000, categoryHint: 'Refund' }],
  // Format asli dari HP (Desember 2026)
  ['GoPay asli: dikirim ke DANA', parseGopay, 'Transfer berhasil', 'Rp10.000 udah dikirim ke DANA DNID I TJAXXXX VISXX.', { type: 'expense', amount: 10000, transferHint: 'dana' }],
  ['GoPay asli: menerima GoPay sebanyak', parseGopay, 'GoPay', 'Anda telah menerima GoPay sebanyak Rp10.000.', { type: 'income', amount: 10000 }],
  ['GoPay promo transfer diabaikan', parseGopay, '🎁 Gosok kartu hadiah s.d. 100rb', 'Jeffry, makasih udah transfer! Sekarang waktunya buka hadiahmu 🎁 dan gosok kartu hadiahmu sekarang!', null],
  ['DANA asli: top up dari GoPay', parseDana, 'DANA', 'Berhasil top up saldo Rp10.000 dari GoPay. Lihat detailnya di sini!', { type: 'income', amount: 10000, merchant: 'Top-up DANA dari GoPay', transferHint: 'gopay' }],
  ['DANA kirim', parseDana, null, 'Kirim uang Rp25.000 ke BUDI berhasil.', { type: 'expense', amount: 25000, categoryHint: 'Kirim Uang' }],
  ['GoPay promo diabaikan', parseGopay, 'Promo spesial', 'Yuk pakai GoFood, diskon s.d. Rp20.000 hari ini.', null],
];

let fail = 0;
for (const [label, parser, title, content, exp] of CASES) {
  const got = parser({ pkg: 'test', title, content, postTime: REF });
  let ok: boolean;
  if (exp === null) ok = got === null;
  else ok = !!got && Object.entries(exp).every(([k, v]) => (got as unknown as Record<string, unknown>)[k] === v);
  if (!ok) fail++;
  console.log(`${ok ? 'OK  ' : 'GAGAL'} ${label}`);
  if (!ok) console.log('      dapat:', got, '\n      harap:', exp);
}
console.log(`\n${CASES.length - fail}/${CASES.length} lolos`);
process.exit(fail ? 1 : 0);
