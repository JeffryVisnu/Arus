import { db } from './client';
import { bump } from './store';
import type {
  Account,
  AccountKind,
  AccountWithBalance,
  Budget,
  Category,
  CategoryType,
  Transaction,
  TxInput,
  TxType,
  TxView,
} from './types';

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export async function getSetting(key: string): Promise<string | null> {
  const r = await db().getFirstAsync<{ value: string | null }>('SELECT value FROM settings WHERE key = ?', key);
  return r?.value ?? null;
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await db().getAllAsync<{ key: string; value: string | null }>('SELECT key, value FROM settings');
  const out: Record<string, string> = {};
  rows.forEach((r) => {
    if (r.value != null) out[r.key] = r.value;
  });
  return out;
}

export async function setSetting(key: string, value: string | null, silent = false) {
  if (value == null) await db().runAsync('DELETE FROM settings WHERE key = ?', key);
  else
    await db().runAsync(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      key,
      value
    );
  if (!silent) bump();
}

/* ------------------------------------------------------------------ */
/* Akun                                                                */
/* ------------------------------------------------------------------ */

const BALANCE_SQL = `
  SELECT a.*,
    a.initial_balance
    + COALESCE((SELECT SUM(amount) FROM transactions WHERE account_id = a.id AND type = 'income'), 0)
    - COALESCE((SELECT SUM(amount) FROM transactions WHERE account_id = a.id AND type IN ('expense','transfer')), 0)
    + COALESCE((SELECT SUM(amount) FROM transactions WHERE to_account_id = a.id AND type = 'transfer'), 0)
    AS balance
  FROM accounts a`;

export async function listAccounts(includeArchived = false): Promise<AccountWithBalance[]> {
  return db().getAllAsync<AccountWithBalance>(
    `${BALANCE_SQL} ${includeArchived ? '' : 'WHERE a.archived = 0'} ORDER BY a.archived, a.sort, a.id`
  );
}

export async function getAccount(id: number): Promise<AccountWithBalance | null> {
  return db().getFirstAsync<AccountWithBalance>(`${BALANCE_SQL} WHERE a.id = ?`, id);
}

export async function findAccountBySource(source: string): Promise<Account | null> {
  return db().getFirstAsync<Account>(
    'SELECT * FROM accounts WHERE notif_source = ? ORDER BY archived, id LIMIT 1',
    source
  );
}

export interface AccountInput {
  name: string;
  kind: AccountKind;
  number?: string | null;
  initial_balance: number;
  notif_source?: string | null;
}

export async function createAccount(a: AccountInput, silent = false): Promise<number> {
  const max = await db().getFirstAsync<{ m: number | null }>("SELECT MAX(sort) AS m FROM accounts WHERE kind != 'cash'");
  const sort = a.kind === 'cash' ? 99 : (max?.m ?? 0) + 1;
  const r = await db().runAsync(
    'INSERT INTO accounts (name, kind, number, initial_balance, notif_source, sort, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    a.name.trim(),
    a.kind,
    a.number || null,
    Math.round(a.initial_balance),
    a.notif_source || null,
    sort,
    Date.now()
  );
  if (!silent) bump();
  return r.lastInsertRowId;
}

export async function updateAccount(id: number, a: AccountInput) {
  await db().runAsync(
    'UPDATE accounts SET name = ?, kind = ?, number = ?, initial_balance = ?, notif_source = ? WHERE id = ?',
    a.name.trim(),
    a.kind,
    a.number || null,
    Math.round(a.initial_balance),
    a.notif_source || null,
    id
  );
  bump();
}

export async function setAccountArchived(id: number, archived: boolean) {
  await db().runAsync('UPDATE accounts SET archived = ? WHERE id = ?', archived ? 1 : 0, id);
  bump();
}

export async function countAccountTx(id: number): Promise<number> {
  const r = await db().getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM transactions WHERE account_id = ? OR to_account_id = ?',
    id,
    id
  );
  return r?.n ?? 0;
}

/** Menghapus akun beserta semua transaksinya (FK ON DELETE CASCADE). */
export async function deleteAccount(id: number) {
  await db().withTransactionAsync(async () => {
    await db().runAsync('DELETE FROM transactions WHERE account_id = ? OR to_account_id = ?', id, id);
    await db().runAsync('DELETE FROM accounts WHERE id = ?', id);
  });
  bump();
}

/* ------------------------------------------------------------------ */
/* Kategori                                                            */
/* ------------------------------------------------------------------ */

