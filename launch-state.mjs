import {standaloneURL} from './standalone-targets.mjs';
import {isAvailable} from './release.mjs';

export function launchState(game, online = true) {
  if (!game) return Object.freeze({kind:'unknown',message:'Unknown game. Return to the library.'});
  if (!isAvailable(game)) return Object.freeze({kind:'development',message:game.developmentStatus||'Integration status unavailable.'});
  const target=standaloneURL(game);
  if (target) return online
    ? Object.freeze({kind:'external',message:'Verified standalone launch. Opens the separate game site; offline availability is not guaranteed.'})
    : Object.freeze({kind:'offline',message:'You are offline. Reconnect before opening the standalone game; offline installation is not verified.'});
  return Object.freeze({kind:'preview',message:'Experimental browser preview. Press Start game to load the original sponsored edition.'});
}
