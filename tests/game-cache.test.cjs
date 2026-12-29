const {test}=require('node:test');
const assert=require('node:assert/strict');

function memoryCaches(initial=[]){
 const stores=new Map(initial.map(name=>[name,new Map()]));
 return {
  stores,
  async keys(){return [...stores.keys()];},
  async open(name){if(!stores.has(name))stores.set(name,new Map());const store=stores.get(name);return {
   async put(key,value){store.set(key,value);},
   async match(key){return store.get(key);}
  };},
  async delete(name){return stores.delete(name);}
 };
}
const manifest={cacheOwner:'openarcade-game',id:'dark-room',version:'1.2.0',assets:['./games/dark-room/index.html','./games/dark-room/game.js']};
const baseURL='https://arcade.example/library/';

test('offline install caches and verifies only the manifest assets',async()=>{
 const cachesAPI=memoryCaches(['openarcade-shell-v10','openarcade-game-v1-other-game--1']);
 const fetched=[];
 const result=await import('../game-cache.mjs').then(({installGameAssets})=>installGameAssets(manifest,{
  baseURL,cachesAPI,fetcher:async url=>{fetched.push(url);return new Response('asset',{status:200});}
 }));
 assert.deepEqual(result,{cacheName:'openarcade-game-v1-dark-room--1.2.0',assetCount:2,installed:true});
 assert.equal(fetched.length,2);
 assert.equal(cachesAPI.stores.get('openarcade-shell-v10').size,0);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
 assert.equal(cachesAPI.stores.get(result.cacheName).size,2);
});

test('failed or non-successful asset fetch rolls back only that game cache',async()=>{
 const cachesAPI=memoryCaches(['openarcade-shell-v10','openarcade-game-v1-other-game--1']);
 const {installGameAssets}=await import('../game-cache.mjs');
 await assert.rejects(installGameAssets(manifest,{baseURL,cachesAPI,fetcher:async()=>new Response('missing',{status:404})}),/request failed/);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-dark-room--1.2.0'),false);
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
});

test('removal deletes only the selected game and rejects unowned cache names',async()=>{
 const cachesAPI=memoryCaches(['openarcade-shell-v10','openarcade-game-v1-dark-room--1.2.0','openarcade-game-v1-other-game--1']);
 const {removeGameAssets}=await import('../game-cache.mjs');
 assert.equal(await removeGameAssets(manifest,cachesAPI),true);
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
 await assert.rejects(removeGameAssets({...manifest,cacheOwner:'shell'},cachesAPI),/Invalid offline game manifest/);
});

test('retrying an installed version cannot destroy its existing cache',async()=>{
 const name='openarcade-game-v1-dark-room--1.2.0';
 const cachesAPI=memoryCaches([name,'openarcade-shell-v10']);
 cachesAPI.stores.get(name).set('https://arcade.example/library/games/dark-room/index.html','previous-install');
 const {installGameAssets}=await import('../game-cache.mjs');
 await assert.rejects(installGameAssets(manifest,{baseURL,cachesAPI,fetcher:async()=>new Response('replacement')}),/already cached/);
 assert.equal(cachesAPI.stores.get(name).get('https://arcade.example/library/games/dark-room/index.html'),'previous-install');
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
});

test('manifest rejects traversal, cross-origin paths and ambiguous asset URLs',async()=>{
 const {installGameAssets}=await import('../game-cache.mjs');
 const cachesAPI=memoryCaches();
 for(const assets of [['../outside.js'],['..\\outside.js'],['..\\\\outside.js'],['./../library-evil/payload.js'],['https://other.example/game.js'],['./game.js?token=x'],['./a.js','./a.js']]){
  await assert.rejects(installGameAssets({...manifest,assets},{baseURL,cachesAPI,fetcher:async()=>new Response('ok')}),/Invalid offline game manifest|escapes|unique relative paths/);
 }
 assert.equal(cachesAPI.stores.size,0);
});

test('cache namespace separates IDs from versions without delimiter collisions',async()=>{
 const {gameCacheName}=await import('../game-cache.mjs');
 const left={...manifest,id:'a-b',version:'c'};
 const right={...manifest,id:'a',version:'b-c'};
 assert.notEqual(gameCacheName(left),gameCacheName(right));
 assert.equal(gameCacheName(left),'openarcade-game-v1-a-b--c');
 assert.equal(gameCacheName(right),'openarcade-game-v1-a--b-c');
});