export async function listCategories(type?: CategoryType): Promise<Category[]> {
  if (type)
    return db().getAllAsync<Category>(
      'SELECT * FROM categories WHERE archived = 0 AND type = ? ORDER BY sort, id',
      type
    );
  return db().getAllAsync<Category>('SELECT * FROM categories WHERE archived = 0 ORDER BY type, sort, id');
}

export async function getCategory(id: number): Promise<Category | null> {
  return db().getFirstAsync<Category>('SELECT * FROM categories WHERE id = ?', id);
}

export async function findCategoryByName(type: CategoryType, name: string): Promise<Category | null> {
  return db().getFirstAsync<Category>(
    'SELECT * FROM categories WHERE archived = 0 AND type = ? AND LOWER(name) = LOWER(?) LIMIT 1',
    type,
    name
  );
}

export interface CategoryInput {
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
}

export async function createCategory(c: CategoryInput): Promise<number> {
  // Kategori baru ditaruh sebelum "Lainnya".
  const max = await db().getFirstAsync<{ m: number | null }>(
    "SELECT MAX(sort) AS m FROM categories WHERE type = ? AND name != 'Lainnya'",
    c.type
  );
  const sort = (max?.m ?? 0) + 1;
  await db().runAsync(
    "UPDATE categories SET sort = sort + 1 WHERE type = ? AND name = 'Lainnya' AND sort <= ?",
    c.type,
    sort
  );
  const r = await db().runAsync(
    'INSERT INTO categories (name, type, icon, color, sort) VALUES (?, ?, ?, ?, ?)',
    c.name.trim(),
    c.type,
    c.icon,
    c.color,
    sort
  );
  bump();
  return r.lastInsertRowId;
}

export async function updateCategory(id: number, c: Omit<CategoryInput, 'type'>) {
  await db().runAsync(
    'UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?',
    c.name.trim(),
    c.icon,
    c.color,
    id
  );
  bump();
}

export async function countCategoryTx(id: number): Promise<number> {
  const r = await db().getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM transactions WHERE category_id = ?', id);
  return r?.n ?? 0;
}

/** Hapus kategori; transaksinya dipindah ke "Lainnya" dengan jenis yang sama. */
export async function deleteCategory(id: number) {
  const cat = await getCategory(id);
  if (!cat) return;
  await db().withTransactionAsync(async () => {
    const other = await db().getFirstAsync<{ id: number }>(
      "SELECT id FROM categories WHERE type = ? AND name = 'Lainnya' AND id != ? AND archived = 0 LIMIT 1",
      cat.type,
      id
    );
    await db().runAsync('UPDATE transactions SET category_id = ? WHERE category_id = ?', other?.id ?? null, id);
    await db().runAsync('DELETE FROM categories WHERE id = ?', id);
  });
  bump();
}

/* ------------------------------------------------------------------ */
/* Transaksi                                                           */
/* ------------------------------------------------------------------ */

const TX_VIEW_SQL = `
  SELECT t.*,
    a.name AS account_name, a.kind AS account_kind,
    ta.name AS to_account_name,
    c.name AS category_name, c.icon AS category_icon, c.color AS category_color
  FROM transactions t
  LEFT JOIN accounts a ON a.id = t.account_id
  LEFT JOIN accounts ta ON ta.id = t.to_account_id
  LEFT JOIN categories c ON c.id = t.category_id`;

export interface TxFilter {
  from?: number;
  to?: number;
  accountIds?: number[];
  categoryIds?: number[];
  types?: TxType[];
  needsCheck?: boolean;
  search?: string;
  limit?: number;
}

function buildWhere(f: TxFilter): { where: string; params: (string | number)[] } {
  const w: string[] = [];
  const p: (string | number)[] = [];
  if (f.from != null) {
    w.push('t.occurred_at >= ?');
    p.push(f.from);
  }
  if (f.to != null) {
    w.push('t.occurred_at < ?');
    p.push(f.to);
  }
  if (f.accountIds?.length) {
    const qs = f.accountIds.map(() => '?').join(',');
    w.push(`(t.account_id IN (${qs}) OR t.to_account_id IN (${qs}))`);
    p.push(...f.accountIds, ...f.accountIds);
  }
  if (f.categoryIds?.length) {
    w.push(`t.category_id IN (${f.categoryIds.map(() => '?').join(',')})`);
    p.push(...f.categoryIds);
  }
  if (f.types?.length) {
    w.push(`t.type IN (${f.types.map(() => '?').join(',')})`);
    p.push(...f.types);
  }
  if (f.needsCheck) w.push("t.status = 'needs_check'");
  const s = f.search?.trim();
  if (s) {
    const digits = s.replace(/[^\d]/g, '');
    const like = `%${s.toLowerCase()}%`;
    const parts = ['LOWER(COALESCE(t.merchant,\'\')) LIKE ?', 'LOWER(COALESCE(t.note,\'\')) LIKE ?', 'LOWER(COALESCE(c.name,\'\')) LIKE ?'];
    p.push(like, like, like);
    if (digits.length >= 2 && /^[\d.\s,rRpP]+$/.test(s)) {
      parts.push('CAST(t.amount AS TEXT) LIKE ?');
      p.push(`%${digits}%`);
    }
    w.push(`(${parts.join(' OR ')})`);
  }
  return { where: w.length ? `WHERE ${w.join(' AND ')}` : '', params: p };
}

