'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

test('root worker activation deletes only obsolete root shell cache versions',async()=>{
 const deleted=[];
 let claimed=false;
 const listeners=new Map();
 const cacheNames=[
  'openarcade-shell-three-game-library-v9',
  'openarcade-shell-three-game-library-v10',
  'openarcade-shell-game-wesnoth-v1',
  'openarcade-shell-preview-v1',
  'openarcade-game-bullet-heaven-2-v1',
  'unrelated-origin-cache'
 ];
 const self={
  registration:{scope:'https://example.test/OpenArcade/'},
  clients:{claim:async()=>{claimed=true;}},
  addEventListener:(name,handler)=>listeners.set(name,handler)
 };
 const caches={
  keys:async()=>cacheNames,
  delete:async name=>{deleted.push(name);return true;},
  open:async()=>({addAll:async()=>{},match:async()=>null})
 };
 const source=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
 vm.runInNewContext(source,{self,caches,URL,fetch:async()=>{throw new Error('offline');},Response:{error:()=>({type:'error'})}});
 const pending=[];
 listeners.get('activate')({waitUntil:promise=>pending.push(promise)});
 await Promise.all(pending);
 assert.deepEqual(deleted,['openarcade-shell-three-game-library-v9']);
 assert.equal(claimed,true);
});
