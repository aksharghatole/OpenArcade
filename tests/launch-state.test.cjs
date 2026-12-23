const {test}=require('node:test');
const assert=require('node:assert/strict');
const {games,getGame}=await import('../catalogue.mjs');
const {launchState}=await import('../launch-state.mjs');

test('launch state distinguishes unknown, development, preview and verified external destinations',()=>{
  assert.equal(launchState(undefined).kind,'unknown');
  assert.equal(launchState(getGame('wesnoth')).kind,'development');
  assert.equal(launchState(getGame('speed-dreams')).kind,'development');
  assert.equal(launchState(getGame('bullet-heaven-2')).kind,'external');
  assert.match(launchState(getGame('bullet-heaven-2')).message,/offline availability is not guaranteed/i);
  assert.equal(launchState(getGame('bullet-heaven-2'),false).kind,'offline');
  assert.match(launchState(getGame('bullet-heaven-2'),false).message,/offline installation is not verified/i);
});
test('launch states never make an unapproved or unavailable target playable',()=>{
  for(const id of ['fireboy-watergirl-forest','scp','cdda','cataclysm-dda','__proto__','constructor']) {
    assert.equal(launchState(getGame(id)).kind,'unknown');
  }
  assert.deepEqual(games.map(g=>launchState(g).kind),['external','development','development']);
});
