const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const root=path.join(__dirname,'..');
test('eight approved entries, all gated',async()=>{
 const {games,getGame,gameURL}=await import('../catalogue.mjs');const {release,isAvailable}=await import('../release.mjs');
 assert.equal(games.length,8);assert.equal(new Set(games.map(g=>g.id)).size,8);
 assert.equal(games.filter(g=>g.kind==='gd').length,7);assert.equal(new Set(games.filter(g=>g.kind==='gd').map(g=>g.providerId)).size,7);
 assert.equal(getGame('bullet-heaven-2').kind,'flash');assert.equal(games.filter(isAvailable).length,0);
 for(const g of games.filter(g=>g.kind==='gd')){assert.match(g.providerId,/^[0-9a-f]{32}$/);assert.throws(()=>gameURL(g,'https://example.com/play.html?game='+g.id));const u=new URL(gameURL(g,'https://example.com/play.html?game='+g.id,true));assert.equal(u.origin,'https://html5.gamedistribution.com');assert.equal(u.pathname,'/'+g.providerId+'/');assert.equal(u.searchParams.get('gd_sdk_referrer_url'),'https://example.com/play.html?game='+g.id);}
 assert.throws(()=>gameURL(getGame('bullet-heaven-2'),'https://example.com/',true));assert.throws(()=>gameURL(games[0],'http://example.com/',true));
 assert.equal(release.gameDistributionApproved,false);assert.equal(release.bulletHeavenVerified,false);assert.equal(release.bulletHeavenPreview,false);
});
test('no retired game files, no SWF or runtime published',()=>{for(const p of ['games','assets/bullet-heaven-2.swf','vendor/ruffle'])assert.equal(fs.existsSync(path.join(root,p)),false);const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');assert.doesNotMatch(sw,/games\/|\.swf|gamedistribution\.com/);});
