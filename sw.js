const CACHE='hdr-v1.8.8.2-relief';
const shell=['./','./index.html','./style.css?v=1.8.8.2-relief','./app.js?v=1.8.8.2-relief','./admin.js?v=1.8.8.2-relief','./stats.js?v=1.8.8.2-relief','./patrimoine.js?v=1.8.8.2-relief','./manifest.json','./assets/icon-192.png','./assets/icon-512.png'];
const data=['data/index-rues.json','data/rues.geojson','data/arrondissements.geojson'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hdr-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
const isData=data.includes(r.url);const isShell=shell.some(p=>new URL(p,self.registration.scope).href===r.url);if(!isData&&!isShell&&r.mode!=='navigate')return;
e.respondWith((async()=>{const c=await caches.open(CACHE);try{const response=await fetch(r);if(response.ok&&isData){try{await c.put(r,response.clone())}catch{}}if(response.ok)return response;const old=await c.match(r);return old||response;}catch{ return await c.match(r)||(r.mode==='navigate'?await c.match('./index.html'):null)||Response.error();}})());});
