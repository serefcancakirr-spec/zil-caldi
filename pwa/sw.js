// Service worker: the app opens fast and practising alone works without internet. pwa/plugin.ts fills in the two lists at build time.
const CORE = __CORE__; // pages, writing, pictures
const QUESTIONS = __QUESTIONS__; // kept when used, or all of them once the app is installed
const PREFIX = 'zil-caldi-';
const CACHE = PREFIX + '__VERSION__';
const full = (file) => new URL(file, self.registration.scope).href;

/** From an older saved version when it is there (the names hold a hash), otherwise from the net. */
const save = async (cache, file) => {
  const url = full(file);
  if (await cache.match(url)) return;
  const old = file.startsWith('assets/') ? await caches.match(url) : undefined;
  const got = old ?? (await fetch(url, { cache: file.startsWith('assets/') ? 'default' : 'no-cache' }));
  if (!got.ok) throw new Error(file);
  await cache.put(url, got);
};

// No skipWaiting: a game that is going on keeps its files. A page that is opened anew comes from the net and is new anyway.
self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(CORE.map((file) => save(cache, file))))));

self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const file of QUESTIONS) {
        const old = await caches.match(full(file));
        if (old) await cache.put(full(file), old);
      }
      for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);

// The installed app asks for all the questions, so that every subject opens without internet.
self.addEventListener('message', (event) => {
  if (event.data !== 'save-all') return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const file of QUESTIONS) await save(cache, file).catch(() => undefined);
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Only this app's own files. The live game (Firebase) is never touched.
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    const saved = () => caches.open(CACHE).then((cache) => cache.match(full('index.html')));
    event.respondWith(
      (async () => {
        try {
          const got = await fetch(request, { signal: AbortSignal.timeout(6000) });
          return got.ok ? got : ((await saved()) ?? got);
        } catch (error) {
          const page = await saved();
          if (page) return page;
          throw error;
        }
      })(),
    );
    return;
  }
  const url = request.url.split(/[?#]/)[0];
  event.respondWith(
    (async () => {
      const saved = await caches.match(url);
      if (saved) return saved;
      const got = await fetch(request);
      if (got.ok && url.includes('/assets/')) {
        const cache = await caches.open(CACHE);
        event.waitUntil(cache.put(url, got.clone()));
      }
      return got;
    })(),
  );
});
