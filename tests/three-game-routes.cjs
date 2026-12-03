const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
(async()=>{
 const root='http://127.0.0.1:8000/candidate-site/';
 const browser=await chromium.launch({channel:'chromium',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:900},serviceWorkers:'block'});
 const errors=[],external=[],routes=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(r.request().url().startsWith(root))return r.continue();external.push(r.request().url());return r.abort();});
 try{
  for(const [id,route] of [['bullet-heaven-2',null],['wesnoth','ports/wesnoth/index.html'],['speed-dreams','ports/speed-dreams/index.html']]){
   await page.goto(root);
   assert.match(await page.locator('#count').textContent(),/3 AVAILABLE/);
   const a=page.locator('a[href="./play.html?game='+id+'"]');
   assert.equal(await a.textContent(),'Open preview');
   await a.click();
   await page.getByRole('button',{name:'Start game'}).waitFor({state:'visible'});
   if(route){await Promise.all([page.waitForURL(root+route),page.getByRole('button',{name:'Start game'}).click()]);await page.locator('canvas').waitFor({state:'attached'});}
   else{await page.getByRole('button',{name:'Start game'}).click();await page.waitForFunction(()=>document.querySelector('#stage > *')?.localName.startsWith('ruffle-'),{},{timeout:30000});}
   routes.push({id,url:page.url()});
  }
  assert.deepEqual(external,[]);
  assert.deepEqual(errors,[]);
  console.log('All three catalogue routes resolve locally:',JSON.stringify(routes));
 }finally{
  fs.writeFileSync(process.env.INTEGRATION_EVIDENCE+'/routes.json',JSON.stringify({routes,errors,external},null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
