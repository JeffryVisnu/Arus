import { useQuery } from '@/db/store';
import { getAllSettings, setSetting } from '@/db/repo';

/**
 * Kunci pengaturan:
 * - onboarding_done: '1'
 * - theme: 'system' | 'light' | 'dark'
 * - hide_balance: '1'
 * - lock_enabled: '1' (PIN wajib), lock_biometric: '1'
 * - watched_sources: JSON array id sumber notifikasi (mis. ["bca","gopay"])
 * - notif_capture_all: '1' (mode debug: simpan semua notifikasi)
 * - notif_auto_off: '1' (pencatatan otomatis dijeda: tidak ada yang berjalan di latar belakang)
 */
export function useSettings() {
  const { data, loading } = useQuery(getAllSettings);
  return { settings: data ?? {}, loading };
}

export function settingOn(settings: Record<string, string>, key: string) {
  return settings[key] === '1';
}

export async function toggleSetting(key: string, on: boolean) {
  await setSetting(key, on ? '1' : null);
}

export function parseList(v: string | undefined, fallback: string[] = []): string[] {
  if (!v) return fallback;
  try {
    const x = JSON.parse(v);
    return Array.isArray(x) ? x.filter((s) => typeof s === 'string') : fallback;
  } catch {
    return fallback;
  }
}
