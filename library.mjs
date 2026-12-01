import {games} from './catalogue.mjs';
import {isAvailable,release} from './release.mjs';
document.querySelector('#count').textContent=games.filter(isAvailable).length+' AVAILABLE · EXPERIMENTAL PREVIEW';
for(const game of games){
 const card=document.createElement('article');card.className='card';
 for(const [tag,cls,value] of [['span','badge',isAvailable(game)?(game.kind==='flash'&&release.bulletHeavenPreview?'EXPERIMENTAL PREVIEW':'PLAY NOW'):'IN DEVELOPMENT'],['h3','',game.title],['p','',game.description],['span','meta',game.mode+' · '+game.credit]]){
  const el=document.createElement(tag);el.className=cls;el.textContent=value;card.append(el);
 }
 const a=document.createElement('a');a.href='./play.html?game='+encodeURIComponent(game.id);a.textContent=isAvailable(game)?(game.kind==='flash'&&release.bulletHeavenPreview?'Open preview':'Play'):'Integration status';card.append(a);
 document.getElementById(game.kind==='gd'?'co-op':'flash').append(card);
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