test('cancelling an offline install rolls back only its partial game cache',async()=>{
 const cachesAPI=memoryCaches(['openarcade-shell-v10','openarcade-game-v1-other-game--1']);
 const controller=new AbortController();
 const calls=[];
 const {installGameAssets}=await import('../game-cache.mjs');
 await assert.rejects(installGameAssets(manifest,{baseURL,cachesAPI,signal:controller.signal,fetcher:async(url,options)=>{
  calls.push({url,signal:options.signal});
  if(calls.length===2)controller.abort();
  return new Response('asset',{status:200});
 }}),error=>error.name==='AbortError');
 assert.equal(calls.length,2);
 assert.equal(calls[0].signal,controller.signal);
 assert.equal(calls[1].signal,controller.signal);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-dark-room--1.2.0'),false);
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
});

test('offline install rejects redirects outside the app origin or path and rolls back',async()=>{
 const {installGameAssets,gameCacheName}=await import('../game-cache.mjs');
 for(const finalURL of ['https://outside.example/payload.js','https://arcade.example/library-escape/payload.js']){
  const cachesAPI=memoryCaches(['openarcade-shell-v10','openarcade-game-v1-other-game--1']);
  const response=new Response('redirected asset',{status:200});
  Object.defineProperty(response,'url',{value:finalURL});
  await assert.rejects(
   installGameAssets({...manifest,assets:['./games/dark-room/game.js']},{baseURL,cachesAPI,fetcher:async()=>response}),
   /redirect escaped game origin or scope/
  );
  assert.equal(cachesAPI.stores.has(gameCacheName(manifest)),false);
  assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
  assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
 }
});

test('installer reports monotonic per-asset progress and verification completion',async()=>{
 const {installGameAssets}=await import('../game-cache.mjs');
 const cachesAPI=memoryCaches();
 const progress=[];
 await installGameAssets(manifest,{baseURL,cachesAPI,fetcher:async()=>new Response('asset',{status:200}),onProgress:event=>progress.push(event)});
 assert.deepEqual(progress.map(({phase,completedAssets,totalAssets})=>[phase,completedAssets,totalAssets]),[
  ['downloading',0,2],
  ['downloading',1,2],
  ['downloading',2,2],
  ['verifying',2,2],
  ['complete',2,2]
 ]);
 assert.equal(progress[1].assetURL,'https://arcade.example/library/games/dark-room/index.html');
 assert.equal(progress[2].assetURL,'https://arcade.example/library/games/dark-room/game.js');
});

test('progress observer errors cannot interrupt or roll back a valid install',async()=>{
 const {installGameAssets}=await import('../game-cache.mjs');
 const cachesAPI=memoryCaches();
 const result=await installGameAssets(manifest,{baseURL,cachesAPI,fetcher:async()=>new Response('asset',{status:200}),onProgress:()=>{throw new Error('view detached');}});
 assert.equal(result.installed,true);
 assert.equal(cachesAPI.stores.has(result.cacheName),true);
});

test('quota failures return actionable recovery guidance and roll back only this game',async()=>{
 const {installGameAssets,gameCacheName}=await import('../game-cache.mjs');
 const quotaError=()=>Object.assign(new Error('storage full'),{name:'QuotaExceededError',code:22});
 for(const failure of ['open','put']){
  const cachesAPI=memoryCaches(['openarcade-shell-v10','openarcade-game-v1-other-game--1']);
  if(failure==='open'){
   const open=cachesAPI.open.bind(cachesAPI);
   cachesAPI.open=async name=>{await open(name);throw quotaError();};
  }else{
   const open=cachesAPI.open.bind(cachesAPI);
   cachesAPI.open=async name=>{const cache=await open(name);return {...cache,put:async()=>{throw quotaError();}};};
  }
  await assert.rejects(
   installGameAssets(manifest,{baseURL,cachesAPI,fetcher:async()=>new Response('asset',{status:200})}),
   error=>error.name==='QuotaExceededError'&&error.code==='OFFLINE_STORAGE_QUOTA'&&/Free space or remove another offline game, then retry/.test(error.message)
  );
  assert.equal(cachesAPI.stores.has(gameCacheName(manifest)),false);
  assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
  assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
 }
});

test('quota rollback failure preserves the original actionable storage error',async()=>{
 const {installGameAssets}=await import('../game-cache.mjs');
 const cachesAPI=memoryCaches();
 const open=cachesAPI.open.bind(cachesAPI);
 cachesAPI.open=async name=>{const cache=await open(name);return {...cache,put:async()=>{throw Object.assign(new Error('full'),{name:'QuotaExceededError'});}};};
 cachesAPI.delete=async()=>{throw new Error('cleanup denied');};
 await assert.rejects(
  installGameAssets(manifest,{baseURL,cachesAPI,fetcher:async()=>new Response('asset',{status:200})}),
  error=>error.code==='OFFLINE_STORAGE_QUOTA'&&error.cause?.name==='QuotaExceededError'
 );
});


