// PMS T/S INDIAN OCEAN - hors-ligne, sans modifier index.html
// Ne met JAMAIS en cache les appels Supabase (rest/v1, auth/v1) : sinon la synchro serait fausse.
const CACHE='pms-indian-v1';
const FILES=['./','./index.html','./manifest.json','./icon-512.png','./icon-192.png','./icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).catch(()=>{})).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  if(e.request.method!=='GET') return;
  // API Supabase : toujours réseau, jamais cache
  if(u.includes('/rest/v1/')||u.includes('/auth/v1/')||u.includes('supabase')){e.respondWith(fetch(e.request));return;}
  // App : réseau d'abord, cache si hors-ligne
  e.respondWith(fetch(e.request).then(res=>{let c=res.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c));return res;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
