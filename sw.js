const SHELL='shell-v2', UNITS='units-v1';
const SHELL_FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','review.html','fonts.css','review/words.json','review/grammar.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(SHELL_FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==UNITS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/units/')){ // lessons: cache-first (big, rarely change)
    e.respondWith(caches.open(UNITS).then(c=>c.match(u.pathname).then(r=>r||fetch(e.request).then(res=>{if(res.ok)c.put(u.pathname,res.clone());return res}))));
    return;
  }
  // app shell: network-first, fall back to cache when offline
  e.respondWith(fetch(e.request).then(res=>{if(res.ok){const cl=res.clone();caches.open(SHELL).then(c=>c.put(e.request,cl))}return res})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
