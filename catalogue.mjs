export const games = Object.freeze([
  {
    "id": "fireboy-watergirl-forest",
    "title": "Fireboy & Watergirl 1: Forest Temple",
    "description": "Use both heroes to navigate elemental traps and collect gems.",
    "kind": "gd",
    "providerId": "a55c9cc9c21e4fc683c8c6857f3d0c75",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "fireboy-watergirl-light",
    "title": "Fireboy & Watergirl 2: Light Temple",
    "description": "Redirect beams of light to solve temple puzzles.",
    "kind": "gd",
    "providerId": "383ad09b92c7446b9113cccc29630517",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "fireboy-watergirl-ice",
    "title": "Fireboy & Watergirl 3: Ice Temple",
    "description": "Navigate ice, slippery platforms and freezing puzzles.",
    "kind": "gd",
    "providerId": "f3a6e1ac0a77412289cbac47658b2b68",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "fireboy-watergirl-crystal",
    "title": "Fireboy & Watergirl 4: Crystal Temple",
    "description": "Coordinate both heroes through colored teleporters.",
    "kind": "gd",
    "providerId": "3790681b69584409b7f681a8e400102d",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "fireboy-watergirl-elements",
    "title": "Fireboy & Watergirl 5: Elements",
    "description": "Explore multiple elemental temples and their distinct challenges.",
    "kind": "gd",
    "providerId": "03f124074b0049f89fdace0cacf8ead5",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "fireboy-watergirl-fairy-tales",
    "title": "Fireboy & Watergirl 6: Fairy Tales",
    "description": "Use helpful fairies to solve new cooperative puzzles.",
    "kind": "gd",
    "providerId": "56da8a54fe204845b34ccff750d4a60b",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "fireboy-watergirl-friends",
    "title": "Fireboy & Watergirl 7: And Friends",
    "description": "Control additional friends alongside the two heroes in new temple levels.",
    "kind": "gd",
    "providerId": "d4a3629101574bc39bd8f9d1888ca58e",
    "mode": "Solo / local co-op",
    "credit": "Oslo Albet"
  },
  {
    "id": "bullet-heaven-2",
    "title": "Bullet Heaven 2",
    "description": "Dodge patterned volleys, battle bosses and unlock new characters in the free Flash edition.",
    "kind": "flash",
    "mode": "Solo / local co-op candidate",
    "credit": "Matt Roszak / Kupo Games"
  }
].map(Object.freeze));
export const getGame = id => games.find(g=>g.id===id);
export function gameURL(game,pageURL,enabled=false){
 if(!enabled || game?.kind!=='gd' || !games.includes(game)) throw new Error('Publisher approval required');
 const page=new URL(pageURL);
 if(page.protocol!=='https:')throw new Error('HTTPS publisher page required');
 const url=new URL('https://html5.gamedistribution.com/'+game.providerId+'/');
 url.searchParams.set('gd_sdk_referrer_url',page.href);
 return url.href;
}
