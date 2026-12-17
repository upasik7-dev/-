const C='garden-v6',F=['./','index.html','app.js','ext.js','banner.webp','bed.webp','bush.webp','buy.webp','can.webp','empty.webp','flower.webp','home.webp','house.webp','map.webp','note.webp','plants.webp','set.webp','today.webp','tree.webp','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET'||!e.request.url.startsWith(self.location.origin))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('garden-')&&n!=C).map(n=>caches.delete(n))))));
