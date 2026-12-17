/**
 * Registry sumber notifikasi. Untuk menambah bank/e-wallet:
 *  1. Tambah entri di SOURCES (id unik, paket Android, jenis akun).
 *  2. Tulis parser di src/notif/parsers/<id>.ts dengan makeParser(rules).
 *     Tanpa parser khusus, `genericParse` tetap mencoba menebak.
 *  3. Tambahkan nama paket ke plugins/withArusNotif.js (agar bisa dicek terpasang).
 */
import type { AccountKind } from '@/db/types';
import { genericParse } from './parsers/engine';
import { parseBca } from './parsers/bca';
import { parseDana } from './parsers/dana';
import { parseGopay } from './parsers/gopay';
import type { Parser } from './parsers/types';

export interface NotifSource {
  id: string;
  label: string;
  kind: AccountKind;
  packages: string[];
  parser: Parser;
  /** true bila parser khusus sudah ada; false = hanya tebakan umum. */
  dedicated: boolean;
}

export const SOURCES: NotifSource[] = [
  { id: 'bca', label: 'BCA', kind: 'bank', packages: ['com.bca', 'com.bca.mybca.omni.android'], parser: parseBca, dedicated: true },
  { id: 'gopay', label: 'GoPay', kind: 'ewallet', packages: ['com.gojek.gopay', 'com.gojek.app'], parser: parseGopay, dedicated: true },
  { id: 'mandiri', label: 'Mandiri', kind: 'bank', packages: ['id.bmri.livin'], parser: genericParse, dedicated: false },
  { id: 'bri', label: 'BRI', kind: 'bank', packages: ['id.co.bri.brimo'], parser: genericParse, dedicated: false },
  { id: 'ovo', label: 'OVO', kind: 'ewallet', packages: ['ovo.id'], parser: genericParse, dedicated: false },
  { id: 'dana', label: 'DANA', kind: 'ewallet', packages: ['id.dana'], parser: parseDana, dedicated: true },
];

export const DEFAULT_WATCHED = ['bca', 'gopay'];

export function sourceById(id: string | null | undefined): NotifSource | undefined {
  return SOURCES.find((s) => s.id === id);
}

export function sourceForPackage(pkg: string): NotifSource | undefined {
  return SOURCES.find((s) => s.packages.includes(pkg));
}

export function packagesFor(ids: string[]): string[] {
  return SOURCES.filter((s) => ids.includes(s.id)).flatMap((s) => s.packages);
}
