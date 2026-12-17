/** Utilitas bersama parser notifikasi. */

/**
 * Ambil nominal dari teks Rupiah dalam berbagai format:
 * "Rp56.300,00" · "Rp 1.250.000" · "IDR 56,300.00" · "Rp. 25.000" · "56300"
 */
export function parseRupiah(s: string): number | null {
  const cleaned = s.replace(/(?:Rp\.?|IDR)\s*/gi, '').replace(/\s/g, '');
  if (!cleaned || !/\d/.test(cleaned)) return null;
  let digits: string;
  if (/^\d{1,3}(\.\d{3})*,\d{1,2}$/.test(cleaned)) digits = cleaned.replace(/\./g, '').replace(/,\d{1,2}$/, '');
  else if (/^\d{1,3}(,\d{3})*\.\d{1,2}$/.test(cleaned)) digits = cleaned.replace(/,/g, '').replace(/\.\d{1,2}$/, '');
  else if (/^\d+,\d{1,2}$/.test(cleaned)) digits = cleaned.replace(/,\d{1,2}$/, '');
  else if (/^\d+\.\d{1,2}$/.test(cleaned)) digits = cleaned.replace(/\.\d{1,2}$/, '');
  else digits = cleaned.replace(/[^\d]/g, '');
  if (!digits) return null;
  const n = parseInt(digits, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Pola nominal: "Rp56.300,00", "Rp 200.000", "IDR 56,300.00" */
export const AMOUNT = String.raw`(?:Rp\.?|IDR)\s?([\d.,]*\d)`;

/** Kata penghubung opsional sebelum nominal: "sebesar Rp…", "sebanyak Rp…", "senilai Rp…". */
export const SEB = String.raw`(?:(?:sebesar|sebanyak|senilai)\s+)?`;

/** Nominal pertama dalam teks. */
export function firstAmount(text: string): number | null {
  const m = new RegExp(AMOUNT, 'i').exec(text);
  return m ? parseRupiah(m[1]) : null;
}

/**
 * Tanggal dari notifikasi: "10/12 12:10", "10/12/2026 12:10:05", "10-12-2026 12.10".
 * Mengembalikan ms atau null. Tahun diambil dari `ref` bila tidak ada.
 */
export function parseDateTime(text: string, ref: number): number | null {
  const m = /(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?(?:,?\s+(?:pukul\s+|jam\s+)?(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?)?/i.exec(text);
  if (!m) return null;
  const r = new Date(ref);
  const day = parseInt(m[1], 10);
  const month = parseInt(m[2], 10) - 1;
  let year = m[3] ? parseInt(m[3], 10) : r.getFullYear();
  if (year < 100) year += 2000;
  if (day < 1 || day > 31 || month < 0 || month > 11) return null;
  const h = m[4] ? parseInt(m[4], 10) : r.getHours();
  const min = m[5] ? parseInt(m[5], 10) : r.getMinutes();
  const d = new Date(year, month, day, h, min, m[6] ? parseInt(m[6], 10) : 0);
  // Tanpa tahun: bila jatuh di masa depan (mis. notif 31/12 dibaca 1/1), mundurkan setahun.
  if (!m[3] && d.getTime() - ref > 2 * 86_400_000) d.setFullYear(year - 1);
  // Abaikan tanggal yang jauh dari waktu notifikasi (salah tangkap).
  if (Math.abs(d.getTime() - ref) > 40 * 86_400_000) return null;
  return d.getTime();
}

/** "INDOMARET PT SUKABIRUS BDG" → "Indomaret Pt Sukabirus Bdg" (hanya bila semua kapital). */
export function tidyName(s: string): string {
  const t = s.replace(/\s+/g, ' ').replace(/[.,;:]+$/, '').trim();
  if (t !== t.toUpperCase() || !/[A-Z]/.test(t)) return t;
  return t
    .toLowerCase()
    .split(' ')
    .map((w) => (w.length <= 2 && /^(pt|cv|tb|ud)$/.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/** Notifikasi yang jelas bukan transaksi (OTP, keamanan). Dicek sebelum semua aturan. */
export function isHardNoise(text: string): boolean {
  return /\b(OTP|kode verifikasi|kode rahasia|jangan (berikan|bagikan|beritahukan)|berhasil login|masuk ke akun)\b/i.test(text);
}

/** Kemungkinan promo; hanya dipakai untuk menolak tebakan aturan umum. */
export function isSoftNoise(text: string): boolean {
  return /\b(promo|diskon|voucher|cashback (hingga|s\.?d)|dapatkan|nikmati|yuk|hemat)\b/i.test(text);
}

/** Kenali nama dompet/bank di teks lawan transaksi → id sumber. */
export function sourceIdFromName(name: string): string | null {
  const n = name.toLowerCase();
  if (/\bgo-?pay\b|\bgojek\b/.test(n)) return 'gopay';
  if (/\bbca\b/.test(n)) return 'bca';
  if (/\bovo\b/.test(n)) return 'ovo';
  if (/\bdana\b/.test(n)) return 'dana';
  if (/\bmandiri\b|\blivin\b/.test(n)) return 'mandiri';
  if (/\bbri\b|\bbrimo\b/.test(n)) return 'bri';
  if (/\bshopee ?pay\b/.test(n)) return 'shopeepay';
  return null;
}