export async function listTx(f: TxFilter = {}): Promise<TxView[]> {
  const { where, params } = buildWhere(f);
  const limit = f.limit ? `LIMIT ${Math.floor(f.limit)}` : '';
  return db().getAllAsync<TxView>(`${TX_VIEW_SQL} ${where} ORDER BY t.occurred_at DESC, t.id DESC ${limit}`, ...params);
}

export async function getTx(id: number): Promise<TxView | null> {
  return db().getFirstAsync<TxView>(`${TX_VIEW_SQL} WHERE t.id = ?`, id);
}

function normalize(t: TxInput): TxInput {
  const isTransfer = t.type === 'transfer';
  return {
    ...t,
    amount: Math.max(0, Math.round(t.amount)),
    to_account_id: isTransfer ? t.to_account_id : null,
    category_id: isTransfer ? null : t.category_id,
    merchant: t.merchant?.trim() || null,
    note: t.note?.trim() || null,
  };
}

export async function createTx(input: TxInput, silent = false): Promise<number> {
  const t = normalize(input);
  const now = Date.now();
  const r = await db().runAsync(
    `INSERT INTO transactions (type, amount, account_id, to_account_id, category_id, occurred_at, merchant, note,
      receipt_uri, source, status, raw_text, raw_source, native_notif_id, dup_group, transfer_hint, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    t.type,
    t.amount,
    t.account_id,
    t.to_account_id ?? null,
    t.category_id ?? null,
    t.occurred_at,
    t.merchant ?? null,
    t.note ?? null,
    t.receipt_uri ?? null,
    t.source,
    t.status,
    t.raw_text ?? null,
    t.raw_source ?? null,
    t.native_notif_id ?? null,
    t.dup_group ?? null,
    t.transfer_hint ?? null,
    now,
    now
  );
  if (!silent) bump();
  return r.lastInsertRowId;
}

/** Simpan perubahan. Menyimpan dari form edit otomatis mengonfirmasi transaksi. */
export async function updateTx(id: number, input: TxInput) {
  const t = normalize(input);
  await db().runAsync(
    `UPDATE transactions SET type = ?, amount = ?, account_id = ?, to_account_id = ?, category_id = ?, occurred_at = ?,
      merchant = ?, note = ?, receipt_uri = ?, status = ?, dup_group = CASE WHEN ? = 'transfer' THEN NULL ELSE dup_group END,
      transfer_hint = CASE WHEN ? = 'transfer' THEN NULL ELSE transfer_hint END, updated_at = ?
     WHERE id = ?`,
    t.type,
    t.amount,
    t.account_id,
    t.to_account_id ?? null,
    t.category_id ?? null,
    t.occurred_at,
    t.merchant ?? null,
    t.note ?? null,
    t.receipt_uri ?? null,
    t.status,
    t.type,
    t.type,
    Date.now(),
    id
  );
  await cleanupDupGroups();
  bump();
}

export async function deleteTx(id: number) {
  await db().runAsync('DELETE FROM transactions WHERE id = ?', id);
  await cleanupDupGroups();
  bump();
}

export async function confirmTx(ids: number[]) {
  if (!ids.length) return;
  await db().runAsync(
    `UPDATE transactions SET status = 'confirmed', updated_at = ? WHERE id IN (${ids.map(() => '?').join(',')})`,
    Date.now(),
    ...ids
  );
  bump();
}

/** Grup duplikat dengan anggota tinggal satu tidak lagi bermakna. */
async function cleanupDupGroups() {
  await db().runAsync(`
    UPDATE transactions SET dup_group = NULL
    WHERE dup_group IS NOT NULL AND dup_group IN (
      SELECT dup_group FROM transactions WHERE dup_group IS NOT NULL GROUP BY dup_group HAVING COUNT(*) < 2
    )`);
}

/**
 * Gabungkan pasangan duplikat (mis. debit BCA + top-up GoPay) menjadi satu transfer.
 * `fromId` = sisi keluar, `toId` = sisi masuk. Sisi masuk dihapus.
 */
export async function mergeAsTransfer(fromId: number, toId: number) {
  const a = await db().getFirstAsync<Transaction>('SELECT * FROM transactions WHERE id = ?', fromId);
  const b = await db().getFirstAsync<Transaction>('SELECT * FROM transactions WHERE id = ?', toId);
  if (!a || !b) return;
  await db().withTransactionAsync(async () => {
    await db().runAsync(
      `UPDATE transactions SET type = 'transfer', to_account_id = ?, category_id = NULL, status = 'confirmed',
        dup_group = NULL, transfer_hint = NULL, merchant = COALESCE(?, merchant),
        note = TRIM(COALESCE(note, '') || CASE WHEN ? IS NOT NULL THEN char(10) || ? ELSE '' END), updated_at = ?
       WHERE id = ?`,
      b.account_id,
      a.merchant ?? b.merchant,
      b.raw_text,
      b.raw_text,
      Date.now(),
      fromId
    );
    await db().runAsync('DELETE FROM transactions WHERE id = ?', toId);
  });
  await cleanupDupGroups();
  bump();
}

/** Ubah satu transaksi otomatis jadi transfer berdasarkan petunjuk akun lawan. */
export async function convertToTransfer(id: number, otherAccountId: number) {
  const t = await db().getFirstAsync<Transaction>('SELECT * FROM transactions WHERE id = ?', id);
  if (!t) return;
  // Pengeluaran: akun ini → akun lain. Pemasukan: akun lain → akun ini.
  const from = t.type === 'income' ? otherAccountId : t.account_id;
  const to = t.type === 'income' ? t.account_id : otherAccountId;
  await db().runAsync(
    `UPDATE transactions SET type = 'transfer', account_id = ?, to_account_id = ?, category_id = NULL,
      status = 'confirmed', transfer_hint = NULL, dup_group = NULL, updated_at = ? WHERE id = ?`,
    from,
    to,
    Date.now(),
    id
  );
  await cleanupDupGroups();
  bump();
}

export async function countNeedsCheck(): Promise<number> {
  const r = await db().getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM transactions WHERE status = 'needs_check'");
  return r?.n ?? 0;
}

export async function countTx(from?: number, to?: number): Promise<number> {
  const { where, params } = buildWhere({ from, to });
  const r = await db().getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM transactions t ${where}`, ...params);
  return r?.n ?? 0;
}

