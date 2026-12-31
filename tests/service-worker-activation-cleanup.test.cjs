const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

test('shell activation claims clients even when an obsolete shell cache cannot be deleted',async()=>{
 const listeners=new Map();
 const attempted=[];
 let claimed=false;
 const caches={
  keys:async()=>[
   'openarcade-shell-three-game-library-v8',
   'openarcade-shell-three-game-library-v9',
   'openarcade-shell-three-game-library-v10',
   'openarcade-game-bullet-heaven-2-v1',
   'unrelated-origin-cache'
  ],
  delete:async name=>{
   attempted.push(name);
   if(name.endsWith('-v9'))throw new Error('simulated storage cleanup failure');
   return true;
  }
 };
 const self={
  registration:{scope:'https://example.test/OpenArcade/'},
  clients:{claim:async()=>{claimed=true;}},
  addEventListener:(name,handler)=>listeners.set(name,handler)
 };
 const source=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
 vm.runInNewContext(source,{self,caches,URL});
 const pending=[];
 listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(attempted,[
  'openarcade-shell-three-game-library-v8',
  'openarcade-shell-three-game-library-v9'
 ]);
 assert.equal(claimed,true);
});
