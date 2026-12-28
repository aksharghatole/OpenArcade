const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const root=path.join(__dirname,'..');
test('exactly three owner-selected titles, gated in source',async()=>{
 const {games,getGame}=await import('../catalogue.mjs');const {release,isAvailable}=await import('../release.mjs');
 assert.deepEqual(games.map(g=>g.id),['bullet-heaven-2','wesnoth','speed-dreams']);
 assert.equal(getGame('bullet-heaven-2').kind,'flash');
 for(const id of ['wesnoth','speed-dreams']){assert.equal(getGame(id).kind,'wasm');assert.ok(getGame(id).developmentStatus);assert.equal(isAvailable(getGame(id)),false);}
 assert.equal(games.filter(isAvailable).length,1);
 for(const id of ['fireboy-watergirl-forest','scp','cdda','cataclysm-dda'])assert.equal(getGame(id),undefined);
 assert.equal(isAvailable(undefined),false);const {standaloneTargets,standaloneURL}=await import('../standalone-targets.mjs');assert.deepEqual(Object.keys(standaloneTargets),games.map(g=>g.id));for(const g of games){assert.equal(standaloneURL(g),g.id==='bullet-heaven-2'?'https://aksharghatole.github.io/BulletHeaven2/':null);assert.equal(new URL(standaloneTargets[g.id].url).origin,'https://aksharghatole.github.io');}assert.equal(standaloneURL({id:'__proto__'}),null);
 assert.equal(release.bulletHeavenVerified,false);assert.equal(release.bulletHeavenPreview,false);
});
test('public shell has no retired titles or distributor route',()=>{
 for(const p of ['index.html','catalogue.mjs','library.mjs','player.mjs','release.mjs'])assert.doesNotMatch(fs.readFileSync(path.join(root,p),'utf8'),/fireboy|watergirl|gamedistribution|containment breach|cataclysm/i);
 assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'),/id="games"/);
});
test('no retired game files, no SWF or runtime published',()=>{for(const p of ['games','assets/bullet-heaven-2.swf','vendor/ruffle'])assert.equal(fs.existsSync(path.join(root,p)),false);const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');assert.equal(sw.includes('games/'),false);assert.equal(sw.includes('.swf'),false);assert.equal(sw.includes('gamedistribution.com'),false);});

const vm = require('node:vm');

async function loadRootServiceWorker({cacheNames = [], cachedResponse = null, fetchImpl = async () => { throw new Error('offline'); }, localStorageAPI = {}, indexedDBAPI = {}} = {}) {
 const listeners = new Map();
 const deleted = [];
 const matched = [];
 let claimed = false;
 const self = {
  registration: {scope: 'https://example.test/OpenArcade/'},
  clients: {claim: async () => { claimed = true; }},
  addEventListener: (name, handler) => listeners.set(name, handler)
 };
 const caches = {
  keys: async () => [...cacheNames],
  delete: async name => { deleted.push(name); return true; },
  open: async name => ({
   addAll: async () => {},
   match: async url => { matched.push({name, url}); return cachedResponse; }
  })
 };
 const source = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
 vm.runInNewContext(source, {self, caches, URL, fetch: fetchImpl, localStorage: localStorageAPI, indexedDB: indexedDBAPI, Response: {error: () => ({type: 'error'})}});
 return {listeners, deleted, matched, get claimed(){return claimed;}};
}

test('root worker activation removes only obsolete shell caches',async()=>{
 const worker=await loadRootServiceWorker({cacheNames:[
  'openarcade-shell-three-game-library-v9',
  'openarcade-shell-three-game-library-v10',
  'openarcade-game-bullet-heaven-2-v1',
  'unrelated-origin-cache'
 ]});
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v9']);
 assert.equal(worker.claimed,true);
});

test('shell cache rotation preserves per-game caches, saved progress and favorites',async()=>{
 const storageCalls=[];
 const localStorageAPI={
  clear(){storageCalls.push('localStorage.clear');},
  removeItem(key){storageCalls.push('localStorage.removeItem:'+key);}
 };
 const indexedDBAPI={
  deleteDatabase(name){storageCalls.push('indexedDB.deleteDatabase:'+name);}
 };
 const worker=await loadRootServiceWorker({
  cacheNames:[
   'openarcade-shell-three-game-library-v9',
   'openarcade-shell-three-game-library-v10',
   'openarcade-game-v1-bullet-heaven-2--1',
   'openarcade-game-v1-wesnoth--1'
  ],
  localStorageAPI,
  indexedDBAPI
 });
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v9']);
 assert.deepEqual(storageCalls,[]);
});

test('missing nested game navigations are not answered with the catalogue shell',async()=>{
 const worker=await loadRootServiceWorker();
 const fetchHandler=worker.listeners.get('fetch');
 let intercepted=false;
 fetchHandler({
  request:{method:'GET',url:'https://example.test/OpenArcade/games/missing/index.html'},
  respondWith:()=>{intercepted=true;}
 });
 assert.equal(intercepted,false);
});

test('offline shell fallback matches cached path when request has a query string',async()=>{
 const cachedResponse={from:'shell-cache'};
 const worker=await loadRootServiceWorker({cachedResponse});
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/index.html?theme=dark'},
  respondWith:promise=>{response=promise;}
 });
 assert.equal(await response,cachedResponse);
 assert.deepEqual(worker.matched,[{
  name:'openarcade-shell-three-game-library-v10',
  url:'https://example.test/OpenArcade/index.html'
 }]);
});