/** Kategori terakhir yang dipakai untuk merchant yang sama (untuk tebakan otomatis). */
export async function lastCategoryForMerchant(merchant: string, type: TxType): Promise<number | null> {
  const r = await db().getFirstAsync<{ category_id: number | null }>(
    `SELECT category_id FROM transactions
     WHERE LOWER(merchant) = LOWER(?) AND type = ? AND status = 'confirmed' AND category_id IS NOT NULL
     ORDER BY updated_at DESC LIMIT 1`,
    merchant,
    type
  );
  return r?.category_id ?? null;
}

/** Cari pasangan duplikat: arah berlawanan, nominal sama, akun berbeda, dalam ±window. */
export async function findDuplicateCandidate(t: {
  id?: number;
  type: TxType;
  amount: number;
  account_id: number;
  occurred_at: number;
}, windowMs = 60 * 60 * 1000): Promise<Transaction | null> {
  if (t.type === 'transfer') return null;
  const opposite = t.type === 'expense' ? 'income' : 'expense';
  return db().getFirstAsync<Transaction>(
    `SELECT * FROM transactions
     WHERE type = ? AND amount = ? AND account_id != ? AND ABS(occurred_at - ?) <= ?
       AND id != ? AND dup_group IS NULL
     ORDER BY ABS(occurred_at - ?) LIMIT 1`,
    opposite,
    t.amount,
    t.account_id,
    t.occurred_at,
    windowMs,
    t.id ?? -1,
    t.occurred_at
  );
}

export async function setDupGroup(ids: number[], group: string | null) {
  await db().runAsync(
    `UPDATE transactions SET dup_group = ? WHERE id IN (${ids.map(() => '?').join(',')})`,
    group,
    ...ids
  );
}

export async function clearDupGroup(group: string) {
  await db().runAsync('UPDATE transactions SET dup_group = NULL WHERE dup_group = ?', group);
  bump();
}

