import type { NotifInput, ParsedTx, Parser, Rule } from './types';
import { firstAmount, isHardNoise, isSoftNoise, tidyName } from './util';

/** Pemutus nama merchant: berhenti sebelum kata-kata ini atau titik/koma/akhir baris. */
export const END = String.raw`(?=\s+(?:(?:berhasil|sukses|tgl|tanggal|sebesar|via|dengan|ref|saldo)\b|(?:pada|pd)\s+\d)|\s*[.,;](?:\s|$)|\s*\n|$)`;

export function fullText(n: NotifInput): string {
  return [n.title, n.content].filter((s) => s && s.trim()).join('\n');
}

/**
 * Bangun parser dari daftar aturan. Aturan dicoba berurutan; yang pertama
 * menghasilkan nominal > 0 menang. `generic` menambahkan tebakan umum di akhir.
 */
export function makeParser(rules: Rule[], opts: { generic?: boolean } = {}): Parser {
  return (n) => {
    const full = fullText(n);
    if (!full || isHardNoise(full)) return null;
    for (const rule of rules) {
      rule.re.lastIndex = 0;
      const m = rule.re.exec(full);
      if (!m) continue;
      const r = rule.map(m, n, full);
      if (r && r.amount > 0) return { ...r, rule: rule.name };
    }
    if (opts.generic) return genericParse(n, full);
    return null;
  };
}

const EXPENSE_WORDS = /\b(debit|pengeluaran|pembayaran|bayar|membayar|pembelian|beli|transfer ke|kirim|tarik tunai|penarikan|keluar|qris|dibayar)\b/i;
const INCOME_WORDS = /\b(kredit|pemasukan|masuk|menerima|diterima|terima|transfer dari|top ?-?up|refund|pengembalian|dikembalikan)\b/i;

/** Tebakan umum untuk format yang belum punya aturan khusus. */
export function genericParse(n: NotifInput, full = fullText(n)): ParsedTx | null {
  if (isSoftNoise(full)) return null;
  const amount = firstAmount(full);
  if (!amount) return null;
  const exp = EXPENSE_WORDS.test(full);
  const inc = INCOME_WORDS.test(full);
  if (exp === inc) return null; // ambigu atau tidak ada kata kunci
  const who = new RegExp(String.raw`\b(?:ke|di|kepada|dari)\s+([A-Za-z0-9][\w .&'*/-]{1,40}?)${END}`, 'i').exec(full);
  return {
    type: exp ? 'expense' : 'income',
    amount,
    merchant: who ? tidyName(who[1]) : null,
    occurredAt: null,
    rule: 'umum',
  };
}
