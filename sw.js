const CACHE = 'entreno-v4';
const FILES = ['./', 'index.html', 'app.css', 'plan.js', 'app.js', 'figures.js', 'img/balon.jpg', 'img/banco.jpg', 'img/bicicleta.jpg', 'img/eliptica.jpg', 'img/escaladora.jpg', 'img/mancuernas.jpg', 'img/pierna.jpg', 'img/polea_baja.jpg', 'img/prensa.jpg', 'img/press.jpg', 'img/trotadora.jpg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('entreno-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
