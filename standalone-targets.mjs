// Keep targets disabled until their exact standalone deployments are verified.
// Do not infer availability from repository creation or a successful compilation.
export const standaloneTargets=Object.freeze({
 'bullet-heaven-2':Object.freeze({url:'https://aksharghatole.github.io/OpenArcade-BulletHeaven2/',verified:false}),
 wesnoth:Object.freeze({url:'https://aksharghatole.github.io/OpenArcade-Wesnoth/',verified:false}),
 'speed-dreams':Object.freeze({url:'https://aksharghatole.github.io/OpenArcade-SpeedDreams/',verified:false})
});
export const standaloneURL=game=>Object.hasOwn(standaloneTargets,game?.id)&&standaloneTargets[game.id].verified?standaloneTargets[game.id].url:null;
