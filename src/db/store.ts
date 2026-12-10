import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';

/**
 * Penanda versi data global. Setiap mutasi memanggil `bump()`, dan semua
 * `useQuery` membaca ulang. Sederhana dan cukup untuk data lokal kecil.
 */
let version = 0;
const listeners = new Set<() => void>();

export function bump() {
  version += 1;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useDataVersion() {
  return useSyncExternalStore(subscribe, () => version);
}

export function useQuery<T>(fn: () => Promise<T>, deps: unknown[] = []): { data: T | undefined; loading: boolean; reload: () => void } {
  const v = useDataVersion();
  const [data, setData] = useState<T | undefined>(undefined);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  useLayoutEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    let alive = true;
    fnRef
      .current()
      .then((d) => {
        if (alive) setData(d);
      })
      .catch((e) => console.warn('[useQuery]', e));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, tick, ...deps]);

  const reload = useCallback(() => setTick((x) => x + 1), []);
  // Data lama tetap ditampilkan saat memuat ulang; `loading` hanya untuk muatan pertama.
  return { data, loading: data === undefined, reload };
}
