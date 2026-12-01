const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const root=require('node:path').join(__dirname,'..');
const read=p=>fs.readFileSync(require('node:path').join(root,p),'utf8');
test('reset has no playable games or legacy launchers',()=>{
 const html=read('index.html');
 assert.match(html,/0 PLAYABLE GAMES/);
 assert.match(html,/SCP: Containment Breach/);
 assert.match(html,/NOT PLAYABLE YET/);
 assert.doesNotMatch(html,/games\/|class="play"|<iframe/i);
 assert.equal(fs.existsSync(require('node:path').join(root,'games')),false);
});
test('offline shell excludes retired game paths',()=>{
 const worker=read('sw.js');
 assert.match(worker,/openarcade-shell-curated-reset-v1/);
 assert.doesNotMatch(worker,/games\//);
});
