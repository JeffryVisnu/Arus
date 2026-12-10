import { findCategoryByName, lastCategoryForMerchant } from '@/db/repo';

/** Kata kunci merchant → nama kategori bawaan. Urutan penting: yang lebih spesifik dulu. */
const EXPENSE_KEYWORDS: [RegExp, string][] = [
  [/\b(kopi|coffee|starbucks|janji jiwa|kenangan|fore|chatime|mixue|tomoro|point coffee|boba|jajan)\b/i, 'Kopi & Jajan'],
  [/\b(go-?food|grab ?food|shopee ?food|resto|restoran|warung|warteg|bakso|nasi|ayam|mie|mcd|mcdonald|kfc|pizza|solaria|hokben|richeese|burger|sate|soto|martabak|seblak|makan)\b/i, 'Makan & Minum'],
  [/\b(go-?ride|go-?car|grab|gocar|maxim|bluebird|pertamina|spbu|shell|bp|vivo|parkir|tol|e-?toll|krl|mrt|lrt|kai|transjakarta|commuter|bensin)\b/i, 'Transportasi'],
  [/\b(pln|listrik|pdam|telkom|indihome|bpjs|pulsa|paket data|token|go-?pulsa|go-?tagihan|telkomsel|xl|indosat|smartfren|tri|by\.u|biznet|first media|cicilan|asuransi)\b/i, 'Tagihan'],
  [/\b(netflix|spotify|youtube|xxi|cgv|cinepolis|steam|disney|vidio|playstation|google play|app store|game)\b/i, 'Hiburan'],
  [/\b(apotek|apotik|kimia farma|k-24|guardian|halodoc|klinik|rumah sakit|rs |dokter|alodokter)\b/i, 'Kesehatan'],
  [/\b(kursus|udemy|coursera|sekolah|kampus|ukt|spp|gramedia|buku|universitas|telkom university)\b/i, 'Pendidikan'],
  [/\b(indomaret|alfamart|alfamidi|tokopedia|shopee|lazada|blibli|superindo|hypermart|transmart|giant|lotte|go-?mart|tiktok shop|ace|ikea|uniqlo|matahari)\b/i, 'Belanja'],
  [/\b(transfer ke|kirim ke)\b/i, 'Kirim Uang'],
];

const INCOME_KEYWORDS: [RegExp, string][] = [
  [/\b(gaji|payroll|salary|thr)\b/i, 'Gaji'],
  [/\b(refund|pengembalian|dikembalikan|cashback)\b/i, 'Refund'],
  [/\b(bunga|dividen|reksa ?dana|saham|investasi|kupon)\b/i, 'Investasi'],
  [/\b(fee|honor|invoice|project|proyek)\b/i, 'Freelance'],
];

/** Tebak kategori: pakai kebiasaan pengguna dulu, lalu petunjuk parser, lalu kata kunci, lalu "Lainnya". */
export async function guessCategory(type: 'expense' | 'income', merchant: string | null, hint?: string, rawText?: string): Promise<number | null> {
  if (merchant) {
    const learned = await lastCategoryForMerchant(merchant, type);
    if (learned) return learned;
  }
  const tryName = async (name: string) => (await findCategoryByName(type, name))?.id ?? null;
  if (hint) {
    const id = await tryName(hint);
    if (id) return id;
  }
  const text = `${merchant ?? ''} ${rawText ?? ''}`;
  for (const [re, name] of type === 'expense' ? EXPENSE_KEYWORDS : INCOME_KEYWORDS) {
    if (re.test(text)) {
      const id = await tryName(name);
      if (id) return id;
    }
  }
  return tryName('Lainnya');
}
