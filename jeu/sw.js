// Garde le jeu sur l'appareil : jouable sans internet après un premier chargement complet.
// Changer VILLE seulement quand ville.bin ou les images de démarrage changent.
const VILLE='lvo-ville-1',PAGE='lvo-page',GROS=/\/(ville\.bin|ecran\/m\d+\.webp)$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('lvo-')&&k!==VILLE&&k!==PAGE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const cle=u.origin+u.pathname;
 if(GROS.test(u.pathname))e.respondWith(caches.open(VILLE).then(async c=>await c.match(cle)||fetch(e.request)));
 else e.respondWith((async()=>{const c=await caches.open(PAGE);try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)e.waitUntil(c.put(cle,r.clone()));return r}catch(x){const r=await c.match(cle);if(r)return r;throw x}})())});
self.addEventListener('message',e=>{if(e.data!=='garde')return;e.waitUntil((async()=>{let ok=true;try{const v=await caches.open(VILLE),p=await caches.open(PAGE),b=self.registration.scope;for(const f of['ville.bin',...Array.from({length:11},(_,i)=>`ecran/m${i}.webp`)])if(!await v.match(b+f))await v.add(b+f);for(const f of['','jeu.js','manifest.webmanifest','icone-192.png'])if(!await p.match(b+f))await p.add(b+f)}catch(x){ok=false}e.source?.postMessage({garde:ok})})())});
