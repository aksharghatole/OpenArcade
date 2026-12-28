import {games} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
import {readStorageStatus} from './storage-status.mjs';
const available=games.filter(isAvailable).length;
document.querySelector('#count').textContent=available+' AVAILABLE · '+(games.length-available)+' IN DEVELOPMENT';
for(const game of games){
 const card=document.createElement('article');card.className='card';
 const preview=isAvailable(game)&&game.id==='bullet-heaven-2'&&!release.bulletHeavenVerified;
 for(const [tag,cls,value] of [['span','badge',isAvailable(game)?(preview?'EXPERIMENTAL PREVIEW':'PLAY NOW'):'IN DEVELOPMENT'],['h3','',game.title],['p','',game.description],['span','meta',game.mode+' · '+game.credit]]){
  const el=document.createElement(tag);el.className=cls;el.textContent=value;card.append(el);
 }
 const a=document.createElement('a');a.href='./play.html?game='+encodeURIComponent(game.id);a.textContent=isAvailable(game)?(preview?'Open preview':'Play'):'Integration status';card.append(a);
 document.getElementById('games').append(card);
}
readStorageStatus().then(status=>{document.querySelector('#storage-status').textContent=status.message;});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
