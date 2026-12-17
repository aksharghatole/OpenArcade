import {standaloneURL} from './standalone-targets.mjs';
import {startFlash} from './flash-player.mjs';
import {getGame} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
const game=getGame(new URLSearchParams(location.search).get('game'));
const $=id=>document.getElementById(id),status=$('status'),stage=$('stage'),full=$('fullscreen'),start=$('start');
stage.style.display='none';
async function run(){
 if(!isAvailable(game))return;
 const target=standaloneURL(game);
 if(target){
  if(navigator.onLine===false){start.disabled=true;status.textContent='You are offline. Reconnect before opening the standalone game; offline installation is not verified.';return;}
  try{location.assign(target);}catch{status.textContent='Unable to open the standalone game. Please try again.';}
  return;
 }
 start.disabled=true;stage.hidden=false;stage.style.display='grid';full.hidden=false;status.textContent='Loading…';
 try{
  await startFlash(stage,'./assets/bullet-heaven-2.swf');
  status.textContent=release.bulletHeavenVerified?'Original game by Kupo Games.':'Experimental Flash preview · Original game by Kupo Games. Combat, saves and co-op not yet independently verified.';
  start.hidden=true;
 }catch(e){status.textContent='Load failed: '+e.message;stage.replaceChildren();stage.hidden=true;stage.style.display='none';full.hidden=true;start.disabled=false;}
}
if(!game){status.textContent='Unknown game. Return to the library.';}
else{
 $('title').textContent=game.title;$('info').textContent=game.description+' · '+game.credit;
 $('controls').textContent=game.kind==='flash'?'Use in-game controls. Save and multiplayer compatibility remain unverified.':'Controls and save support will be confirmed after browser gameplay testing.';
 if(!isAvailable(game)){status.textContent=game.developmentStatus||'Official SWF checksum matched. Browser startup verification pending.';}
 else{start.hidden=false;if(standaloneURL(game)){start.textContent='Open standalone game';start.disabled=navigator.onLine===false;}status.textContent=standaloneURL(game)?(navigator.onLine===false?'You are offline. Reconnect before opening the standalone game.':'Verified standalone launch. Opens the separate game site; offline availability is not guaranteed.'):'Experimental browser preview. Press Start game to load the original sponsored edition.';start.addEventListener('click',run);}
}
window.addEventListener('online',()=>{if(isAvailable(game)&&standaloneURL(game)){start.disabled=false;status.textContent='Connection restored. Open the standalone game when ready.';}});
window.addEventListener('offline',()=>{if(isAvailable(game)&&standaloneURL(game)){start.disabled=true;status.textContent='You are offline. Reconnect before opening the standalone game.';}});
full.addEventListener('click',async()=>{try{await stage.requestFullscreen();}catch{status.textContent='Fullscreen unavailable.';}});
