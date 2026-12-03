import {startFlash} from './flash-player.mjs';
import {getGame} from './catalogue.mjs';
import {isAvailable,release,localPort} from './release.mjs';
const game=getGame(new URLSearchParams(location.search).get('game'));
const $=id=>document.getElementById(id),status=$('status'),stage=$('stage'),full=$('fullscreen'),start=$('start');
stage.style.display='none';
async function run(){
 if(!isAvailable(game))return;
 const port=localPort(game);
 if(port){location.assign(new URL(port,document.baseURI).href);return;}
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
 else{start.hidden=false;status.textContent=game.kind==='flash'?'Experimental browser preview. Press Start game to load the original sponsored edition.':'Experimental local WebAssembly preview. Large initial download; Chromium recommended. Gameplay and saves are not fully verified.';start.addEventListener('click',run);}
}
full.addEventListener('click',async()=>{try{await stage.requestFullscreen();}catch{status.textContent='Fullscreen unavailable.';}});
