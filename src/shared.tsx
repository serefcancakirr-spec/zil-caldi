import { onValue, ref } from 'firebase/database';
import { useEffect, useState } from 'react';
import { db, ensureUser, serverNow } from './firebase.ts';

export * from './look.tsx';

/** undefined = loading, null = nothing there. */
export function useValue<T>(path: string | null): T | null | undefined {
  const [got, setGot] = useState<{ path: string | null; value: T | null | undefined }>({ path, value: undefined });
  useEffect(() => {
    if (!path) return;
    return onValue(
      ref(db, path),
      (snap) => setGot({ path, value: snap.val() as T | null }),
      () => setGot({ path, value: null }),
    );
  }, [path]);
  return got.path === path ? got.value : undefined;
}

export function useUid(): { uid: string | null; failed: boolean } {
  const [uid, setUid] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    ensureUser().then((user) => setUid(user.uid), () => setFailed(true));
  }, []);
  return { uid, failed };
}

/** Milliseconds left, by the server's clock; 0 when the time is over. */
export function useTimeLeft(startedAt?: number, durationMs?: number): number {
  const [, tick] = useState(0);
  const running = startedAt !== undefined && durationMs !== undefined;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick((n) => n + 1), 200);
    return () => clearInterval(timer);
  }, [running, startedAt]);
  return running ? Math.min(durationMs, Math.max(0, startedAt + durationMs - serverNow())) : 0;
}

export const Offline = () => {
  const connected = useValue<boolean>('.info/connected');
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (connected) return setLate(false);
    const timer = setTimeout(() => setLate(true), 3000);
    return () => clearTimeout(timer);
  }, [connected]);
  return late ? (
    <p className="offline" role="status">
      İnternet bağlantısı yok. Yeniden bağlanıyor…
    </p>
  ) : null;
};

/** The screen stays on while a game is open (where the browser can do it). */
export function useAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let over = false;
    const ask = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock?.request('screen').then(
        (got) => {
          if (over) void got.release();
          else lock = got;
        },
        () => undefined,
      );
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
    };
  }, []);
}
