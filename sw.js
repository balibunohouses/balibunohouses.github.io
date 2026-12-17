/* Balibuno Houses — fonctionnement hors connexion */
const VERSION = 'bh-2.0.0';
const COQUILLE = ['./', './index.html', './app.css', './app.js', './moteur.js', './config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // le serveur (POST) n'est jamais mis en cache
  const url = new URL(req.url);
  if (url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com')) return;
  if (url.origin === location.origin) {
    // Fichiers de l'application : réponse immédiate depuis le cache, mise à jour en arrière-plan.
    e.respondWith(caches.open(VERSION).then(async c => {
      const cache = await c.match(req, { ignoreSearch: true });
      const reseau = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => cache);
      return cache || reseau;
    }));
  } else {
    // Polices et bibliothèques : cache d'abord.
    e.respondWith(caches.open(VERSION + '-ext').then(async c => {
      const cache = await c.match(req);
      if (cache) return cache;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    }));
  }
});
