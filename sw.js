const CACHE='first-curriculum-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',(e)=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch',(e)=>{
  const req=e.request;
  if(req.method!=='GET') return;
  if(req.url.includes('googleapis.com')) return;
  // 페이지(html)는 항상 최신 버전 먼저, 오프라인일 때만 저장본
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(req,c));return res;})
      .catch(()=>caches.match(req).then(r=>r||caches.match('/Gallery/'))));
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{
    if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(req,c));}
    return res;
  })));
});
