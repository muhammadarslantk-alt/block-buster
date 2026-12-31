// Blast League offline support: keeps the game on the phone after the first visit.
const CACHE = 'blast-league-v2';
const CORE = ['./', './index.html', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './privacy.html', './terms.html', './contact.html', './ads-policy.html'];
const SKIP = /supabase\.co|ziina\.com|playgama|crazygames|googlesyndication|doubleclick/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || SKIP.test(r.url)) return;
  const isPage = r.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: isPage });
    const net = fetch(r, isPage ? { cache: 'no-cache' } : undefined).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(isPage ? './index.html' : r, res.clone()); return res; }).catch(() => null);
    if (isPage) { const fresh = await Promise.race([net, new Promise(ok => setTimeout(() => ok(null), 2500))]); return fresh || hit || (await c.match('./index.html')) || net; }
    return hit || (await net) || Response.error();
  }));
});
