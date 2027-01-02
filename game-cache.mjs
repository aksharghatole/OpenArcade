const CACHE_PREFIX='openarcade-game-v1-';
const ID=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VERSION=/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;

function validateManifest(manifest){
 if(!manifest||manifest.cacheOwner!=='openarcade-game'||!ID.test(manifest.id||'')||!VERSION.test(manifest.version||'')||!Array.isArray(manifest.assets)||manifest.assets.length===0)throw new TypeError('Invalid offline game manifest');
 const assets=[...new Set(manifest.assets)];
 if(assets.length!==manifest.assets.length||assets.some(asset=>typeof asset!=='string'||!asset.trim()||asset.startsWith('/')||asset.includes('\\\\')))throw new TypeError('Offline assets must be unique relative paths');
 return assets;
}

export function gameCacheName(manifest){
 validateManifest(manifest);
 // IDs cannot contain `--`, so this delimiter keeps the ID/version boundary unambiguous.
 return CACHE_PREFIX+manifest.id+'--'+manifest.version;
}

function resolveAssets(manifest,baseURL){
 const base=new URL(baseURL);
 if(base.protocol!=='https:'&&base.hostname!=='localhost'&&base.hostname!=='127.0.0.1')throw new TypeError('Offline installation requires a secure local origin');
 const scopePath=base.pathname.endsWith('/')?base.pathname:base.pathname+'/';
 const assets=validateManifest(manifest).map(path=>{
  const url=new URL(path,base);
  if(url.origin!==base.origin||!url.pathname.startsWith(scopePath)||url.search||url.hash)throw new TypeError('Offline asset escapes the game origin or scope');
  return url.href;
 });
 return {assets,origin:base.origin,scopePath};
}

function throwIfAborted(signal){
 if(signal?.aborted){
  const error=new Error('Offline installation was cancelled');
  error.name='AbortError';
  throw error;
 }
}

function reportProgress(onProgress,progress){
 if(typeof onProgress!=='function')return;
 // Progress observers must never be able to interrupt or roll back a valid install.
 try{onProgress(Object.freeze(progress));}catch{}
}

function actionableInstallError(error){
 if(error?.name!=='QuotaExceededError'&&error?.code!==22&&error?.code!==1014)return error;
 const actionable=new Error('Not enough browser storage to install this game. Free space or remove another offline game, then retry.');
 actionable.name='QuotaExceededError';
 actionable.code='OFFLINE_STORAGE_QUOTA';
 actionable.cause=error;
 return actionable;
}

export async function installGameAssets(manifest,{baseURL,cachesAPI,fetcher=globalThis.fetch,signal,onProgress}={}){
 if(!cachesAPI||typeof cachesAPI.open!=='function'||typeof cachesAPI.delete!=='function'||typeof fetcher!=='function')throw new TypeError('CacheStorage and fetch are required');
 const name=gameCacheName(manifest);
 const {assets,origin,scopePath}=resolveAssets(manifest,baseURL);
 if(typeof cachesAPI.keys!=='function')throw new TypeError('CacheStorage keys are required');
 throwIfAborted(signal);
 if((await cachesAPI.keys()).includes(name))throw new Error('Game version is already cached; remove it before reinstalling');
 try{
  const cache=await cachesAPI.open(name);
  reportProgress(onProgress,{phase:'downloading',completedAssets:0,totalAssets:assets.length});
  for(let index=0;index<assets.length;index++){
   const url=assets[index];
   throwIfAborted(signal);
   const response=await fetcher(url,{cache:'no-store',signal});
   throwIfAborted(signal);
   if(!response||!response.ok)throw new Error('Offline asset request failed: '+url);
   // Fetch follows redirects by default. Never let a same-origin manifest cache a
   // response that ultimately came from another origin or escaped this app scope.
   const finalURL=new URL(response.url||url);
   if(finalURL.origin!==origin||!finalURL.pathname.startsWith(scopePath)||finalURL.username||finalURL.password)throw new Error('Offline asset redirect escaped game origin or scope: '+url);
   await cache.put(url,response.clone());
   reportProgress(onProgress,{phase:'downloading',completedAssets:index+1,totalAssets:assets.length,assetURL:url});
  }
  reportProgress(onProgress,{phase:'verifying',completedAssets:assets.length,totalAssets:assets.length});
  for(const url of assets){
   throwIfAborted(signal);
   if(!await cache.match(url))throw new Error('Offline asset verification failed: '+url);
  }
  throwIfAborted(signal);
  reportProgress(onProgress,{phase:'complete',completedAssets:assets.length,totalAssets:assets.length});
  return {cacheName:name,assetCount:assets.length,installed:true};
 }catch(error){
  // Roll back only this version. A cleanup failure must not hide the original cause.
  try{await cachesAPI.delete(name);}catch{}
  throw actionableInstallError(error);
 }
}

export async function removeGameAssets(manifest,cachesAPI){
 if(!cachesAPI||typeof cachesAPI.delete!=='function')throw new TypeError('CacheStorage is required');
 return cachesAPI.delete(gameCacheName(manifest));
}


/**
 * Replace one game's offline version without sacrificing the currently usable copy.
 * The previous version is removed only after every new asset has been fetched and
 * verified. A cleanup failure leaves both versions intact for a later retry.
 */
export async function updateGameAssets(previousManifest,nextManifest,options={}){
 const previousName=gameCacheName(previousManifest);
 const nextName=gameCacheName(nextManifest);
 if(previousManifest.id!==nextManifest.id||previousName===nextName)throw new TypeError('Offline updates must target a different version of the same game');
 const cachesAPI=options.cachesAPI;
 if(!cachesAPI||typeof cachesAPI.keys!=='function'||typeof cachesAPI.delete!=='function')throw new TypeError('CacheStorage is required');
 const hadPrevious=(await cachesAPI.keys()).includes(previousName);
 const installed=await installGameAssets(nextManifest,options);
 let previousCacheRemoved=!hadPrevious;
 if(hadPrevious){
  try{previousCacheRemoved=await cachesAPI.delete(previousName);}
  catch{return {...installed,previousCacheRemoved:false,cleanupPending:true};}
 }
 return {...installed,previousCacheRemoved,cleanupPending:hadPrevious&&!previousCacheRemoved};
}
