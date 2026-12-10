export interface NotifInput {
  pkg: string;
  title: string | null;
  content: string;
  postTime: number;
}

export interface ParsedTx {
  type: 'expense' | 'income';
  amount: number;
  /** Nama merchant / pengirim / penerima, sudah dirapikan. */
  merchant: string | null;
  /** Waktu dari isi notifikasi; null = pakai waktu notifikasi. */
  occurredAt: number | null;
  /** Nama kategori yang disarankan parser (opsional), mis. "Kirim Uang". */
  categoryHint?: string;
  /**
   * Id sumber lawan bila ini tampak transfer antar akun sendiri,
   * mis. top-up GoPay dari BCA → 'bca'.
   */
  transferHint?: string | null;
  /** Nama aturan yang cocok, untuk layar debug. */
  rule: string;
}

/**
 * Satu aturan: regex diuji terhadap "judul + isi". `map` mengubah hasil match
 * menjadi transaksi, atau null bila ternyata tidak cocok.
 */
export interface Rule {
  name: string;
  re: RegExp;
  map: (m: RegExpExecArray, n: NotifInput, full: string) => Omit<ParsedTx, 'rule'> | null;
}

export type Parser = (n: NotifInput) => ParsedTx | null;
