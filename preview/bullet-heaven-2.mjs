import {startFlash} from './flash-player.mjs';
const status=document.getElementById('status'),stage=document.getElementById('stage'),start=document.getElementById('start');
start.addEventListener('click',async()=>{
 start.disabled=true;status.textContent='Starting the original SWF…';
 try{await startFlash(stage,'./assets/bullet-heaven-2.swf');status.textContent='Ruffle initialized. Verify actual gameplay and saves manually.';}
 catch(e){status.textContent='Load failed: '+e.message;start.disabled=false;stage.replaceChildren();}
});
document.getElementById('full').addEventListener('click',()=>stage.requestFullscreen().catch(()=>{status.textContent='Fullscreen unavailable.';}));
