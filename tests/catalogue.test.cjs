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
test('no retired game files, no SWF or runtime published',()=>{for(const p of ['games','assets/bullet-heaven-2.swf','vendor/ruffle'])assert.equal(fs.existsSync(path.join(root,p)),false);const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');assert.doesNotMatch(sw,/games\\/|\\.swf|gamedistribution\\.com/);});

test('offline status never claims an unmanifested or external candidate is installed',async()=>{
 const {getOfflineStatus}=await import('../offline-status.mjs');
 let touched=false;
 const cacheStorage={keys:async()=>{touched=true;return ['openarcade-game-wesnoth-v1'];},open:async()=>{touched=true;return {match:async()=>({ok:true})};}};
 assert.deepEqual(await getOfflineStatus({id:'wesnoth',kind:'wasm'},{cacheStorage}),{state:'unavailable',label:'Offline unavailable'});
 assert.equal(touched,false);
});
test('offline status requires a valid game-owned cache and same-scope asset manifest',async()=>{
 const {getOfflineStatus}=await import('../offline-status.mjs');
 const baseURL='https://arcade.test/OpenArcade/';
 const game={id:'dark-room',offline:{cacheName:'openarcade-game-dark-room-v1',assets:['games/dark-room/index.html','games/dark-room/main.js']}};
 const cacheStorage={keys:async()=>[game.offline.cacheName],open:async()=>({match:async()=>({ok:true})})};
 assert.deepEqual(await getOfflineStatus({...game,offline:{...game.offline,cacheName:'openarcade-shell-v1'}},{cacheStorage,baseURL}),{state:'invalid-manifest',label:'Offline package invalid'});
 assert.deepEqual(await getOfflineStatus({...game,offline:{...game.offline,assets:['https://third-party.example/game.js']}},{cacheStorage,baseURL}),{state:'invalid-manifest',label:'Offline package invalid'});
 assert.deepEqual(await getOfflineStatus({...game,offline:{...game.offline,assets:[]}},{cacheStorage,baseURL}),{state:'invalid-manifest',label:'Offline package invalid'});
});
test('offline readiness uses the browser CacheStorage keys API and every successful cached asset',async()=>{
 const {getOfflineStatus}=await import('../offline-status.mjs');
 const baseURL='https://arcade.test/OpenArcade/';
 const game={id:'dark-room',offline:{cacheName:'openarcade-game-dark-room-v1',assets:['games/dark-room/index.html','games/dark-room/main.js']}};
 const urls=game.offline.assets.map(asset=>new URL(asset,baseURL).href);
 const storage=present=>({keys:async()=>[game.offline.cacheName],open:async()=>({match:async url=>present.has(url)?{ok:true}:undefined})});
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage:storage(new Set(urls)),baseURL}),{state:'installed',label:'Available offline'});
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage:storage(new Set([urls[0]])),baseURL}),{state:'incomplete',label:'Offline files incomplete (1/2)'});
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage:storage(new Set()),baseURL}),{state:'not-installed',label:'Not installed offline'});
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage:{keys:async()=>[],open:async()=>({match:async()=>({ok:true})})},baseURL}),{state:'not-installed',label:'Not installed offline'});
});
test('cached HTTP error responses never count as installed offline assets',async()=>{
 const {getOfflineStatus}=await import('../offline-status.mjs');
 const baseURL='https://arcade.test/OpenArcade/';
 const game={id:'dark-room',offline:{cacheName:'openarcade-game-dark-room-v1',assets:['games/dark-room/index.html','games/dark-room/main.js']}};
 const cacheStorage={keys:async()=>[game.offline.cacheName],open:async()=>({match:async url=>url.endsWith('index.html')?{ok:true,status:200}:{ok:false,status:404}})};
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage,baseURL}),{state:'incomplete',label:'Offline files incomplete (1/2)'});
});
test('offline storage errors are reported without claiming installation',async()=>{
 const {getOfflineStatus}=await import('../offline-status.mjs');
 const game={id:'dark-room',offline:{cacheName:'openarcade-game-dark-room-v1',assets:['games/dark-room/index.html']}};
 const cacheStorage={keys:async()=>{throw new Error('quota unavailable');},open:async()=>({match:async()=>({ok:true})})};
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage,baseURL:'https://arcade.test/OpenArcade/'}),{state:'storage-error',label:'Offline storage could not be checked'});
 assert.deepEqual(await getOfflineStatus(game,{cacheStorage:null,baseURL:'https://arcade.test/OpenArcade/'}),{state:'unsupported',label:'Offline status unavailable'});
});
