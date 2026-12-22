'use strict';
const CACHE = 'rooftop-knockout-15c9bd70a439', FILES = ["./","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","index.html","js/core.js","js/extras.js","js/fight.js","js/heroes.js","js/heroes2.js","js/heroes3.js","js/heroes4.js","js/modes.js","js/rig.js","js/share.js","js/site.js","js/stages.js","js/touch.js","js/ui.js","js/version.js","js/voice.js","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('rooftop-knockout-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
