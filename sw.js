'use strict';
const CACHE='openarcade-shell-curated-reset-v1';
const base=new URL('./',self.registration.scope);
const shell=['','index.html'].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('openarcade-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET'||r.mode!=='navigate')return;
 const u=new URL(r.url);if(u.origin!==base.origin||!shell.includes(u.origin+u.pathname))return;
 event.respondWith(fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('index.html',base).href)).then(v=>v||Response.error())));
});
