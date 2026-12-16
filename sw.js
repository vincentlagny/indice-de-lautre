"use strict";
const PREFIX="indice-de-lautre-";
const CACHE=PREFIX+"v1.1-002";
const ROOT=new URL("./",self.location.href);
const FILES=["./","index.html","manifest.webmanifest","cases/east-river-data.js","cases/east-river.js","cases/northglass-data.js","cases/northglass-visuals.js","cases/northglass.js","assets/brooklyn.jpg","assets/bennett.jpg","assets/carter.jpg","assets/morgan.jpg","assets/icon-180.png","assets/icon-192.png","assets/icon-512.png"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(new URL(path,ROOT),{cache:"reload"}))))));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",event=>{const req=event.request,u=new URL(req.url);if(req.method!=="GET"||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;if(req.mode==="navigate"){event.respondWith((async()=>{const cached=await caches.match(new URL("index.html",ROOT),{cacheName:CACHE});if(cached)return cached;try{return await fetch(req)}catch(e){return new Response("Connexion indisponible. Rechargez le jeu une première fois en ligne.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}})}})());return}if(FILES.some(path=>new URL(path,ROOT).pathname===u.pathname)){event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req,{ignoreSearch:true});if(cached)return cached;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res})())}});
