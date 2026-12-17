const C='garden-v8',F=['./','index.html','app.js','ext.js','barrel.webp','compost.webp','fence.webp','gazebo.webp','lawn.webp','park.webp','play.webp','shed.webp','t_gravel.webp','t_path.webp','t_road.webp','v_apple.webp','v_cabbage.webp','v_carrot.webp','v_cucumber.webp','v_currant.webp','v_flowers.webp','v_pepper.webp','v_potato.webp','v_sack.webp','v_strawberry.webp','v_tomato.webp','v_tool.webp','w_cloud.webp','w_frost.webp','w_partly.webp','w_rain.webp','w_snow.webp','w_storm.webp','w_sun.webp','w_wind.webp','water.webp','banner.webp','bed.webp','bush.webp','buy.webp','can.webp','empty.webp','flower.webp','home.webp','house.webp','map.webp','note.webp','plants.webp','set.webp','today.webp','tree.webp','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{
 if(e.request.method!='GET'||!e.request.url.startsWith(self.location.origin))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('garden-')&&n!=C).map(n=>caches.delete(n))))));
