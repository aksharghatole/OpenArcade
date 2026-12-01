import {startFlash} from './flash-player.mjs';
import {getGame,gameURL} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
const game=getGame(new URLSearchParams(location.search).get('game'));
const $=id=>document.getElementById(id),status=$('status'),stage=$('stage'),full=$('fullscreen'),start=$('start');
stage.style.display='none';
async function run(){
 start.disabled=true;stage.hidden=false;stage.style.display='grid';full.hidden=false;status.textContent='Loading…';
 try{
  if(game.kind==='gd'){
   const iframe=document.createElement('iframe');iframe.title=game.title;iframe.allow='fullscreen; autoplay';iframe.allowFullscreen=true;iframe.src=gameURL(game,location.href,release.gameDistributionApproved);stage.replaceChildren(iframe);
   status.textContent='GameDistribution hosted game · Online connection required · Ads may appear.';
  }else{
   await startFlash(stage,'./assets/bullet-heaven-2.swf');
   status.textContent='Experimental Flash preview · Original game by Kupo Games. Combat, saves and co-op not yet independently verified.';
  }
  start.hidden=true;
 }catch(e){status.textContent='Load failed: '+e.message;stage.replaceChildren();stage.style.display='none';full.hidden=true;start.disabled=false;}
}
if(!game){status.textContent='Unknown game. Return to the library.';}
else{
 $('title').textContent=game.title;$('info').textContent=game.description+' · '+game.credit;
 $('controls').textContent=game.kind==='gd'?'Fireboy: arrow keys. Watergirl: A, W, D. Check the game for additional controls.':'Use in-game controls. Save and multiplayer compatibility remain unverified.';
 if(!isAvailable(game)){status.textContent=game.kind==='gd'?'Pending GameDistribution publisher agreement and domain approval. The hosted game requires internet and may display ads.':'Official SWF checksum matched. Browser startup verification pending.';}
 else{start.hidden=false;status.textContent=game.kind==='flash'?'Experimental browser preview. Press Start game to load the original sponsored edition.':'Press Start game to load the distributor-hosted game.';start.addEventListener('click',run);}
}
full.addEventListener('click',async()=>{try{await stage.requestFullscreen();}catch{status.textContent='Fullscreen unavailable.';}});
