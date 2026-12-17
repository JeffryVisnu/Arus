import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as Native from '../../modules/arus-notif';
import { parseList, settingOn, useSettings } from '@/lib/settings';
import { processPending, requeueIgnoredAfterParserUpdate } from './ingest';
import { DEFAULT_WATCHED, packagesFor } from './sources';

/**
 * Menyambungkan modul native ke data JS: sinkron daftar paket yang dibaca,
 * memproses antrean saat app dibuka/kembali aktif/ada notifikasi baru.
 */
export function NotifBridge() {
  const { settings, loading } = useSettings();
  const watched = parseList(settings.watched_sources, DEFAULT_WATCHED);
  const captureAll = settingOn(settings, 'notif_capture_all');
  const autoOn = !settingOn(settings, 'notif_auto_off');
  const key = watched.join(',');

  useEffect(() => {
    if (loading || !Native.isAvailable) return;
    Native.setWatchedPackages(packagesFor(key ? key.split(',') : []));
    Native.setCaptureAll(captureAll);
    Native.setAutoEnabled(autoOn);
  }, [key, captureAll, autoOn, loading]);

  useEffect(() => {
    if (!Native.isAvailable) return;
    requeueIgnoredAfterParserUpdate()
      .catch(() => {})
      .finally(() => processPending());
    const sub = Native.addNotificationListener(() => {
      processPending();
    });
    const app = AppState.addEventListener('change', (s) => {
      if (s === 'active') processPending();
    });
    return () => {
      sub?.remove();
      app.remove();
    };
  }, []);

  return null;
}
