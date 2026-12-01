const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const base='http://127.0.0.1:8000/candidate-bh2/';
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1100,height:850}});
 const responses=[],errors=[],external=[],consoleErrors=[];
 fs.mkdirSync('bh2-evidence',{recursive:true});
 page.on('response',r=>responses.push({url:r.url(),status:r.status()}));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 await page.route('**/*',route=>{if(route.request().url().startsWith('http://127.0.0.1:8000/'))return route.continue();external.push(route.request().url());return route.abort();});
 try{
  await page.goto(base,{waitUntil:'load'});
  await page.getByRole('button',{name:'Start preview'}).click();
  await page.waitForFunction(()=>{const p=document.querySelector('ruffle-player');const api=p&&(typeof p.ruffle==='function'?p.ruffle():p);const m=api?.metadata;const failed=document.getElementById('status')?.textContent?.startsWith('Load failed:');return Boolean(failed||(m&&m.width>0&&m.height>0));},{},{timeout:90000});
  assert.ok(!(await page.locator('#status').textContent()).startsWith('Load failed:'),await page.locator('#status').textContent());
  const metadata=await page.locator('ruffle-player').evaluate(p=>{const modern=typeof p.ruffle==='function';const api=modern?p.ruffle():p;const m=api.metadata;return {api:modern?'versioned':'legacy',width:m.width,height:m.height,frameRate:m.frameRate,readyState:api.readyState,isActionScript3:m.isActionScript3};});
  console.log('Loaded SWF metadata:',JSON.stringify(metadata));
  await page.locator('ruffle-player canvas').first().waitFor({state:'visible',timeout:30000});
  // Allow the original title/loading sequence to render; no site-lock or ad bypass.
  await page.waitForTimeout(12000);
  const screenshot=await page.locator('ruffle-player').screenshot({path:'bh2-evidence/player.png',timeout:30000});
  const img=PNG.sync.read(screenshot),colors=new Set();
  for(let i=0;i<img.data.length;i+=64)colors.add((img.data[i]>>3)<<10|(img.data[i+1]>>3)<<5|(img.data[i+2]>>3));
  console.log('Rendered color buckets:',colors.size);
  assert.ok(colors.size>25,'Expected nonblank rendered content');
  assert.ok(responses.some(r=>r.url.endsWith('/assets/bullet-heaven-2.swf')&&r.status===200),'SWF HTTP response missing');
  assert.ok(responses.some(r=>r.url.includes('.wasm')&&r.status===200),'WASM HTTP response missing');
  assert.deepEqual(errors,[],'Unhandled page exceptions');
  console.log('Browser startup passed; screenshot requires review before claiming title screen or combat.');
 }finally{
  await page.screenshot({path:'bh2-evidence/page.png'}).catch(()=>{});
  fs.writeFileSync('bh2-evidence/diagnostics.json',JSON.stringify({responses,errors,external,consoleErrors},null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
