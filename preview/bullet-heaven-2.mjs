import {mountFlash,loadRuffle} from './flash-player.mjs';
const status=document.getElementById('status'),stage=document.getElementById('stage'),start=document.getElementById('start');
start.addEventListener('click',async()=>{
 start.disabled=true; status.textContent='Starting the original SWF…';
 try{
   // Mount before bootstrap so Ruffle can scan standard Flash content.
   mountFlash(stage,'./assets/bullet-heaven-2.swf');
   await loadRuffle('./vendor/ruffle/ruffle.js');
   status.textContent='Ruffle initialized. Wait for the game to render; verify gameplay manually.';
 }catch(e){status.textContent='Load failed: '+e.message;start.disabled=false;stage.replaceChildren();}
});
document.getElementById('full').addEventListener('click',()=>stage.requestFullscreen().catch(()=>{status.textContent='Fullscreen unavailable.';}));
