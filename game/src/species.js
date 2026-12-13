// The estuary's fish, spots and gear. Every number the day is priced by lives here:
// what bites where, when it bites, how hard it pulls, and what the market pays per kilo.

// rarity: 1 common .. 5 legendary. strength: how hard it runs in the fight (0..1).
// price: coins per kilo. spots/times: bite weights per spot id and day phase.
export const SPECIES = [
  { id: 'mullet',   name: 'Silver Mullet',    rarity: 1, kg: [0.3, 1.1], price: 14,  strength: 0.25, body: '#b9c8cc', belly: '#eef3ee', fin: '#7e979e', pattern: 'plain',   spots: { roots: 5, jetty: 6, channel: 3, pier: 4 }, times: { dawn: 5, noon: 5, dusk: 4, night: 2 } },
  { id: 'perch',    name: 'Mangrove Perch',   rarity: 1, kg: [0.4, 1.6], price: 18,  strength: 0.35, body: '#8a6b45', belly: '#e5cf9f', fin: '#5f472c', pattern: 'bars',    spots: { roots: 7, jetty: 3, channel: 1, pier: 2 }, times: { dawn: 6, noon: 3, dusk: 5, night: 1 } },
  { id: 'catfish',  name: 'Mud Catfish',      rarity: 2, kg: [0.8, 3.4], price: 22,  strength: 0.5,  body: '#5b5f66', belly: '#c9c4b4', fin: '#3d4046', pattern: 'whiskers',spots: { roots: 5, jetty: 2, channel: 4, pier: 3 }, times: { dawn: 3, noon: 2, dusk: 5, night: 6 } },
  { id: 'snapper',  name: 'Copper Snapper',   rarity: 2, kg: [0.6, 2.6], price: 34,  strength: 0.55, body: '#c96f4a', belly: '#f2c99b', fin: '#96492c', pattern: 'plain',   spots: { roots: 1, jetty: 5, channel: 5, pier: 2 }, times: { dawn: 4, noon: 5, dusk: 4, night: 1 } },
  { id: 'trevally', name: 'Jetty Trevally',   rarity: 3, kg: [1.2, 4.8], price: 46,  strength: 0.72, body: '#7fa3b8', belly: '#e8f0e9', fin: '#4d7186', pattern: 'stripe',  spots: { roots: 0, jetty: 6, channel: 4, pier: 1 }, times: { dawn: 6, noon: 3, dusk: 5, night: 0 } },
  { id: 'barramundi',name:'Golden Barramundi',rarity: 3, kg: [1.5, 6.5], price: 58,  strength: 0.78, body: '#c9a44e', belly: '#f4e3ae', fin: '#96742f', pattern: 'scales',  spots: { roots: 4, jetty: 1, channel: 4, pier: 0 }, times: { dawn: 5, noon: 1, dusk: 6, night: 2 } },
  { id: 'eel',      name: 'Lantern Eel',      rarity: 3, kg: [0.5, 2.2], price: 64,  strength: 0.6,  body: '#3f6b5e', belly: '#bfe3c8', fin: '#2a4a40', pattern: 'glow',    spots: { roots: 3, jetty: 0, channel: 2, pier: 6 }, times: { dawn: 0, noon: 0, dusk: 3, night: 8 } },
  { id: 'stingray', name: 'Channel Stingray', rarity: 4, kg: [3.0, 11.0],price: 72,  strength: 0.9,  body: '#6e6257', belly: '#d8cdb8', fin: '#4c433a', pattern: 'ray',     spots: { roots: 0, jetty: 1, channel: 6, pier: 0 }, times: { dawn: 2, noon: 4, dusk: 4, night: 3 } },
  { id: 'grouper',  name: 'Old Grouper',      rarity: 4, kg: [2.5, 9.0], price: 88,  strength: 0.92, body: '#7a4a3a', belly: '#dcb08c', fin: '#54302a', pattern: 'spots',   spots: { roots: 2, jetty: 3, channel: 5, pier: 1 }, times: { dawn: 3, noon: 3, dusk: 5, night: 4 } },
  { id: 'koi',      name: 'Market Koi',       rarity: 5, kg: [1.0, 3.0], price: 240, strength: 0.66, body: '#f3ede0', belly: '#ffffff', fin: '#d96f4e', pattern: 'koi',     spots: { roots: 1, jetty: 0, channel: 0, pier: 3 }, times: { dawn: 2, noon: 2, dusk: 3, night: 3 } },
  { id: 'moonfish', name: 'Moonfish',         rarity: 5, kg: [0.8, 2.4], price: 310, strength: 0.7,  body: '#cfd8ea', belly: '#f6f8ff', fin: '#8fa3c8', pattern: 'moon',    spots: { roots: 0, jetty: 0, channel: 2, pier: 4 }, times: { dawn: 0, noon: 0, dusk: 1, night: 7 } },
];

export const SPOTS = [
  { id: 'roots',   name: 'Mangrove Roots', key: '1', hint: 'Perch & barramundi hide in the roots', depth: 'shallow, snaggy' },
  { id: 'jetty',   name: 'Broken Jetty',   key: '2', hint: 'Trevally patrol the pylons at dawn', depth: 'mid-water' },
  { id: 'channel', name: 'Deep Channel',   key: '3', hint: 'Stingrays and old grouper, far casts', depth: 'deep, far' },
  { id: 'pier',    name: 'Night Market Pier', key: '4', hint: 'Eels and moonfish after dark', depth: 'lamp-lit' },
];

export const PHASES = [
  { id: 'dawn',  name: 'Dawn',  from: 6,  to: 9.5 },
  { id: 'noon',  name: 'Noon',  from: 9.5, to: 15.5 },
  { id: 'dusk',  name: 'Dusk',  from: 15.5, to: 18.5 },
  { id: 'night', name: 'Night', from: 18.5, to: 21 },
];

export function phaseAt(hour) {
  for (const p of PHASES) if (hour >= p.from && hour < p.to) return p;
  return PHASES[PHASES.length - 1];
}

// Gear ladders. Each tier changes the cast itself, not just a number on a card.
export const GEAR = {
  rod: [
    { name: 'Bamboo Rod',    price: 0,   reel: 1.0,  aim: 1.0,  note: 'Grandfather\'s bamboo' },
    { name: 'Split-Cane Rod',price: 420, reel: 1.3,  aim: 0.62, note: 'Reels 30% faster, casts true' },
    { name: 'Carbon Rod',    price: 1140, reel: 1.65, aim: 0.38, note: 'Reels 65% faster, casts true' },
  ],
  line: [
    { name: 'Twine Line',    price: 0,   tensionCap: 100, note: 'Snaps if you bully it' },
    { name: 'Braided Line',  price: 360, tensionCap: 140, note: '+40% tension before it snaps' },
    { name: 'Steel Leader',  price: 960, tensionCap: 190, note: '+90% tension before it snaps' },
  ],
  bait: [
    { name: 'Dough Balls',   price: 0,   biteSpeed: 1.0,  rareBoost: 1.0, note: 'Honest dough' },
    { name: 'River Prawns',  price: 270, biteSpeed: 1.45, rareBoost: 1.5, note: 'Bites sooner, rarer fish' },
    { name: 'Glow Lure',     price: 780, biteSpeed: 1.8,  rareBoost: 2.4, note: 'Night fish cannot resist it' },
  ],
};

export const RARITY_STARS = ['', '★', '★★', '★★★', '★★★★', '★★★★★'];
export const RARITY_NAME = ['', 'common', 'uncommon', 'rare', 'epic', 'legendary'];
