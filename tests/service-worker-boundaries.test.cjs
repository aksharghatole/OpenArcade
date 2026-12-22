const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const source=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');

test('root worker only handles same-origin GET requests for its explicit shell allowlist',()=>{
  assert.match(source,/if\(r\.method!=='GET'\)return/);
  assert.match(source,/if\(u\.origin!==base\.origin\|\|!shell\.includes\(u\.origin\+u\.pathname\)\)return/);
  assert.match(source,/const shell=\[.*'index\.html'.*'catalogue\.mjs'.*'play\.html'.*\]/);
});

test('a missing game or nested route is never replaced with the catalogue shell',()=>{
  assert.match(source,/!shell\.includes\(u\.origin\+u\.pathname\)\)return/);
  assert.doesNotMatch(source,/navigateFallback|NavigationRoute|request\.mode\s*===\s*['"]navigate['"]/);
  assert.doesNotMatch(source,/c\.match\(['"]index\.html['"]\)/);
});

test('offline cache fallback is limited to the exact requested shell resource',()=>{
  assert.match(source,/c\.match\(u\.origin\+u\.pathname\)/);
  assert.match(source,/v\|\|Response\.error\(\)/);
  assert.doesNotMatch(source,/c\.match\(\)/);
});
