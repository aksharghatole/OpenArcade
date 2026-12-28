const {test}=require('node:test');
const assert=require('node:assert/strict');

test('storage estimate reports approximate usage without claiming offline readiness',async()=>{
 const {readStorageStatus}=await import('../storage-status.mjs');
 const status=await readStorageStatus({estimate:async()=>({usage:1536,quota:4096})});
 assert.equal(status.available,true);
 assert.equal(status.usedBytes,1536);
 assert.equal(status.quotaBytes,4096);
 assert.equal(status.freeBytes,2560);
 assert.equal(status.usagePercent,38);
 assert.match(status.message,/shared with other site data/i);
 assert.match(status.message,/does not mean a game is installed offline/i);
});

test('storage estimate handles missing APIs, invalid values and browser errors',async()=>{
 const {readStorageStatus}=await import('../storage-status.mjs');
 for(const storage of [undefined,{}, {estimate:async()=>({usage:NaN,quota:4096})},{estimate:async()=>({usage:1024,quota:0})},{estimate:async()=>{throw new Error('denied');}}]){
  const status=await readStorageStatus(storage);
  assert.equal(status.available,false);
  assert.match(status.message,/estimate unavailable/i);
 }
});

test('storage estimate clamps free space when usage exceeds the reported quota',async()=>{
 const {readStorageStatus}=await import('../storage-status.mjs');
 const status=await readStorageStatus({estimate:async()=>({usage:2048,quota:1024})});
 assert.equal(status.freeBytes,0);
 assert.equal(status.usagePercent,100);
});
