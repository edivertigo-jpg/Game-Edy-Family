const C='edy-v7',F=["./", "index.html", "game.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "img/a1.webp", "img/a2.webp", "img/a3.webp", "img/a4.webp", "img/a5.webp", "img/a6.webp", "img/a7.webp", "img/a8.webp", "img/a9.webp", "img/s1.webp", "img/s2.webp", "img/s3.webp", "img/s4.webp", "img/s5.webp", "img/s6.webp", "img/s7.webp", "img/s8.webp", "img/s9.webp", "img/t1.webp", "img/t2.webp", "img/t3.webp", "img/t4.webp", "img/t5.webp", "img/t6.webp", "img/t7.webp", "img/t8.webp", "img/t9.webp", "img/w1.webp", "img/w2.webp", "img/w3.webp", "img/w4.webp", "img/w5.webp", "img/w6.webp", "img/w7.webp", "img/w8.webp", "img/w9.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('edy-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
const code=!/\.(webp|png)$/.test(new URL(e.request.url).pathname);
const net=()=>fetch(e.request,code?{cache:'no-cache'}:{}).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(k=>k.put(e.request,c))}return r});
e.respondWith(code?net().catch(()=>caches.match(e.request)):caches.match(e.request).then(r=>r||net()))});
