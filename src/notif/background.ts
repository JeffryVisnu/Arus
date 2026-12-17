import { openDb } from '@/db/client';
import { processPending, requeueIgnoredAfterParserUpdate } from './ingest';

/** Nama task; harus sama dengan ArusIngestTaskService.TASK_KEY di Kotlin. */
export const BACKGROUND_TASK = 'ArusIngest';

/**
 * Task Headless JS: dijalankan native saat notifikasi transaksi masuk dan Arus
 * tertutup. Tidak ada UI di sini, jadi database dibuka sendiri. Begitu promise
 * selesai, service native berhenti dan melepas wake lock.
 */
export async function runBackgroundIngest(): Promise<void> {
  try {
    await openDb();
    await requeueIgnoredAfterParserUpdate().catch(() => {});
    await processPending();
  } catch {
    // Antrean native tetap utuh; dicoba lagi saat notifikasi berikut atau saat Arus dibuka.
  }
}
