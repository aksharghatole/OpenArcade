const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
(async()=>{
 const root=process.env.WESNOTH_ROOT||'http://127.0.0.1:8040/';
 const evidence=process.env.WESNOTH_EVIDENCE;
 fs.mkdirSync(evidence,{recursive:true});
 const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:1365,height:900},serviceWorkers:'block'});
 const page=await context.newPage();
 const network=[],errors=[],consoleLogs=[],external=[];
 let probe=null,colors=0;
 page.on('response',r=>network.push({url:r.url(),status:r.status()}));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>consoleLogs.push({type:m.type(),text:m.text()}));
 await page.route('**/*',r=>{const u=r.request().url();if(u.startsWith(root)||u.startsWith('blob:'+root))return r.continue();external.push(u);return r.abort();});
 try{
  await page.goto(root+'index.html',{waitUntil:'domcontentloaded',timeout:120000});
  probe=await page.evaluate(()=>({isolated:crossOriginIsolated,jspi:typeof WebAssembly.Suspending==='function'&&typeof WebAssembly.promising==='function'}));
  console.log('Browser prerequisites:',JSON.stringify(probe));
  assert.equal(probe.isolated,false,'This test must use ordinary static hosting, not COI headers');
  assert.equal(probe.jspi,true,'JSPI unavailable');
  const deadline=Date.now()+180000;
  while(Date.now()<deadline){
   if(errors.length)throw Error(errors.join('; '));
   if(consoleLogs.some(m=>/aborted:|onExit:|LZ4 not present|trying to suspend without.*promising/i.test(m.text)))throw Error('Runtime abort or early exit; inspect diagnostics');
   const ready=consoleLogs.some(m=>m.text.includes('onRuntimeInitialized'));
   const assets=['wesnoth.js','wesnoth.wasm','wesnoth.data','wesnoth.data.js'].every(name=>network.some(r=>new URL(r.url).pathname.endsWith('/'+name)&&[200,206].includes(r.status)));
   if(ready&&assets)break;
   await page.waitForTimeout(500);
  }
  assert.ok(consoleLogs.some(m=>m.text.includes('onRuntimeInitialized')),'Runtime initialization missing');
  for(const name of ['wesnoth.js','wesnoth.wasm','wesnoth.data','wesnoth.data.js'])assert.ok(network.some(r=>new URL(r.url).pathname.endsWith('/'+name)&&[200,206].includes(r.status)),'Missing local asset '+name);
  const canvas=page.locator('#canvas');
  await canvas.waitFor({state:'visible',timeout:30000});
  for(let i=0;i<15;i++){
   await page.waitForTimeout(2000);
   const img=PNG.sync.read(await canvas.screenshot({timeout:30000}));
   const buckets=new Set();
   for(let j=0;j<img.data.length;j+=64)buckets.add((img.data[j]>>3)<<10|(img.data[j+1]>>3)<<5|(img.data[j+2]>>3));
   colors=buckets.size;
   if(colors>50)break;
  }
  console.log('Wesnoth rendered color buckets:',colors);
  assert.ok(colors>50,'No varied rendered game pixels');
  assert.deepEqual(errors,[],'Unhandled page errors');
  assert.deepEqual(external,[],'Unexpected external network requests');
  assert.ok(!consoleLogs.some(m=>/aborted:|onExit:|LZ4 not present|trying to suspend without.*promising/i.test(m.text)),'Runtime failed after initialization');
  console.log('Private static-host startup passed; actual turns, campaigns, save persistence and hotseat remain unverified.');
 }finally{
  await page.screenshot({path:evidence+'/page.png',timeout:10000}).catch(()=>{});
  await page.locator('#canvas').screenshot({path:evidence+'/canvas.png',timeout:10000}).catch(()=>{});
  fs.writeFileSync(evidence+'/report.json',JSON.stringify({probe,colors,network,errors,external,consoleLogs},null,2));
  console.log('Runtime errors:',JSON.stringify(errors));console.log('External requests:',JSON.stringify(external));
  console.log('Recent console:',JSON.stringify(consoleLogs.slice(-35)));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
