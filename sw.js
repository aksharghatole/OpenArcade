'use strict';
const CACHE='openarcade-shell-three-game-library-v10';
const ROOT_SHELL_CACHE=/^openarcade-shell-three-game-library-v[0-9]+$/;
const base=new URL('./',self.registration.scope);
const shell=['','index.html','style.css','catalogue.mjs','release.mjs','standalone-targets.mjs','library.mjs','play.html','player.mjs','flash-player.mjs'].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>ROOT_SHELL_CACHE.test(key)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==base.origin||!shell.includes(u.origin+u.pathname))return;
 const cachedFallback=()=>caches.open(CACHE).then(c=>c.match(u.origin+u.pathname)).then(v=>v||Response.error());
 event.respondWith(fetch(r).then(response=>response.status>=500?cachedFallback():response).catch(cachedFallback));
});