export async function clearTransferHint(id: number) {
  await db().runAsync('UPDATE transactions SET transfer_hint = NULL WHERE id = ?', id);
  bump();
}

/* ------------------------------------------------------------------ */
/* Agregat untuk Beranda & Laporan                                     */
/* ------------------------------------------------------------------ */

export async function totals(from: number, to: number): Promise<{ income: number; expense: number }> {
  const r = await db().getFirstAsync<{ income: number | null; expense: number | null }>(
    `SELECT
       SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
       SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
     FROM transactions WHERE occurred_at >= ? AND occurred_at < ?`,
    from,
    to
  );
  return { income: r?.income ?? 0, expense: r?.expense ?? 0 };
}

export interface CategorySum {
  category_id: number | null;
  name: string;
  icon: string;
  color: string;
  total: number;
}

export async function sumByCategory(from: number, to: number, type: CategoryType = 'expense'): Promise<CategorySum[]> {
  return db().getAllAsync<CategorySum>(
    `SELECT t.category_id, COALESCE(c.name, 'Tanpa kategori') AS name, COALESCE(c.icon, 'tag') AS icon,
       COALESCE(c.color, 'chart-6') AS color, SUM(t.amount) AS total
     FROM transactions t LEFT JOIN categories c ON c.id = t.category_id
     WHERE t.type = ? AND t.occurred_at >= ? AND t.occurred_at < ?
     GROUP BY t.category_id ORDER BY total DESC`,
    type,
    from,
    to
  );
}

/* ------------------------------------------------------------------ */
/* Anggaran                                                            */
/* ------------------------------------------------------------------ */

export interface BudgetView extends Budget {
  name: string;
  icon: string;
  spent: number;
}

export async function listBudgets(from: number, to: number): Promise<BudgetView[]> {
  return db().getAllAsync<BudgetView>(
    `SELECT b.*, c.name, c.icon,
       COALESCE((SELECT SUM(amount) FROM transactions t
                 WHERE t.category_id = b.category_id AND t.type = 'expense'
                   AND t.occurred_at >= ? AND t.occurred_at < ?), 0) AS spent
     FROM budgets b JOIN categories c ON c.id = b.category_id
     WHERE c.archived = 0`,
    from,
    to
  );
}

export async function upsertBudget(categoryId: number, amount: number) {
  await db().runAsync(
    'INSERT INTO budgets (category_id, amount) VALUES (?, ?) ON CONFLICT(category_id) DO UPDATE SET amount = excluded.amount',
    categoryId,
    Math.round(amount)
  );
  bump();
}

export async function deleteBudget(id: number) {
  await db().runAsync('DELETE FROM budgets WHERE id = ?', id);
  bump();
}

/* ------------------------------------------------------------------ */
/* Backup / pulihkan                                                   */
/* ------------------------------------------------------------------ */

export async function dumpAll() {
  const [accounts, categories, transactions, budgets, settings] = await Promise.all([
    db().getAllAsync('SELECT * FROM accounts'),
    db().getAllAsync('SELECT * FROM categories'),
    db().getAllAsync('SELECT * FROM transactions'),
    db().getAllAsync('SELECT * FROM budgets'),
    db().getAllAsync("SELECT * FROM settings WHERE key NOT LIKE 'pin%'"),
  ]);
  return { app: 'arus', version: 1, exported_at: Date.now(), accounts, categories, transactions, budgets, settings };
}

type Row = Record<string, unknown>;

export async function restoreAll(data: {
  accounts: Row[];
  categories: Row[];
  transactions: Row[];
  budgets: Row[];
  settings?: Row[];
}) {
  const insert = async (table: string, rows: Row[]) => {
    for (const r of rows) {
      const keys = Object.keys(r).filter((k) => /^[a-z_]+$/.test(k));
      if (!keys.length) continue;
      await db().runAsync(
        `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`,
        ...keys.map((k) => r[k] as string | number | null)
      );
    }
  };
  await db().withTransactionAsync(async () => {
    await db().execAsync('DELETE FROM transactions; DELETE FROM budgets; DELETE FROM categories; DELETE FROM accounts;');
    await insert('accounts', data.accounts);
    await insert('categories', data.categories);
    await insert('transactions', data.transactions);
    await insert('budgets', data.budgets);
    for (const s of data.settings ?? []) {
      if (typeof s.key === 'string' && !s.key.startsWith('pin'))
        await db().runAsync(
          'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
          s.key,
          (s.value as string | null) ?? null
        );
    }
  });
  bump();
}
