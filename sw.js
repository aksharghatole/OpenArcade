'use strict';
const CACHE='openarcade-shell-three-game-library-v11';
const ROOT_SHELL_CACHE=/^openarcade-shell-three-game-library-v[0-9]+$/;
const base=new URL('./',self.registration.scope);
const shell=['','index.html','style.css','catalogue.mjs','release.mjs','standalone-targets.mjs','library.mjs','play.html','player.mjs','flash-player.mjs'].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try{
  const cache=await caches.open(CACHE);
  await cache.addAll(shell);
  await self.skipWaiting();
 }catch(error){
  // This cache version belongs only to the installing worker; keep the
  // currently active shell cache intact when precaching cannot complete.
  try{await caches.delete(CACHE);}catch{}
  throw error;
 }
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().catch(()=>[]).then(keys=>Promise.all(keys.filter(key=>ROOT_SHELL_CACHE.test(key)&&key!==CACHE).map(key=>caches.delete(key).catch(()=>false)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 // Credentials in a request URL must never be treated as an ordinary shell asset.
 if(u.origin!==base.origin||u.username||u.password||!shell.includes(u.origin+u.pathname))return;
 const cachedFallback=()=>caches.open(CACHE).then(c=>c.match(u.origin+u.pathname)).then(v=>v||Response.error());
 const staysInScope=url=>{try{const finalURL=new URL(url);return finalURL.origin===base.origin&&finalURL.pathname.startsWith(base.pathname)&&!finalURL.username&&!finalURL.password;}catch{return false;}};
 event.respondWith(fetch(r).then(response=>{
  if(response.status>=500)return cachedFallback();
  // A same-origin shell URL can still redirect outside this app. Never hand
  // an escaped redirect back to a page controlled by the root worker.
  if(response.redirected&&!staysInScope(response.url))return cachedFallback();
  return response;
 }).catch(cachedFallback));
});
