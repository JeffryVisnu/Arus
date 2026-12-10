import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import * as Native from '../../modules/arus-notif';

/** Status akses notifikasi, diperbarui setiap app kembali aktif. */
export function useNotifPermission() {
  const [granted, setGranted] = useState(() => Native.isPermissionGranted());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        const g = Native.isPermissionGranted();
        setGranted(g);
        if (g) Native.requestRebind();
      }
    });
    return () => sub.remove();
  }, []);
  return { granted, available: Native.isAvailable, open: Native.openPermissionSettings };
}
