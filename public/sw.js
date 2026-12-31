// Service worker: keeps the app (and the PDF/Excel libraries) on the phone
// so it opens and works with no signal. Your data is in IndexedDB, not here.
const VERSION = 'fscf-doors-v0.159.11';
const SHELL = ['./', 'index.html', 'app.js', 'styles.css', 'manifest.webmanifest', 'icon.svg', 'favicon.png', 'apple-touch-icon.png', 'fscf-icon-192.png', 'fscf-icon-512.png', 'fscf-maskable-192.png', 'fscf-maskable-512.png'];
const LIBS = [
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION).then(async (c) => {
      await c.addAll(SHELL);
      // Libraries are cached too, but a failure here shouldn't block install
      await Promise.all(LIBS.map((u) => c.add(new Request(u, { mode: 'cors' })).catch(() => {})));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== SHARE && k !== 'fscf-notif').map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Share into the app (owner, 23 Dec 2026): a PDF / photo / document shared from another app to the installed FSCF Ireland Ltd
// app arrives here as a POST; the files are kept in the 'fscf-share' cache and the app opens with ?share=<stamp> to file them.
const SHARE = 'fscf-share';
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      const stamp = String(Date.now());
      try {
        const fd = await req.formData();
        const c = await caches.open(SHARE);
        let i = 0;
        for (const f of fd.getAll('files')) {
          if (!f || typeof f === 'string' || !f.size) continue;
          await c.put(new Request(`./__share/${stamp}/${i++}`), new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream', 'x-name': encodeURIComponent(f.name || 'Shared file') } }));
        }
        const info = { title: fd.get('title') || '', text: fd.get('text') || '', url: fd.get('url') || '', n: i };
        await c.put(new Request(`./__share/${stamp}/info`), new Response(JSON.stringify(info), { headers: { 'content-type': 'application/json' } }));
      } catch { /* nothing kept: the app says so */ }
      return Response.redirect(new URL('./?share=' + stamp, self.registration.scope).href, 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;
  const cacheable = url.origin === location.origin || url.host === 'cdnjs.cloudflare.com' || url.host.endsWith('fonts.googleapis.com') || url.host.endsWith('fonts.gstatic.com');
  if (!cacheable) return;
  // Stale-while-revalidate: answer from cache instantly, refresh in background
  e.respondWith(
    caches.open(VERSION).then(async (c) => {
      const hit = await c.match(req, { ignoreSearch: url.origin === location.origin });
      const net = fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      }).catch(() => hit || (req.mode === 'navigate' ? c.match('index.html') : Response.error()));
      return hit || net;
    })
  );
});

// Reminders (v0.136.0): the app keeps a plan of reminders in the 'fscf-notif' cache; when Chrome wakes the installed app
// (periodic background sync) the ones whose time has come are shown, once each. Tapping one opens the app.
const NOTIF = 'fscf-notif';
async function notifJson(c, path, val) {
  if (val === undefined) { const r = await c.match(path); return r ? r.json() : null; }
  await c.put(path, new Response(JSON.stringify(val), { headers: { 'content-type': 'application/json' } }));
}
async function fireDue() {
  const c = await caches.open(NOTIF);
  const p = (await notifJson(c, './__notif/plan')) || { plan: [] };
  const seen = (await notifJson(c, './__notif/seen')) || {};
  const now = Date.now();
  for (const x of p.plan) {
    if (x.t > now || seen[x.key]) continue;
    if (now - x.t > 3 * 864e5) { seen[x.key] = now; continue; }
    await self.registration.showNotification(x.title, { body: x.body, tag: x.key, icon: 'fscf-icon-192.png', badge: 'fscf-icon-192.png', data: { go: x.go } });
    seen[x.key] = now;
  }
  await notifJson(c, './__notif/seen', seen);
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'fscf-notif') e.waitUntil(fireDue()); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const go = e.action === 'voice' ? 'voice' : e.notification.data?.go || 'home';
  const url = new URL('./?go=' + go, self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) { if ('focus' in w) { await w.focus(); w.postMessage({ go }); return; } }
    await clients.openWindow(url);
  })());
});