test('offline shell fallback fails closed when a required cached asset is missing',async()=>{
 const worker=await loadRootServiceWorker();
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
  respondWith:promise=>{response=promise;}
 });
 assert.deepEqual(await response,{type:'error'});
 assert.deepEqual(worker.matched,[{
  name:'openarcade-shell-three-game-library-v10',
  url:'https://example.test/OpenArcade/style.css'
 }]);
});

test('server errors fall back to the cached shell asset',async()=>{
 const cachedResponse={from:'shell-cache'};
 const worker=await loadRootServiceWorker({
  cachedResponse,
  fetchImpl:async()=>({status:503,from:'server'})
 });
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
  respondWith:promise=>{response=promise;}
 });
 assert.equal(await response,cachedResponse);
 assert.deepEqual(worker.matched,[{
  name:'openarcade-shell-three-game-library-v10',
  url:'https://example.test/OpenArcade/style.css'
 }]);
});

test('client errors remain visible instead of being masked by stale shell assets',async()=>{
 const notFound={status:404,from:'server'};
 const worker=await loadRootServiceWorker({
  cachedResponse:{from:'stale-shell'},
  fetchImpl:async()=>notFound
 });
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
  respondWith:promise=>{response=promise;}
 });
 assert.equal(await response,notFound);
 assert.deepEqual(worker.matched,[]);
});


test('root worker does not intercept non-GET requests or external origins',async()=>{
 const worker=await loadRootServiceWorker({cachedResponse:{from:'shell-cache'}});
 const fetchHandler=worker.listeners.get('fetch');
 for(const request of [
  {method:'POST',url:'https://example.test/OpenArcade/index.html'},
  {method:'GET',url:'https://outside.example/OpenArcade/index.html'},
  {method:'GET',url:'https://example.test/elsewhere/index.html'}
 ]){
  let intercepted=false;
  fetchHandler({request,respondWith:()=>{intercepted=true;}});
  assert.equal(intercepted,false,request.method+' '+request.url+' must bypass the root shell cache');
 }
});

test('root worker fails closed when a shell asset redirects outside the app scope',async()=>{
 for(const finalURL of [
  'https://outside.example/OpenArcade/style.css',
  'https://example.test/another-app/style.css',
  'not a valid URL'
 ]){
  const worker=await loadRootServiceWorker({
   fetchImpl:async()=>({status:200,redirected:true,url:finalURL})
  });
  let response;
  worker.listeners.get('fetch')({
   request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
   respondWith:promise=>{response=promise;}
  });
  assert.deepEqual(await response,{type:'error'},finalURL);
 }
});

test('root worker allows redirects that remain inside the app scope',async()=>{
 const redirected={status:200,redirected:true,url:'https://example.test/OpenArcade/assets/style.css'};
 const worker=await loadRootServiceWorker({fetchImpl:async()=>redirected});
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
  respondWith:promise=>{response=promise;}
 });
 assert.equal(await response,redirected);
});

