importScripts('quest-art/manifest.js?v=1.196', 'instruction-assets.js?v=1.196');
const CACHE = 'clock-academy-v1.196',
  AUDIO = 'clock-academy-audio-v1';
const root = new URL('./', self.location.href);
const shell = [
  './',
  'index.html',
  'style.css?v=1.196',
  'native-storage.js?v=1.196',
  'grownup-gate.js?v=1.196',
  'i18n.js?v=1.196',
  'quests.js?v=1.196',
  'maptrail.js?v=1.196',
  'worldclock.js?v=1.196',
  'stopwatch.js?v=1.196',
  'quest-art/manifest.js?v=1.196',
  ...(globalThis.STORYBOOK_ASSET_IDS || []).map((id) => 'quest-art/' + id + '.webp'),
  'instruction-assets.js?v=1.196',
  ...['en', 'es'].flatMap((l) =>
    INSTRUCTION_IDS.map(
      (id) => 'audio/instructions/' + l + '/' + id + '.mp3' + (id === 'quick' ? '?v=2' : ''),
    ),
  ),
  ...['ambient', 'english', 'espanol', 'calm-1', 'calm-2'].map(
    (n) => 'audio/welcome/' + n + '.mp3?v=1.196',
  ),
  ...CONTEXT_TIME_FILES,
  'purchase.js?v=1.196',
  'app.js?v=1.196',
  'audio.js?v=1.196',
  'manifest.webmanifest?v=3',
  'apple-touch-icon.png?v=3',
  'favicon.png?v=3',
  'clock-icon-192.png?v=3',
  'clock-icon-512.png?v=3',
  ...['en', 'es'].flatMap((l) =>
    [
      'round-complete',
      'mission-complete',
      ...Array.from({ length: 20 }, (_, i) => 'fun-' + String(i + 1).padStart(2, '0')),
    ].map((n) => 'audio/feedback/' + l + '/' + n + '.mp3'),
  ),
].map((p) => new URL(p, root).href);
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(async (c) => {
        for (let i = 0; i < shell.length; i += 40) await c.addAll(shell.slice(i, i + 40));
      })
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('clock-academy-v') && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== root.origin || !u.pathname.startsWith(root.pathname))
    return;
  if (u.pathname.endsWith('/version.json') || u.searchParams.has('_check')) return;
  if (u.pathname.includes('/audio/')) {
    if (r.headers.has('range')) {
      e.respondWith(
        (async () => {
          const c = await caches.open(AUDIO),
            key = new Request(u.href);
          const hit = await c.match(key);
          if (!hit) {
            const preloaded = await (await caches.open(CACHE)).match(key);
            if (preloaded) await c.put(key, preloaded);
            else
              try {
                const full = await fetch(key);
                if (full.ok && full.status === 200) await c.put(key, full.clone());
                else return fetch(r);
              } catch (err) {
                return fetch(r);
              }
          }
          const full = await c.match(key);
          if (!full) return fetch(r);
          const bytes = await full.arrayBuffer();
          const m = r.headers.get('range').match(/^bytes=(\d*)-(\d*)$/);
          if (!m) return fetch(r);
          let start = m[1] ? Number(m[1]) : Math.max(0, bytes.byteLength - Number(m[2])),
            end =
              m[1] && m[2] ? Math.min(Number(m[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
          if (start > end || start >= bytes.byteLength)
            return new Response(null, {
              status: 416,
              headers: { 'Content-Range': 'bytes */' + bytes.byteLength },
            });
          return new Response(bytes.slice(start, end + 1), {
            status: 206,
            headers: {
              'Content-Type': 'audio/mpeg',
              'Content-Range': 'bytes ' + start + '-' + end + '/' + bytes.byteLength,
              'Content-Length': String(end - start + 1),
              'Accept-Ranges': 'bytes',
            },
          });
        })(),
      );
      return;
    }
    e.respondWith(
      (async () => {
        const c = await caches.open(AUDIO),
          hit = await c.match(r);
        if (hit) return hit;
        const preloaded = await (await caches.open(CACHE)).match(r);
        if (preloaded) return preloaded;
        const res = await fetch(r);
        if (res.ok && res.status === 200) await c.put(r, res.clone());
        return res;
      })(),
    );
    return;
  }
  if (r.mode === 'navigate') {
    e.respondWith(
      (async () => {
        try {
          const res = await fetch(r, { cache: 'no-store' });
          return res;
        } catch (err) {
          return (await caches.open(CACHE)).match(new URL('index.html', root).href);
        }
      })(),
    );
    return;
  }
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE),
        hit = await c.match(r);
      if (hit) return hit;
      return fetch(r);
    })(),
  );
});
