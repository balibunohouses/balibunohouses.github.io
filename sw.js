/* Balibuno Houses — fonctionnement hors connexion
   Fichiers de l'application : réseau d'abord (toujours la dernière version), copie locale si pas d'internet.
   Polices et bibliothèques : copie locale d'abord. */
const VERSION = 'bh-1.0.0';
const COQUILLE = ['./', './index.html', './app.css', './app.js', './moteur.js', './config.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.svg'];

self.addEventListener('install', e => {
  // cache: 'reload' ignore la mémoire du navigateur : on récupère vraiment les nouveaux fichiers.
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  const garder = [VERSION, VERSION + '-ext'];
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => !garder.includes(x)).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // le serveur (POST) n'est jamais mis en cache
  const url = new URL(req.url);
  if (url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com')) return;
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      try {
        const r = await fetch(req, { cache: 'no-cache' });   // vérifie toujours auprès de GitHub
        if (r.ok) c.put(req, r.clone());
        return r;
      } catch (err) {
        return (await c.match(req, { ignoreSearch: true })) || (await c.match('./index.html')) || Response.error();
      }
    })());
  } else {
    e.respondWith(caches.open(VERSION + '-ext').then(async c => {
      const cache = await c.match(req);
      if (cache) return cache;
      const r = await fetch(req);
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    }));
  }
});
