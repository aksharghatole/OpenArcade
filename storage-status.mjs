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
