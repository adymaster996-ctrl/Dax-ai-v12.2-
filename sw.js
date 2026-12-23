// Dax AI V12 service worker. The A-Z encyclopedia packs are cached during install
// so the offline knowledge base is ready without needing a first online lookup.
const CACHE = 'dax-ai-v12-15-2026-12-20';
const SHELL = [
  '/', '/styles.css', '/offline.js', '/offline-tools.js', '/extra-tools.js',
  '/offline-hub.js', '/offline-language.js', 
  '/offline-study.js', '/online-advanced.js', '/mini-arcade.js',
'/thesaurus.json', '/formulas.json', '/app.js',
  '/v9-features.js', '/v11-features.json', '/dax-self-awareness.json', '/v11-tools.js', '/tutor.js', '/language-teacher.js', '/ai-studio.js', '/image-creator.js', '/face-tracker.js', '/v114-features.js', '/file-editor.js', '/voice.js', '/manifest.webmanifest',
  '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/maskable-512.png', '/encyclopedia-extra.json', '/v12-standalone-tools.js','/v12-feature-hub.js','/v12-upgrade-pack.js','/v10-custom-theme.js','/chat-colours.js','/encyclopedia.json',
  '/encyclopedia-a.json', '/encyclopedia-b.json', '/encyclopedia-c.json', '/encyclopedia-d.json', '/encyclopedia-e.json', '/encyclopedia-f.json', '/encyclopedia-g.json', '/encyclopedia-h.json', '/encyclopedia-i.json', '/encyclopedia-j.json', '/encyclopedia-k.json', '/encyclopedia-l.json', '/encyclopedia-m.json', '/encyclopedia-n.json', '/encyclopedia-o.json', '/encyclopedia-p.json', '/encyclopedia-q.json', '/encyclopedia-r.json', '/encyclopedia-s.json', '/encyclopedia-t.json', '/encyclopedia-u.json', '/encyclopedia-v.json', '/encyclopedia-w.json', '/encyclopedia-x.json', '/encyclopedia-y.json', '/encyclopedia-z.json'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const path of SHELL) {
      try {
        const response = await fetch(path, { credentials: 'same-origin' });
        if (response.ok && !response.redirected) await cache.put(path, response.clone());
      } catch (_) { /* continue; one optional asset must not block installation */ }
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => (key.startsWith('dax-ai-v9-') || key.startsWith('dax-ai-v10-') || key.startsWith('dax-ai-v11-') || key.startsWith('dax-ai-v12-') || key.startsWith('dax-ai-v12-')) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    const network = fetch(request).then(response => {
      if (response.ok && !response.redirected && url.pathname !== '/login') {
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      }
      return response;
    });
    // When a saved copy exists, don't make a phone wait for a sleeping server.
    try {
      return await Promise.race([network, new Promise((_, reject) => setTimeout(() => reject(new Error('network-timeout')), cached ? 2800 : 25000))]);
    } catch (_) {
      if (cached) return cached;
      if (request.mode === 'navigate') return (await cache.match('/')) || Response.error();
      return Response.error();
    }
  })());
});
