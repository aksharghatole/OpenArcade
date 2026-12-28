const UNAVAILABLE='Browser storage estimate unavailable. Offline availability is verified separately for each game.';

function formatBytes(value){
 if(value<1024)return value+' B';
 const units=['KB','MB','GB','TB'];
 let amount=value/1024,index=0;
 while(amount>=1024&&index<units.length-1){amount/=1024;index++;}
 return amount.toFixed(amount>=10?0:1)+' '+units[index];
}

/** Read the browser's approximate origin storage budget without changing stored data. */
export async function readStorageStatus(storage=globalThis.navigator?.storage){
 if(!storage||typeof storage.estimate!=='function')return Object.freeze({available:false,message:UNAVAILABLE});
 try{
  const estimate=await storage.estimate();
  const usage=estimate?.usage,quota=estimate?.quota;
  if(!Number.isFinite(usage)||usage<0||!Number.isFinite(quota)||quota<=0)return Object.freeze({available:false,message:UNAVAILABLE});
  const usedBytes=Math.round(usage),quotaBytes=Math.round(quota),freeBytes=Math.max(0,quotaBytes-usedBytes);
  return Object.freeze({
   available:true,usedBytes,quotaBytes,freeBytes,
   usagePercent:Math.min(100,Math.round(usedBytes/quotaBytes*100)),
   message:'Estimated browser storage: '+formatBytes(usedBytes)+' used of '+formatBytes(quotaBytes)+', about '+formatBytes(freeBytes)+' available. This estimate is shared with other site data and does not mean a game is installed offline.'
  });
 }catch{return Object.freeze({available:false,message:UNAVAILABLE});}
}

/**
 * Keep the advisory estimate fresh when a tab returns from the background or
 * the browser restores it from the back/forward cache. Newer reads supersede
 * older in-flight reads so stale quota data cannot overwrite a fresh result.
 */
export function watchStorageStatus(onUpdate,{target=globalThis.window,document=globalThis.document,storage=globalThis.navigator?.storage}={}){
 if(typeof onUpdate!=='function')throw new TypeError('onUpdate must be a function');
 let active=true,revision=0;
 const refresh=async()=>{
  const current=++revision;
  const status=await readStorageStatus(storage);
  if(active&&current===revision)onUpdate(status);
 };
 const onPageShow=()=>{void refresh();};
 const onVisibilityChange=()=>{if(document?.visibilityState==='visible')void refresh();};
 target?.addEventListener?.('pageshow',onPageShow);
 document?.addEventListener?.('visibilitychange',onVisibilityChange);
 void refresh();
 return ()=>{
  active=false;revision++;
  target?.removeEventListener?.('pageshow',onPageShow);
  document?.removeEventListener?.('visibilitychange',onVisibilityChange);
 };
}
