// Production flags remain false; a tested staging artifact may enable previews.
export const release=Object.freeze({
 bulletHeavenVerified:false,
 bulletHeavenPreview:false,
 wesnothPreview:false,
 speedDreamsPreview:false
});
export const localPort=game=>game?.kind==='wasm' ? ({
 wesnoth:release.wesnothPreview?'./ports/wesnoth/index.html':null,
 'speed-dreams':release.speedDreamsPreview?'./ports/speed-dreams/index.html':null
})[game.id]||null:null;
export const isAvailable=game=>game?.id==='bullet-heaven-2' && game.kind==='flash'
 ? (release.bulletHeavenVerified||release.bulletHeavenPreview) : Boolean(localPort(game));
export const isPreview=game=>isAvailable(game)&&!(game.id==='bullet-heaven-2'&&release.bulletHeavenVerified);
