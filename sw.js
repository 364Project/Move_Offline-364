var CACHE='move364-v33';
var FILES=['index.html','logo.png','manifest.json'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}) )});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.map(function(k){if(k!==CACHE)return caches.delete(k)}))}).then(function(){return self.clients.claim()}) )});
self.addEventListener('fetch',function(e){e.respondWith(caches.match(e.request).then(function(res){return res||fetch(e.request).then(function(r){var copy=r.clone();if(e.request.url.startsWith('http')){caches.open(CACHE).then(function(c){c.put(e.request,copy)})}return r}).catch(function(){return caches.match('index.html')})}))});
