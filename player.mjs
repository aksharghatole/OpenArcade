import {standaloneURL} from './standalone-targets.mjs';
import {startFlash} from './flash-player.mjs';
import {getGame} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
import {launchState} from './launch-state.mjs';
const game=getGame(new URLSearchParams(location.search).get('game'));
const $=id=>document.getElementById(id),status=$('status'),stage=$('stage'),full=$('fullscreen'),start=$('start');
stage.style.display='none';
async function run(){
 if(!isAvailable(game))return;
 const target=standaloneURL(game);
 if(target){
  if(navigator.onLine===false){start.disabled=true;status.textContent=launchState(game,false).message;return;}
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
if(!game){status.textContent=launchState(game).message;}
else{
 $('title').textContent=game.title;$('info').textContent=game.description+' · '+game.credit;
 $('controls').textContent=game.kind==='flash'?'Use in-game controls. Save and multiplayer compatibility remain unverified.':'Controls and save support will be confirmed after browser gameplay testing.';
 const state=launchState(game,navigator.onLine!==false);
 status.textContent=state.message;
 if(isAvailable(game)){start.hidden=false;if(state.kind==='external'||state.kind==='offline'){start.textContent='Open standalone game';start.disabled=state.kind==='offline';}start.addEventListener('click',run);}
}
window.addEventListener('online',()=>{if(isAvailable(game)&&standaloneURL(game)){start.disabled=false;status.textContent=launchState(game,true).message;}});
window.addEventListener('offline',()=>{if(isAvailable(game)&&standaloneURL(game)){start.disabled=true;status.textContent=launchState(game,false).message;}});
full.addEventListener('click',async()=>{try{await stage.requestFullscreen();}catch{status.textContent='Fullscreen unavailable.';}});
