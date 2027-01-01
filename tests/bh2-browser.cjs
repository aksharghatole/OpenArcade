const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const fs=require('node:fs');
(async()=>{
 const base=process.env.BH2_TEST_URL||'http://127.0.0.1:8000/candidate-bh2/';
 const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1100,height:850}});
 const responses=[],errors=[],external=[],consoleErrors=[],consoleMessages=[];
 let runtime=null;
 fs.mkdirSync('bh2-evidence',{recursive:true});
 page.on('response',r=>responses.push({url:r.url(),status:r.status()}));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{consoleMessages.push(m.text());if(m.type()==='error')consoleErrors.push(m.text());});
 await page.route('**/*',route=>{if(route.request().url().startsWith('http://127.0.0.1:8000/'))return route.continue();external.push(route.request().url());return route.abort();});
 try{
  await page.goto(base,{waitUntil:'load'});
  if(new URL(base).pathname.endsWith('/play.html')){
  // Catalogue gates must remain truthful even when the hub itself loads successfully.
  const library=await browser.newPage();
  try{
   await library.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8000/')?route.continue():route.abort());
   await library.goto(new URL('index.html',base).href,{waitUntil:'load'});
   const cards=library.locator('#games article');
   assert.equal(await cards.count(),3);
   assert.deepEqual(await cards.locator('h3').allTextContents(),['Bullet Heaven 2','The Battle for Wesnoth','Speed Dreams']);
   const gates=await library.evaluate(async()=>{
    const {standaloneURL}=await import('./standalone-targets.mjs');
    return [undefined,{}, {id:'constructor'},{id:'__proto__'},{id:'wesnoth'},{id:'speed-dreams'}].map(standaloneURL);
   });
   assert.deepEqual(gates,[null,null,null,null,null,null]);
   for(const title of ['The Battle for Wesnoth','Speed Dreams']){
    const card=cards.filter({has:library.getByRole('heading',{name:title,exact:true})});
    assert.equal(await card.locator('.badge').textContent(),'IN DEVELOPMENT');
    assert.equal(await card.getByRole('link',{name:'Integration status'}).count(),1);
   }
  }finally{await library.close();}
  }
  // Verify the approved redirect without contacting external services in CI.
  if(new URL(base).pathname.endsWith('/play.html')){
   const target=await page.evaluate(async()=> (await import('./standalone-targets.mjs')).standaloneURL({id:'bullet-heaven-2'}));
   if(target){
    const expected='https://aksharghatole.github.io/BulletHeaven2/';
    assert.equal(target,expected);
    // Simulate an initially offline player load while keeping local test assets reachable.
    const offlinePage=await browser.newPage();
    try{
     await offlinePage.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
     await offlinePage.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8000/')?route.continue():route.abort());
     await offlinePage.goto(base,{waitUntil:'load'});
     assert.match(await offlinePage.locator('#status').textContent(),/offline/i);
     assert.equal(await offlinePage.locator('#start').isDisabled(),true);
    }finally{await offlinePage.close();}
    // A connectivity change may precede the offline event.
    await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
    await page.getByRole('button',{name:'Open standalone game',exact:true}).click();
    assert.equal(await page.locator('#start').isDisabled(),true);
    assert.match(await page.locator('#status').textContent(),/offline/i);
    assert.equal(page.url(),base);
    // Simulate connectivity changes without contacting the standalone host.
    await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
    assert.equal(await page.locator('#start').isDisabled(),true);
    assert.match(await page.locator('#status').textContent(),/offline/i);
    assert.equal(page.url(),base);
    await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
    assert.match(await page.locator('#status').textContent(),/Connection restored/);
    assert.equal(await page.locator('#start').isEnabled(),true);
    await page.evaluate(()=>{delete navigator.onLine;});
    await page.route(expected,route=>route.fulfill({status:200,contentType:'text/html',body:'<title>Standalone navigation probe</title>'}));
    await Promise.all([page.waitForURL(expected),page.getByRole('button',{name:'Open standalone game',exact:true}).click()]);
    await page.waitForLoadState('load');
    assert.equal(await page.title(),'Standalone navigation probe');
    await page.screenshot({path:'bh2-evidence/hub-redirect.png'});
    await page.unroute(expected);
    await page.goto(new URL('/candidate-bh2/',base).href,{waitUntil:'load'});
   }
  }
  const probe=await page.evaluate(()=>{
   class Probe extends HTMLElement{}
   customElements.define('openarcade-probe',Probe);
   const p=document.createElement('openarcade-probe');
   return p instanceof Probe&&p.matches(':defined');
  });
  assert.equal(probe,true,'Browser native custom element registry broken');
  await page.getByRole('button',{name:/^Start (preview|game)$/}).click();
  // Check that the emulator actually fetches the game and its own WASM.
  // A placeholder, ordinary embed, or missing runtime cannot satisfy these assertions.
  await page.waitForFunction(()=>typeof window.RufflePlayer?.newest==='function',{},{timeout:30000});
  await page.waitForFunction(()=>{
   const p=document.querySelector('#stage > *');
   return !!p&&p.tagName.startsWith('RUFFLE-')&&!!customElements.get(p.localName)&&p.matches(':defined');
  },{},{timeout:25000});
  console.log('Ruffle custom element registered and upgraded');
  const waitForResponse=async predicate=>{const limit=Date.now()+90000;while(Date.now()<limit){if(responses.some(predicate))return;const s=await page.locator('#status').textContent();if(s.startsWith('Load failed:'))throw new Error(s);await page.waitForTimeout(250);}throw new Error('Timed out waiting for runtime response');};
  await waitForResponse(r=>r.url.endsWith('/assets/bullet-heaven-2.swf')&&r.status===200);
  await waitForResponse(r=>r.url.includes('.wasm')&&r.status===200);
  const canvas=page.locator('#stage canvas').first();
  await canvas.waitFor({state:'visible',timeout:30000});
  runtime=await page.locator('#stage').evaluate(stage=>{
   const p=stage.firstElementChild, api=p&&(typeof p.ruffle==='function'?p.ruffle():p);
   const m=api?.metadata;
   return {tag:p?.tagName,constructor:p?.constructor?.name,registered:!!(p&&customElements.get(p.localName)),defined:p?.matches(':defined'),api:typeof p?.ruffle,load:typeof p?.load,metadata:m?{width:m.width,height:m.height,frameRate:m.frameRate}:null};
  });
  console.log('Runtime inspection:',JSON.stringify(runtime));
  assert.ok(runtime.tag?.startsWith('RUFFLE-'),'Expected Ruffle polyfill element, not native embed');
  if(runtime.metadata){assert.ok(runtime.metadata.width>0&&runtime.metadata.height>0,'Invalid SWF dimensions');}
  const box=await canvas.boundingBox();assert.ok(box&&box.width>0&&box.height>0,'Visible game canvas missing');
  await page.waitForTimeout(12000);
  const screenshot=await canvas.screenshot({path:'bh2-evidence/player.png',timeout:30000});
  const img=PNG.sync.read(screenshot),colors=new Set();
  for(let i=0;i<img.data.length;i+=64)colors.add((img.data[i]>>3)<<10|(img.data[i+1]>>3)<<5|(img.data[i+2]>>3));
  console.log('Rendered canvas color buckets:',colors.size);
  assert.ok(colors.size>25,'Expected nonblank rendered canvas');
  assert.deepEqual(errors,[],'Unhandled page exceptions');
  console.log('Startup and canvas rendering passed; screenshot review and gameplay still required.');
 }finally{
  await page.screenshot({path:'bh2-evidence/page.png'}).catch(()=>{});
  if(!runtime)runtime=await page.locator('#stage').evaluate(stage=>{const p=stage.firstElementChild;return {tag:p?.tagName,constructor:p?.constructor?.name,api:typeof p?.ruffle,load:typeof p?.load,html:stage.innerHTML.slice(0,1000),status:document.getElementById('status')?.textContent};}).catch(()=>null);
  console.log('Runtime diagnostics:',JSON.stringify(runtime));console.log('HTTP responses:',JSON.stringify(responses));console.log('Console errors:',JSON.stringify(consoleErrors));
  fs.writeFileSync('bh2-evidence/diagnostics.json',JSON.stringify({runtime,responses,errors,external,consoleErrors,consoleMessages},null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
