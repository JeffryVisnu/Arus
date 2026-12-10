import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { dumpAll, restoreAll } from '@/db/repo';
import { shareText } from './files';
import { suppressLock } from './lock';

export async function makeBackup(): Promise<number> {
  const data = await dumpAll();
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  await shareText(`arus-backup-${stamp}.json`, JSON.stringify(data), 'application/json');
  return data.transactions.length;
}

export interface BackupFile {
  app: string;
  exported_at: number;
  accounts: Record<string, unknown>[];
  categories: Record<string, unknown>[];
  transactions: Record<string, unknown>[];
  budgets: Record<string, unknown>[];
  settings?: Record<string, unknown>[];
}

/** Pilih file backup. Mengembalikan isi yang sudah divalidasi, atau null bila batal. Melempar error bila file tidak valid. */
export async function pickBackup(): Promise<BackupFile | null> {
  suppressLock();
  const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (res.canceled || !res.assets?.length) return null;
  const text = await new File(res.assets[0].uri).text();
  let data: BackupFile;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('File bukan backup Arus (JSON tidak valid).');
  }
  if (data?.app !== 'arus' || !Array.isArray(data.accounts) || !Array.isArray(data.transactions) || !Array.isArray(data.categories)) {
    throw new Error('File bukan backup Arus.');
  }
  data.budgets = Array.isArray(data.budgets) ? data.budgets : [];
  return data;
}

export async function applyBackup(data: BackupFile) {
  await restoreAll(data);
}
