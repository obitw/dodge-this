// Permet d'installer le site et de l'ouvrir hors ligne (sans les vidéos).
// Réseau d'abord : une mise à jour du site est visible tout de suite.
const CACHE = 'dodge-this';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  url.search = ''; // un lien partagé utilise la même page
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const reponse = await fetch(e.request);
      if (reponse.ok) e.waitUntil(cache.put(url.href, reponse.clone()));
      return reponse;
    } catch {
      return (await cache.match(url.href)) ?? Response.error();
    }
  })());
});
