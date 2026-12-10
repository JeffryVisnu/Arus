import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;
let _opening: Promise<SQLite.SQLiteDatabase> | null = null;

export function db(): SQLite.SQLiteDatabase {
  if (!_db) throw new Error('Database belum dibuka. Panggil openDb() dulu.');
  return _db;
}

export function openDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return Promise.resolve(_db);
  if (!_opening) {
    _opening = (async () => {
      const d = await SQLite.openDatabaseAsync('arus.db');
      await d.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      await migrate(d);
      _db = d;
      return d;
    })();
  }
  return _opening;
}

/**
 * Migrasi berurutan. Tambah migrasi baru di akhir array; jangan ubah yang lama.
 * Versi skema disimpan di PRAGMA user_version.
 */
const MIGRATIONS: ((d: SQLite.SQLiteDatabase) => Promise<void>)[] = [
  // v1 — skema awal
  async (d) => {
    await d.execAsync(`
      CREATE TABLE accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        kind TEXT NOT NULL CHECK (kind IN ('bank','ewallet','cash')),
        number TEXT,
        initial_balance INTEGER NOT NULL DEFAULT 0,
        notif_source TEXT,
        archived INTEGER NOT NULL DEFAULT 0,
        sort INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('expense','income')),
        icon TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT 'chart-6',
        sort INTEGER NOT NULL DEFAULT 0,
        is_default INTEGER NOT NULL DEFAULT 0,
        archived INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL CHECK (type IN ('expense','income','transfer')),
        amount INTEGER NOT NULL CHECK (amount >= 0),
        account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        to_account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        occurred_at INTEGER NOT NULL,
        merchant TEXT,
        note TEXT,
        receipt_uri TEXT,
        source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','auto')),
        status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','needs_check')),
        raw_text TEXT,
        raw_source TEXT,
        native_notif_id INTEGER,
        dup_group TEXT,
        transfer_hint TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX idx_tx_time ON transactions(occurred_at);
      CREATE INDEX idx_tx_account ON transactions(account_id);
      CREATE INDEX idx_tx_status ON transactions(status);
      CREATE UNIQUE INDEX idx_tx_native ON transactions(native_notif_id) WHERE native_notif_id IS NOT NULL;
      CREATE TABLE budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL UNIQUE REFERENCES categories(id) ON DELETE CASCADE,
        amount INTEGER NOT NULL CHECK (amount > 0)
      );
      CREATE TABLE settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT
      );
    `);
    await seedDefaults(d);
  },
];

async function migrate(d: SQLite.SQLiteDatabase) {
  const row = await d.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    const step = MIGRATIONS[version];
    await d.withTransactionAsync(async () => {
      await step(d);
    });
    version += 1;
    await d.execAsync(`PRAGMA user_version = ${version}`);
  }
}

export const DEFAULT_EXPENSE: [string, string, string][] = [
  ['Makan & Minum', 'food', 'chart-1'],
  ['Belanja', 'cart', 'chart-2'],
  ['Transportasi', 'transport', 'chart-4'],
  ['Tagihan', 'bill', 'chart-3'],
  ['Hiburan', 'film', 'chart-5'],
  ['Kesehatan', 'heart', 'chart-6'],
  ['Pendidikan', 'book', 'chart-6'],
  ['Kirim Uang', 'send', 'chart-6'],
  ['Kopi & Jajan', 'coffee', 'chart-1'],
  ['Hadiah', 'gift', 'chart-6'],
  ['Lainnya', 'more', 'chart-6'],
];

export const DEFAULT_INCOME: [string, string, string][] = [
  ['Gaji', 'briefcase', 'chart-4'],
  ['Freelance', 'sparkle', 'chart-2'],
  ['Investasi', 'trend', 'chart-1'],
  ['Hadiah', 'gift', 'chart-3'],
  ['Refund', 'transfer', 'chart-5'],
  ['Lainnya', 'more', 'chart-6'],
];

async function seedDefaults(d: SQLite.SQLiteDatabase) {
  let i = 0;
  for (const [name, icon, color] of DEFAULT_EXPENSE) {
    await d.runAsync(
      'INSERT INTO categories (name, type, icon, color, sort, is_default) VALUES (?, ?, ?, ?, ?, 1)',
      name,
      'expense',
      icon,
      color,
      i++
    );
  }
  i = 0;
  for (const [name, icon, color] of DEFAULT_INCOME) {
    await d.runAsync(
      'INSERT INTO categories (name, type, icon, color, sort, is_default) VALUES (?, ?, ?, ?, ?, 1)',
      name,
      'income',
      icon,
      color,
      i++
    );
  }
  // Tunai selalu tersedia.
  await d.runAsync(
    'INSERT INTO accounts (name, kind, initial_balance, sort, created_at) VALUES (?, ?, 0, 99, ?)',
    'Tunai',
    'cash',
    Date.now()
  );
}
