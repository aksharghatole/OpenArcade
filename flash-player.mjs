// Use the official Ruffle selfhosted API; fall back to its standard embed
// only when the API is not exposed. Never modify game bytes or domain controls.
let bootstrap;
export function loadRuffle(url) {
 if(typeof window.RufflePlayer?.newest==='function')return Promise.resolve();
 if(bootstrap)return bootstrap;
 const scriptURL=new URL(url,document.baseURI);
 if(scriptURL.origin!==location.origin)throw new Error('Runtime must be local');
 window.RufflePlayer=window.RufflePlayer||{};
 window.RufflePlayer.config={...window.RufflePlayer.config,polyfills:true,publicPath:new URL('./',scriptURL).href};
 bootstrap=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=scriptURL.href;
   script.onload=()=>{if(typeof window.RufflePlayer?.newest==='function')resolve();else reject(new Error('Ruffle bootstrap unavailable'));};
   script.onerror=()=>reject(new Error('Local Ruffle runtime missing'));
   document.head.append(script);
 }).catch(error=>{bootstrap=null;throw error;});
 return bootstrap;
}
export function mountFlash(stage,url) {
 const source=new URL(url,document.baseURI);
 if(source.origin!==location.origin)throw new Error('Flash assets must be local');
 const embed=document.createElement('embed');
 embed.type='application/x-shockwave-flash';embed.src=source.href;
 embed.width='100%';embed.height='100%';embed.title='Bullet Heaven 2';
 embed.style.cssText='display:block;width:100%;height:100%';
 stage.replaceChildren(embed);
}
async function waitDefined(stage) {
 const end=performance.now()+15000;
 while(performance.now()<end){
   const p=stage.firstElementChild;
   if(p?.localName.startsWith('ruffle-')&&customElements.get(p.localName)&&p.matches(':defined'))return p;
   await new Promise(r=>setTimeout(r,50));
 }
 throw new Error('Ruffle custom element failed to register');
}
export async function startFlash(stage,url,runtime='./vendor/ruffle/ruffle.js'){
 const source=new URL(url,document.baseURI);
 if(source.origin!==location.origin)throw new Error('Flash assets must be local');
 await loadRuffle(runtime);
 const player=window.RufflePlayer.newest().createPlayer();
 if(player&&player.localName?.startsWith('ruffle-')&&customElements.get(player.localName)){
   stage.replaceChildren(player);player.style.cssText='width:100%;height:100%;display:block';
   const api=typeof player.ruffle==='function'?player.ruffle():player;
   if(typeof api.load==='function'){await api.load({url:source.href});return player;}
 }
 mountFlash(stage,source.href);
 return waitDefined(stage);
}
