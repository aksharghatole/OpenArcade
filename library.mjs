import {games} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
import {getOfflineStatus} from './offline-status.mjs';
const available=games.filter(isAvailable).length;
document.querySelector('#count').textContent=available+' AVAILABLE · '+(games.length-available)+' IN DEVELOPMENT';
for(const game of games){
 const card=document.createElement('article');card.className='card';
 const preview=isAvailable(game)&&game.id==='bullet-heaven-2'&&!release.bulletHeavenVerified;
 for(const [tag,cls,value] of [['span','badge',isAvailable(game)?(preview?'EXPERIMENTAL PREVIEW':'PLAY NOW'):'IN DEVELOPMENT'],['h3','',game.title],['p','',game.description],['span','meta',game.mode+' · '+game.credit]]){
  const el=document.createElement(tag);el.className=cls;el.textContent=value;card.append(el);
 }
 const offline=await getOfflineStatus(game);
 const offlineLabel=document.createElement('p');
 offlineLabel.className='meta offline-status';
 offlineLabel.textContent=offline.label;
 offlineLabel.setAttribute('aria-live','polite');
 card.append(offlineLabel);
 const a=document.createElement('a');a.href='./play.html?game='+encodeURIComponent(game.id);a.textContent=isAvailable(game)?(preview?'Open preview':'Play'):'Integration status';card.append(a);
 document.getElementById('games').append(card);
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
