// Service worker: laat de app snel starten en zonder internet de laatst bekende stand tonen.
// Gegevens zelf komen altijd live uit Supabase (die verzoeken worden nooit gecachet).
const VERSION = 'league-phone-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-64.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase & fonts: altijd live
  // Eerst netwerk (altijd de nieuwste versie), terugvallen op cache als er geen internet is.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && !url.pathname.endsWith('/config.js')) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
