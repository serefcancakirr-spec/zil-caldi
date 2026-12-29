import { onValue, ref } from 'firebase/database';
import { useEffect, useState, type ReactNode } from 'react';
import { db, ensureUser, serverNow } from './firebase.ts';

export const LETTERS = ['A', 'B', 'C', 'D'];

export const Bell = ({ size, tone = 'red' }: { size: string; tone?: 'red' | 'yellow' }) => {
  const [m, d, l, h] = tone === 'red' ? ['#D7263D', '#A81830', '#F0606F', '#1A1A1A'] : ['#FFC93C', '#DFA218', '#FFE9A8', '#ffffff'];
  return (
    <svg className="bell" aria-hidden="true" viewBox="0 0 100 100" style={{ width: size, height: size }}>
      <rect x="43" y="4" width="14" height="30" rx="7" fill={h} />
      <circle cx="50" cy="86" r="9" fill={h} />
      <path d="M50 26C31 26 26 42 25 56C24 67 20 72 13 78L87 78C80 72 76 67 75 56C74 42 69 26 50 26Z" fill={m} />
      <path d="M58 27C69 31 74 44 75 56C76 67 80 72 87 78L66 78C67 62 66 42 58 27Z" fill={d} />
      <path d="M36 38C32 45 31 53 31 60" fill="none" stroke={l} strokeWidth="5" strokeLinecap="round" />
      <rect x="10" y="74" width="80" height="9" rx="4.5" fill={d} />
    </svg>
  );
};

export const Brand = ({ right }: { right?: ReactNode }) => (
  <header className="brand">
    <span className="brand-name">
      <Bell size="1.5em" />
      Zil Çaldı
    </span>
    <span className="brand-right">{right}</span>
  </header>
);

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

export const TimeBar = ({ left, of }: { left: number; of: number }) => (
  <div className="time-bar">
    <div style={{ width: `${of > 0 ? (left / of) * 100 : 0}%` }} />
  </div>
);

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

export const Message = ({ title, children }: { title: string; children?: ReactNode }) => (
  <main className="page narrow center">
    <Bell size="7rem" />
    <h1>{title}</h1>
    {children}
  </main>
);
