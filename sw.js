// Always the newest copy from the network; the saved copy only when there is no internet.
const CACHE = 'naqsh-1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/', '/lame.min.js', '/icon-192.png'])).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // the class data never passes here
  const key = r.mode === 'navigate' ? '/' : u.pathname;
  const saved = () => caches.match(key);
  const live = fetch(r.mode === 'navigate' ? u.pathname + u.search : r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {})); }
    return res;
  });
  // a very weak network must not leave a blank page: after 6 seconds the saved copy opens
  const slow = new Promise(ok => setTimeout(ok, 6000)).then(saved).then(hit => hit || live);
  e.respondWith(Promise.race([live, slow]).catch(() => saved().then(hit => hit || Response.error())));
});
