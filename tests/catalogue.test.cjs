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
test('no retired game files, no SWF or runtime published',()=>{for(const p of ['games','assets/bullet-heaven-2.swf','vendor/ruffle'])assert.equal(fs.existsSync(path.join(root,p)),false);const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');assert.doesNotMatch(sw,/games\/|\.swf|gamedistribution\.com/);});
