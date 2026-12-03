import {standaloneURL} from './standalone-targets.mjs';
// Only the tested artifact may enable the authorized Flash preview.
export const release=Object.freeze({
 bulletHeavenVerified:false,
 bulletHeavenPreview:false
});
export const isAvailable=game=>Boolean(standaloneURL(game))||(game?.id==='bullet-heaven-2' && game.kind==='flash' && (release.bulletHeavenVerified||release.bulletHeavenPreview));
