import {games} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
import {launchState} from './launch-state.mjs';
const available=games.filter(isAvailable).length;
document.querySelector('#count').textContent=available+' AVAILABLE · '+(games.length-available)+' IN DEVELOPMENT';
for(const game of games){
 const card=document.createElement('article');card.className='card';
 const state=launchState(game);
 const preview=state.kind==='preview'&&!release.bulletHeavenVerified;
 for(const [tag,cls,value] of [['span','badge',state.kind==='external'?'VERIFIED EXTERNAL LAUNCH':preview?'EXPERIMENTAL PREVIEW':state.kind==='development'?'IN DEVELOPMENT':state.kind.toUpperCase()],['h3','',game.title],['p','',game.description],['span','meta',game.mode+' · '+game.credit]]) {
  const el=document.createElement(tag);el.className=cls;el.textContent=value;card.append(el);
 }
 const status=document.createElement('p');
 status.className='launch-status';
 status.setAttribute('role','status');
 status.setAttribute('aria-live','polite');
 status.textContent=state.message;
 card.append(status);
 const a=document.createElement('a');a.href='./play.html?game='+encodeURIComponent(game.id);
 a.textContent=state.kind==='external'?'Open standalone game':preview?'Open preview':isAvailable(game)?'Play':'Integration status';
 card.append(a);document.getElementById('games').append(card);
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
