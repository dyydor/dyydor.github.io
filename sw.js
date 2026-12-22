/* Экран из памяти телефона сразу, свежая версия с florange.uz в фоне */
const N = 'fl-app-1', U = './', SRC = 'https://florange.uz/app/get.php';
const page = t => new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const home = new URL(U, self.registration.scope).pathname, p = new URL(e.request.url).pathname;
  if (e.request.mode !== 'navigate' || (p !== home && p !== home + 'index.html')) return;      // админку и остальное не трогаем
  const work = (async () => {
    const c = await caches.open(N), old = await c.match(U);
    if (!old) return null;
    const was = await old.clone().text();
    const net = (async () => {
      const r = await fetch(SRC, { cache: 'no-store' }); if (!r.ok) return;
      const t = await r.text(); if (t.length < 5e4 || !t.includes('id="gate"') || t === was) return;
      await c.put(U, page(t)); await new Promise(z => setTimeout(z, 3000));
      (await self.clients.matchAll({ includeUncontrolled: true })).forEach(k => k.postMessage({ upd: 1 }));
    })().catch(() => {});
    return { old, net };
  })();
  e.respondWith(work.then(w => w ? w.old : fetch(e.request)));
  e.waitUntil(work.then(w => w && w.net));
});
