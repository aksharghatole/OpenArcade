// Ruffle selfhosted's documented plug-and-play Flash embed polyfill.
// Do not modify game content, spoof domains or bypass sponsorship.
export function mountFlash(stage, url) {
 const source=new URL(url,document.baseURI);
 if(source.origin!==location.origin)throw new Error('Flash assets must be local');
 const embed=document.createElement('embed');
 embed.setAttribute('type','application/x-shockwave-flash');
 embed.setAttribute('src',source.href);
 embed.setAttribute('width','100%');
 embed.setAttribute('height','100%');
 embed.setAttribute('title','Bullet Heaven 2');
 embed.style.cssText='display:block;width:100%;height:100%';
 stage.replaceChildren(embed);
}
export function loadRuffle(url) {
 if(typeof window.RufflePlayer?.newest==='function')return Promise.resolve();
 window.RufflePlayer=window.RufflePlayer||{};
 window.RufflePlayer.config={...window.RufflePlayer.config,polyfills:true};
 return new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=url;
   script.onload=()=>{if(typeof window.RufflePlayer?.newest==='function')resolve();else reject(new Error('Ruffle bootstrap unavailable'));};
   script.onerror=()=>reject(new Error('Local Ruffle runtime missing'));
   document.head.append(script);
 });
}
