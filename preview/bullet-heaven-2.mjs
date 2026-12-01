const status=document.getElementById('status'),stage=document.getElementById('stage'),start=document.getElementById('start');
start.addEventListener('click',async()=>{
 start.disabled=true; status.textContent='Loading the original SWF…';
 try{
  const p=window.RufflePlayer.newest().createPlayer();stage.replaceChildren(p);
  await p.ruffle().load('./assets/bullet-heaven-2.swf');
  status.textContent='SWF loaded. Verify gameplay, audio, saves and local multiplayer manually.';
 }catch(e){status.textContent='Load failed: '+e.message;start.disabled=false;}
});
document.getElementById('full').addEventListener('click',()=>stage.requestFullscreen().catch(()=>{status.textContent='Fullscreen unavailable.';}));
