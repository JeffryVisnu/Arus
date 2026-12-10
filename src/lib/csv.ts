import type { TxView } from '@/db/types';

const TYPE_ID = { expense: 'Pengeluaran', income: 'Pemasukan', transfer: 'Transfer' } as const;

function cell(v: string | number | null | undefined): string {
  if (v == null) return '';
  if (typeof v === 'number') return String(v);
  const s = v;
  // Cegah formula injection saat dibuka di Excel.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

const pad = (n: number) => n.toString().padStart(2, '0');

/**
 * CSV dengan pemisah titik koma dan BOM UTF-8, agar langsung rapi di Excel
 * berbahasa Indonesia. Nominal: angka bulat tanpa pemisah ribuan; pengeluaran negatif.
 */
export function toCsv(rows: TxView[]): string {
  const header = ['Tanggal', 'Jam', 'Jenis', 'Nominal', 'Akun', 'Akun tujuan', 'Kategori', 'Merchant', 'Catatan', 'Sumber', 'Status'];
  const lines = rows.map((t) => {
    const d = new Date(t.occurred_at);
    const amount = t.type === 'expense' ? -t.amount : t.amount;
    return [
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      TYPE_ID[t.type],
      amount,
      t.account_name,
      t.to_account_name,
      t.category_name,
      t.merchant,
      t.note,
      t.source === 'auto' ? 'Otomatis' : 'Manual',
      t.status === 'needs_check' ? 'Perlu dicek' : 'Terkonfirmasi',
    ]
      .map(cell)
      .join(';');
  });
  return '﻿' + [header.join(';'), ...lines].join('\r\n');
}
