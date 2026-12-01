import {getGame,gameURL} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
const game=getGame(new URLSearchParams(location.search).get('game'));
const $=id=>document.getElementById(id),status=$('status'),stage=$('stage'),full=$('fullscreen');
stage.style.display='none';
async function start(){
 if(!game){status.textContent='Unknown game. Return to the library.';return;}
 $('title').textContent=game.title;$('info').textContent=game.description+' · '+game.credit;
 $('controls').textContent=game.kind==='gd'?'Fireboy: arrow keys. Watergirl: A, W, D. Check the game for additional controls.':'Use the in-game controls menu. Free-edition multiplayer and controller support need verification.';
 if(!isAvailable(game)){status.textContent=game.kind==='gd'?'Pending GameDistribution publisher agreement, domain approval and gameplay checks. The hosted game requires internet and may display ads.':'Official SWF checksum matched and development build packaged. Browser startup and gameplay verification remain pending.';return;}
 stage.hidden=false;stage.style.display='grid';full.hidden=false;status.textContent='Loading…';
 try{
 if(game.kind==='gd'){
   const iframe=document.createElement('iframe');iframe.title=game.title;iframe.allow='fullscreen; autoplay';iframe.allowFullscreen=true;iframe.src=gameURL(game,location.href,release.gameDistributionApproved);stage.append(iframe);
   status.textContent='GameDistribution hosted game · Online connection required · Ads may appear. If the provider blocks access, contact the site owner.';
 } else {
   await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='./vendor/ruffle/ruffle.js';script.onload=resolve;script.onerror=()=>reject(new Error('Local Ruffle runtime missing'));document.head.append(script);});
   const player=window.RufflePlayer.newest().createPlayer();stage.append(player);
   const api=typeof player.ruffle==='function'?player.ruffle():player;
  if(typeof api.load!=='function')throw new Error('Unsupported Ruffle player API');
  await api.load('./assets/bullet-heaven-2.swf');
   status.textContent='Free Flash edition · Original game by Kupo Games';
 }
 }catch(e){status.textContent='Unable to load: '+e.message;stage.style.display='none';full.hidden=true;}
}
full.addEventListener('click',async()=>{try{await stage.requestFullscreen();}catch{status.textContent='Fullscreen is unavailable in this browser.';}});
start();
