/* PMS - T/S INDIAN OCEAN : hors ligne + mise à jour auto dès que la connexion revient */
const CACHE = 'pms-v10';
const FILES = ['index.html','manifest.json','icon-192.png','icon-512.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  // Toujours essayer le réseau d'abord pour la page : si une nouvelle version existe, on la prend
  if(url.pathname.endsWith('index.html') || url.pathname.endsWith('/') || url.origin === location.origin && url.pathname.endsWith('.html')){
    e.respondWith(
      fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        return res;
      }).catch(function(){ return caches.match(e.request).then(function(r){ return r || caches.match('index.html'); }); })
    );
    return;
  }
  // Pour les autres fichiers (icônes, manifest) : cache d'abord, réseau en fond pour mettre à jour
  e.respondWith(
    caches.match(e.request).then(function(cached){
      var net = fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        return res;
      }).catch(function(){ return cached; });
      return cached || net;
    })
  );
});
