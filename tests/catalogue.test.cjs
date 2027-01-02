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

async function loadRootServiceWorker({cacheNames = [], cacheKeysError = null, cacheDeleteFailures = [], cacheDeleteFalse = [], cacheOpenError = null, cacheAddAllError = null, cachedResponse = null, fetchImpl = async () => { throw new Error('offline'); }, localStorageAPI = {}, indexedDBAPI = {}} = {}) {
 const listeners = new Map();
 const deleted = [];
 const matched = [];
 const lifecycle = [];
 let claimed = false;
 let skippedWaiting = false;
 const self = {
  registration: {scope: 'https://example.test/OpenArcade/'},
  clients: {claim: async () => { claimed = true; }},
  skipWaiting: async () => { lifecycle.push('skipWaiting'); skippedWaiting = true; },
  addEventListener: (name, handler) => listeners.set(name, handler)
 };
 const caches = {
  keys: async () => { if (cacheKeysError) throw cacheKeysError; return [...cacheNames]; },
  delete: async name => { deleted.push(name); if (cacheDeleteFailures.includes(name)) throw new Error('simulated cache deletion failure: '+name); return !cacheDeleteFalse.includes(name); },
  open: async name => {
   if (cacheOpenError) throw cacheOpenError;
   return {
    addAll: async () => { lifecycle.push('addAll'); if (cacheAddAllError) throw cacheAddAllError; },
    match: async url => { matched.push({name, url}); return cachedResponse; }
   };
  }
 };
 const source = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
 vm.runInNewContext(source, {self, caches, URL, fetch: fetchImpl, localStorage: localStorageAPI, indexedDB: indexedDBAPI, Response: {error: () => ({type: 'error'})}});
 return {listeners, deleted, matched, lifecycle, get claimed(){return claimed;}, get skippedWaiting(){return skippedWaiting;}};
}


test('root worker removes an incomplete new shell cache when precaching fails',async()=>{
 const worker=await loadRootServiceWorker({cacheAddAllError:new Error('simulated shell precache failure')});
 const pending=[];
 worker.listeners.get('install')({waitUntil:promise=>pending.push(promise)});
 await assert.rejects(Promise.all(pending),/simulated shell precache failure/);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v11']);
 assert.deepEqual(worker.lifecycle,['addAll']);
 assert.equal(worker.skippedWaiting,false);
});

test('root worker preserves the precache error when incomplete-cache cleanup also fails',async()=>{
 const worker=await loadRootServiceWorker({
  cacheAddAllError:new Error('original shell precache failure'),
  cacheDeleteFailures:['openarcade-shell-three-game-library-v11']
 });
 const pending=[];
 worker.listeners.get('install')({waitUntil:promise=>pending.push(promise)});
 await assert.rejects(Promise.all(pending),/original shell precache failure/);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v11']);
 assert.equal(worker.skippedWaiting,false);
});

test('root worker cleans up the new shell cache when opening it fails',async()=>{
 const worker=await loadRootServiceWorker({
  cacheOpenError:new Error('simulated shell cache open failure'),
  cacheDeleteFailures:['openarcade-shell-three-game-library-v11']
 });
 const pending=[];
 worker.listeners.get('install')({waitUntil:promise=>pending.push(promise)});
 await assert.rejects(Promise.all(pending),/simulated shell cache open failure/);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v11']);
 assert.deepEqual(worker.lifecycle,[]);
 assert.equal(worker.skippedWaiting,false);
});

test('root worker activates only after every shell asset is precached',async()=>{
 const worker=await loadRootServiceWorker();
 const pending=[];
 worker.listeners.get('install')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.lifecycle,['addAll','skipWaiting']);
 assert.equal(worker.skippedWaiting,true);
});

test('root worker activation removes only obsolete shell caches',async()=>{
 const worker=await loadRootServiceWorker({cacheNames:[
  'openarcade-shell-three-game-library-v9',
  'openarcade-shell-three-game-library-v10',
  'openarcade-shell-three-game-library-v11',
  'openarcade-game-bullet-heaven-2-v1',
  'unrelated-origin-cache'
 ]});
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v9','openarcade-shell-three-game-library-v10']);
 assert.equal(worker.claimed,true);
});

test('root worker activation claims clients when cache enumeration fails',async()=>{
 const worker=await loadRootServiceWorker({cacheKeysError:new Error('simulated CacheStorage enumeration failure')});
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,[]);
 assert.equal(worker.claimed,true);
});

test('root worker continues deleting other obsolete shell caches when one deletion fails',async()=>{
 const failed='openarcade-shell-three-game-library-v8';
 const succeeded='openarcade-shell-three-game-library-v9';
 const worker=await loadRootServiceWorker({
  cacheNames:[failed,succeeded,'openarcade-shell-three-game-library-v11','openarcade-game-bullet-heaven-2-v1'],
  cacheDeleteFailures:[failed]
 });
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,[failed,succeeded]);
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
  'openarcade-shell-three-game-library-v11',
   'openarcade-game-v1-bullet-heaven-2--1',
   'openarcade-game-v1-wesnoth--1'
  ],
  localStorageAPI,
  indexedDBAPI
 });
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,['openarcade-shell-three-game-library-v9','openarcade-shell-three-game-library-v10']);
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
  name:'openarcade-shell-three-game-library-v11',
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
  name:'openarcade-shell-three-game-library-v11',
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
  name:'openarcade-shell-three-game-library-v11',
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
  name:'openarcade-shell-three-game-library-v11',
  url:'https://example.test/OpenArcade/style.css'
 }]);
});

test('root worker never intercepts credential-bearing shell requests',async()=>{
 const worker=await loadRootServiceWorker();
 for(const url of [
  'https://user:secret@example.test/OpenArcade/index.html',
  'https://example.test/OpenArcade/index.html'
 ]){
  let intercepted=false;
  worker.listeners.get('fetch')({
   request:{method:'GET',url},
   respondWith:()=>{intercepted=true;}
  });
  assert.equal(intercepted,url.includes('user:secret')?false:true,url);
 }
});

test('root worker tolerates obsolete cache disappearing before deletion',async()=>{
 const vanished='openarcade-shell-three-game-library-v8';
 const remaining='openarcade-shell-three-game-library-v9';
 const worker=await loadRootServiceWorker({
  cacheNames:[vanished,remaining,'openarcade-shell-three-game-library-v11'],
  cacheDeleteFalse:[vanished]
 });
 const pending=[];
 worker.listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(worker.deleted,[vanished,remaining]);
 assert.equal(worker.claimed,true);
});


test('offline network failures fall back to the cached shell asset',async()=>{
 const cachedResponse={from:'shell-cache-after-network-failure'};
 let fetchCalls=0;
 const worker=await loadRootServiceWorker({
  cachedResponse,
  fetchImpl:async()=>{
   fetchCalls++;
   throw new TypeError('simulated network connection loss');
  }
 });
 let response;
 worker.listeners.get('fetch')({
  request:{method:'GET',url:'https://example.test/OpenArcade/catalogue.mjs'},
  respondWith:promise=>{response=promise;}
 });
 assert.equal(await response,cachedResponse);
 assert.equal(fetchCalls,1);
 assert.deepEqual(worker.matched,[{
  name:'openarcade-shell-three-game-library-v11',
  url:'https://example.test/OpenArcade/catalogue.mjs'
 }]);
});