test('offline update keeps the previous version until the replacement is fully verified',async()=>{
 const previous={...manifest,version:'1.1.0'};
 const next={...manifest,version:'1.2.0'};
 const oldName='openarcade-game-v1-dark-room--1.1.0';
 const cachesAPI=memoryCaches([oldName,'openarcade-shell-v10','openarcade-game-v1-other-game--1']);
 cachesAPI.stores.get(oldName).set('https://arcade.example/library/games/dark-room/index.html','known-good');
 const {updateGameAssets,gameCacheName}=await import('../game-cache.mjs');
 const result=await updateGameAssets(previous,next,{baseURL,cachesAPI,fetcher:async()=>{
  assert.equal(cachesAPI.stores.has(oldName),true,'old version remains available during download');
  return new Response('replacement',{status:200});
 }});
 assert.equal(result.installed,true);
 assert.equal(result.previousCacheRemoved,true);
 assert.equal(result.cleanupPending,false);
 assert.equal(cachesAPI.stores.has(oldName),false);
 assert.equal(cachesAPI.stores.has(gameCacheName(next)),true);
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
});

test('failed offline update preserves the previous version and rolls back only the replacement',async()=>{
 const previous={...manifest,version:'1.1.0'};
 const next={...manifest,version:'1.2.0'};
 const oldName='openarcade-game-v1-dark-room--1.1.0';
 const cachesAPI=memoryCaches([oldName,'openarcade-shell-v10','openarcade-game-v1-other-game--1']);
 cachesAPI.stores.get(oldName).set('https://arcade.example/library/games/dark-room/index.html','known-good');
 const {updateGameAssets,gameCacheName}=await import('../game-cache.mjs');
 let calls=0;
 await assert.rejects(updateGameAssets(previous,next,{baseURL,cachesAPI,fetcher:async()=>{
  calls++;
  return calls===1?new Response('replacement',{status:200}):new Response('missing',{status:503});
 }}),/request failed/);
 assert.equal(cachesAPI.stores.get(oldName).get('https://arcade.example/library/games/dark-room/index.html'),'known-good');
 assert.equal(cachesAPI.stores.has(oldName),true);
 assert.equal(cachesAPI.stores.has(gameCacheName(next)),false);
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
 assert.equal(cachesAPI.stores.has('openarcade-game-v1-other-game--1'),true);
});

test('offline update rejects cross-game and same-version replacements before touching caches',async()=>{
 const {updateGameAssets}=await import('../game-cache.mjs');
 const cachesAPI=memoryCaches(['openarcade-game-v1-dark-room--1.1.0']);
 const previous={...manifest,version:'1.1.0'};
 await assert.rejects(updateGameAssets(previous,{...manifest,id:'another-game',version:'1.2.0'},{baseURL,cachesAPI,fetcher:async()=>new Response('asset')}),/same game/);
 await assert.rejects(updateGameAssets(previous,previous,{baseURL,cachesAPI,fetcher:async()=>new Response('asset')}),/different version/);
 assert.deepEqual([...cachesAPI.stores.keys()],['openarcade-game-v1-dark-room--1.1.0']);
});


test('offline update reports deferred cleanup without discarding either valid version',async()=>{
 const previous={...manifest,version:'1.1.0'};
 const next={...manifest,version:'1.2.0'};
 const oldName='openarcade-game-v1-dark-room--1.1.0';
 const cachesAPI=memoryCaches([oldName,'openarcade-shell-v10']);
 const remove=cachesAPI.delete.bind(cachesAPI);
 cachesAPI.delete=async name=>{if(name===oldName)throw new Error('storage temporarily unavailable');return remove(name);};
 const {updateGameAssets,gameCacheName}=await import('../game-cache.mjs');
 const result=await updateGameAssets(previous,next,{baseURL,cachesAPI,fetcher:async()=>new Response('replacement',{status:200})});
 assert.equal(result.installed,true);
 assert.equal(result.previousCacheRemoved,false);
 assert.equal(result.cleanupPending,true);
 assert.equal(cachesAPI.stores.has(oldName),true);
 assert.equal(cachesAPI.stores.has(gameCacheName(next)),true);
 assert.equal(cachesAPI.stores.has('openarcade-shell-v10'),true);
});
