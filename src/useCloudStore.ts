import { useCallback, useEffect, useRef, useState } from 'react';
import { readCloud, writeCloud, type CloudSnapshot } from './cloud';
import { emptyData, type Data } from './model';
import { mergeData, SyncConflict } from './sync';

export function useCloudStore(userId: string | null) {
  const [snapshot, setSnapshot] = useState<CloudSnapshot>({ data: emptyData(), revision: 0 });
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(navigator.onLine);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const current = useRef(snapshot);
  const locked = useRef(false);
  const mounted = useRef(false);
  const epoch = useRef(0);

  const accept = useCallback((next: CloudSnapshot) => {
    if (!mounted.current || next.revision < current.current.revision) return;
    current.current = next;
    setSnapshot(next);
    setReady(true);
    setError(null);
    setLastSync(new Date());
  }, []);

  const refresh = useCallback(async () => {
    if (!userId || locked.current) return;
    const start = epoch.current;
    try {
      const next = await readCloud(userId);
      if (start === epoch.current && !locked.current) accept(next);
    } catch (failure) {
      if (mounted.current && start === epoch.current) setError((failure as Error).message);
    }
  }, [userId, accept]);

  useEffect(() => {
    mounted.current = true;
    if (!userId)
      return () => {
        mounted.current = false;
      };
    void refresh();
    const resume = () => {
      setOnline(navigator.onLine);
      if (document.visibilityState === 'visible') void refresh();
    };
    const connection = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) void refresh();
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) void refresh();
    }, 15000);
    window.addEventListener('focus', resume);
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    document.addEventListener('visibilitychange', resume);
    return () => {
      mounted.current = false;
      epoch.current++;
      window.clearInterval(timer);
      window.removeEventListener('focus', resume);
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [userId, refresh]);

  const save = async (base: Data, desired: Data, replace = false) => {
    if (!userId || !ready) throw new Error('Espera a que termine de cargar tu cuenta.');
    if (locked.current) throw new Error('Hay un guardado en curso. Espera un momento.');
    if (!navigator.onLine)
      throw new Error('Necesitas conexión para guardar en tu cuenta. Tu formulario sigue abierto.');
    locked.current = true;
    epoch.current++;
    setSaving(true);
    let latest = current.current;
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (!mounted.current) throw new Error('La sesión cambió. Vuelve a abrir tu cuenta.');
        const candidate = mergeData(base, desired, latest.data, replace);
        const saved = await writeCloud(candidate, latest.revision);
        if (saved) {
          accept(saved);
          return;
        }
        latest = await readCloud(userId);
        accept(latest);
      }
      throw new SyncConflict();
    } catch (failure) {
      if (mounted.current) setError((failure as Error).message);
      throw failure;
    } finally {
      locked.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  return {
    data: snapshot.data,
    revision: snapshot.revision,
    ready,
    saving,
    error,
    online,
    lastSync,
    refresh,
    save,
  };
}
