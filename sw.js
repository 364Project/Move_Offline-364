const CACHE = 'move364-v41';
const FILES = ['./','./index.html','./manifest.json','./assets/logo.png','./assets/icon.png','./assets/lari.png','./assets/jalan.png','./assets/sepeda.png','./assets/piala.png','./assets/medali.png','./assets/pin-start.png','./assets/pin-finish.png','./assets/pin-km.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{let copy=res.clone();if(e.request.url.includes('tile.openstreetmap')){caches.open('peta-364-v40').then(c=>c.put(e.request,copy))}return res}).catch(()=>caches.match(e.request))))});
