const CACHE='iyengar-billing-v3';
const ASSETS=['./','./index.html','./viewer.html','./manifest.webmanifest','./manifest-viewer.webmanifest','./icon.svg','./logo.png','./icon-192.png','./icon-512.png','./cloud-config.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request; const url=new URL(request.url);
  if(url.origin!==location.origin||request.method!=='GET')return;
  if(url.pathname.endsWith('/cloud-config.js')){
    event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;}).catch(()=>caches.match(request)));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;})));
});
