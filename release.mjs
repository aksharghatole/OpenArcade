// Release gates: owner must confirm provider agreement/domain and actual gameplay.
export const release=Object.freeze({
 gameDistributionApproved:false,
 bulletHeavenVerified:false,
 bulletHeavenPreview:false
});
export const isAvailable=(game)=>game.kind==='gd'?release.gameDistributionApproved:game.kind==='flash'&&(release.bulletHeavenVerified||release.bulletHeavenPreview);
