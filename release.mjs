// Release gates: owner must confirm provider agreement/domain and actual gameplay.
export const release=Object.freeze({
 gameDistributionApproved:false,
 bulletHeavenVerified:false
});
export const isAvailable=(game)=>game.kind==='gd'?release.gameDistributionApproved:game.kind==='flash'&&release.bulletHeavenVerified;
