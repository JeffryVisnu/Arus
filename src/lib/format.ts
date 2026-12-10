/** Format Rupiah & tanggal sesuai DESIGN.md §2–§3. */

export const NBSP = ' ';
export const MINUS = '−';

export type AmountKind = 'neutral' | 'income' | 'expense' | 'transfer' | 'strong';

/** 1250000 → "1.250.000" */
export function thousands(n: number): string {
  const v = Math.round(Math.abs(n)).toString();
  return v.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** 1250000 → "Rp 1.250.000" (spasi tak putus) */
export function rp(n: number): string {
  return `${n < 0 ? MINUS : ''}Rp${NBSP}${thousands(n)}`;
}

export function signFor(kind: AmountKind): string {
  if (kind === 'income') return '+';
  if (kind === 'expense') return MINUS;
  return '';
}

/** Nominal bertanda: "+Rp 11.000.000", "−Rp 56.300", "Rp 200.000" */
export function signed(n: number, kind: AmountKind): string {
  return `${signFor(kind)}Rp${NBSP}${thousands(n)}`;
}

/** Singkatan khusus sumbu chart: 12500000 → "12,5 jt", 250000 → "250 rb" */
export function short(n: number): string {
  const a = Math.abs(n);
  const fmt = (x: number) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  if (a >= 1_000_000_000) return `${fmt(a / 1_000_000_000)} M`;
  if (a >= 1_000_000) return `${fmt(a / 1_000_000)} jt`;
  if (a >= 1_000) return `${fmt(a / 1_000)} rb`;
  return `${Math.round(a)}`;
}

export const HIDDEN = '••••••';

/** Ambil digit dari input pengguna: "Rp 12.500" → 12500 */
export function parseAmount(s: string): number {
  const d = s.replace(/[^\d]/g, '');
  return d ? Math.min(parseInt(d, 10), 999_999_999_999) : 0;
}

/* ------------------------------------------------------------------ */
/* Tanggal                                                             */
/* ------------------------------------------------------------------ */

export const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const pad = (n: number) => n.toString().padStart(2, '0');

/** "19.42" */
export function time(ms: number): string {
  const d = new Date(ms);
  return `${pad(d.getHours())}.${pad(d.getMinutes())}`;
}

export function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function isSameDay(a: number, b: number) {
  return startOfDay(a) === startOfDay(b);
}

export function isToday(ms: number) {
  return isSameDay(ms, Date.now());
}

/** "Hari ini, Kamis 10 Des" · "Kemarin, Rabu 9 Des" · "Senin, 1 Des" · "Senin, 1 Des 2025" */
export function dayLabel(ms: number, now = Date.now()): string {
  const d = new Date(ms);
  const base = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  if (isSameDay(ms, now)) return `Hari ini, ${base}`;
  if (isSameDay(ms, now - 86_400_000)) return `Kemarin, ${base}`;
  const year = d.getFullYear() !== new Date(now).getFullYear() ? ` ${d.getFullYear()}` : '';
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}${year}`;
}

/** "Kamis, 10 Desember 2026" */
export function longDate(ms: number): string {
  const d = new Date(ms);
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "10 Des 2026, 19.42" */
export function dateTime(ms: number): string {
  const d = new Date(ms);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}, ${time(ms)}`;
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

/* ------------------------------------------------------------------ */
/* Periode                                                             */
/* ------------------------------------------------------------------ */

export interface Range {
  from: number;
  to: number; // eksklusif
}

export function monthRange(year: number, month: number): Range {
  return { from: new Date(year, month, 1).getTime(), to: new Date(year, month + 1, 1).getTime() };
}

export function currentMonth(now = new Date()): Range {
  return monthRange(now.getFullYear(), now.getMonth());
}

export function monthLabel(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

export function monthShortLabel(year: number, month: number): string {
  return `${MONTHS_SHORT[month]} ${year}`;
}

/** Senin sebagai awal minggu. */
export function weekRange(ref: Date): Range {
  const d = new Date(ref);
  d.setHours(0, 0, 0, 0);
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  const from = d.getTime();
  d.setDate(d.getDate() + 7);
  return { from, to: d.getTime() };
}

export function yearRange(year: number): Range {
  return { from: new Date(year, 0, 1).getTime(), to: new Date(year + 1, 0, 1).getTime() };
}

export function daysLeftInMonth(now = new Date()): number {
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  return end - now.getDate();
}

/** "1–7 Des 2026" */
export function rangeLabel(r: Range): string {
  const a = new Date(r.from);
  const b = new Date(r.to - 1);
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear())
    return `${a.getDate()}–${b.getDate()} ${MONTHS_SHORT[b.getMonth()]} ${b.getFullYear()}`;
  return `${a.getDate()} ${MONTHS_SHORT[a.getMonth()]} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]} ${b.getFullYear()}`;
}
