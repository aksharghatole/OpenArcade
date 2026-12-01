export const games = Object.freeze([
  {
    id: 'bullet-heaven-2',
    title: 'Bullet Heaven 2',
    description: 'Dodge patterned volleys, battle bosses and unlock characters in the original free Flash edition.',
    kind: 'flash', mode: 'Solo / local co-op candidate', credit: 'Matt Roszak / Kupo Games'
  },
  {
    id: 'wesnoth',
    title: 'The Battle for Wesnoth',
    description: 'Lead fantasy armies across hex-based battlefields, advance units and play story campaigns.',
    kind: 'wasm', mode: 'Solo / hotseat candidate', credit: 'Wesnoth Project',
    developmentStatus: 'Pinned WebAssembly source. Build, asset audit, gameplay and save tests pending.'
  },
  {
    id: 'speed-dreams',
    title: 'Speed Dreams',
    description: 'Race detailed cars on 3D circuits with simulation physics and AI opponents.',
    kind: 'wasm', mode: 'Solo candidate', credit: 'Speed Dreams project',
    developmentStatus: 'Pinned WebAssembly port. Car and track asset audit, local packaging and race tests pending.'
  }
].map(Object.freeze));
export const getGame = id => games.find(g=>g.id===id);
