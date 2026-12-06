// SONDE GASOIL - hors-ligne V2 robuste, sans modifier index.html
// Chaque fichier est mis en cache un par un : si un fichier manque, les autres restent quand meme.
const CACHE='sonde-gasoil-v2';
const FILES=['./','./index.html','./manifest.json','./manifest.webmanifest','./icon.png'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    for(const f of FILES){ try{ await c.add(f); }catch(err){} }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const u=e.request.url;
  if(u.includes('firestore')||u.includes('firebase')||u.includes('gstatic')||u.includes('googleapis')){e.respondWith(fetch(e.request).catch(()=>new Response('',{status:503})));return;}
  // Navigation (ouvrir l'appli) : cache d'abord, sinon reseau
  if(e.request.mode==='navigate'){
    e.respondWith(caches.match('./index.html').then(r=>r||fetch(e.request).then(res=>{let c=res.clone();caches.open(CACHE).then(ca=>ca.put('./index.html',c));return res;}).catch(()=>caches.match('./index.html'))));
    return;
  }
  e.respondWith(fetch(e.request).then(res=>{let c=res.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c));return res;}).catch(()=>caches.match(e.request)));
});