test('root worker rejects credential-bearing and normalized traversal redirects',async()=>{
 for(const finalURL of [
  'https://user:password@example.test/OpenArcade/assets/style.css',
  'https://example.test/OpenArcade/%2e%2e/private/style.css',
  'https://example.test/OpenArcade/%2E%2E/private/style.css'
 ]){
  const worker=await loadRootServiceWorker({
   fetchImpl:async()=>({status:200,redirected:true,url:finalURL})
  });
  let response;
  worker.listeners.get('fetch')({
   request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
   respondWith:promise=>{response=promise;}
  });
  assert.deepEqual(await response,{type:'error'},finalURL);
 }
});

test('root worker uses the cached shell asset after an escaped redirect',async()=>{
 const cachedResponse={from:'shell-cache'};
 const worker=await loadRootServiceWorker({
  cachedResponse,
  fetchImpl:async()=>({
   status:200,
   redirected:true,
   url:'https://example.test/private/style.css'
  })
 });
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/style.css'},
  respondWith:promise=>{response=promise;}
 });
 assert.equal(await response,cachedResponse);
 assert.deepEqual(worker.matched,[{
  name:'openarcade-shell-three-game-library-v10',
  url:'https://example.test/OpenArcade/style.css'
 }]);
});


test('browser storage estimate is truthful and does not imply offline readiness',async()=>{
 const {readStorageStatus}=await import('../storage-status.mjs');
 const status=await readStorageStatus({estimate:async()=>({usage:1536,quota:4096})});
 assert.equal(status.available,true);assert.equal(status.usedBytes,1536);assert.equal(status.quotaBytes,4096);assert.equal(status.freeBytes,2560);assert.equal(status.usagePercent,38);
 assert.match(status.message,/shared with other site data/i);assert.match(status.message,/does not mean a game is installed offline/i);
});

test('browser storage estimate handles unavailable, invalid and rejected estimates',async()=>{
 const {readStorageStatus}=await import('../storage-status.mjs');
 for(const storage of [undefined,{}, {estimate:async()=>({usage:NaN,quota:4096})},{estimate:async()=>({usage:1024,quota:0})},{estimate:async()=>{throw new Error('denied');}}]){
  const status=await readStorageStatus(storage);assert.equal(status.available,false);assert.match(status.message,/estimate unavailable/i);
 }
});

test('browser storage estimate clamps free space when usage exceeds quota',async()=>{
 const {readStorageStatus}=await import('../storage-status.mjs');
 const status=await readStorageStatus({estimate:async()=>({usage:2048,quota:1024})});
 assert.equal(status.freeBytes,0);assert.equal(status.usagePercent,100);
});


test('storage estimate refreshes when the page returns and ignores hidden-tab changes',async()=>{
 const {watchStorageStatus}=await import('../storage-status.mjs');
 const pageListeners=new Map(),documentListeners=new Map(),updates=[];
 const target={addEventListener:(name,fn)=>pageListeners.set(name,fn),removeEventListener:name=>pageListeners.delete(name)};
 const document={visibilityState:'visible',addEventListener:(name,fn)=>documentListeners.set(name,fn),removeEventListener:name=>documentListeners.delete(name)};
 let calls=0;
 const storage={estimate:async()=>({usage:++calls*1024,quota:8192})};
 const stop=watchStorageStatus(status=>updates.push(status.usedBytes),{target,document,storage});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,1);assert.deepEqual(updates,[1024]);
 pageListeners.get('pageshow')();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,2);assert.deepEqual(updates,[1024,2048]);
 document.visibilityState='hidden';documentListeners.get('visibilitychange')();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,2);
 document.visibilityState='visible';documentListeners.get('visibilitychange')();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,3);assert.deepEqual(updates,[1024,2048,3072]);
 stop();assert.equal(pageListeners.size,0);assert.equal(documentListeners.size,0);
 pageListeners.get('pageshow')?.();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,3);
});

test('a slow stale storage estimate cannot overwrite a newer page-resume estimate',async()=>{
 const {watchStorageStatus}=await import('../storage-status.mjs');
 const listeners=new Map(),updates=[],pending=[];
 const target={addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)};
 const storage={estimate:()=>new Promise(resolve=>pending.push(resolve))};
 const stop=watchStorageStatus(status=>updates.push(status.usedBytes),{target,document:null,storage});
 listeners.get('pageshow')();
 assert.equal(pending.length,2);
 pending[1]({usage:2048,quota:4096});
 await new Promise(resolve=>setImmediate(resolve));
 pending[0]({usage:1024,quota:4096});
 await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(updates,[2048]);
 stop();
});
