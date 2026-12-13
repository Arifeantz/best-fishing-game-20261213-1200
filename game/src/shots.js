// Deterministic screenshot scenes (?shot=cover|spots|shop|night&seed=N). Each one
// sets a real Day to a moment a player reaches — mid-fight at dusk with the ledger
// already pricing seven fish, a dawn cast at the roots, the tackle shop at noon,
// a moonfish at the night pier — then the ordinary renderer draws it.
import { Day } from './state.js';
import { SPECIES } from './species.js';

function species(id) { return SPECIES.find((s) => s.id === id); }

function ledgerEntry(day, id, kg, at) {
  const sp = species(id);
  const entry = { species: sp, kg, price: Math.round(kg * sp.price), at, spot: day.spot };
  day.ledger.push(entry);
  day.creel.push(entry);
  day.caught += 1;
  return entry;
}

function startFight(day, id, kg, distance, tension, mode = 'run') {
  day.phase = 'fight';
  day.fight = {
    species: species(id), kg, distance, tension, slack: 0,
    mode, modeT: 0.4, runFor: 1.6, restFor: 1.8, reeling: false,
  };
  day.bobber = { x: 0.78, depth: 0.7 };
}

export function stageShot(name, seed = 1) {
  const day = new Day(seed);
  const view = { t: 7.58, dt: 0, aimX: 0.82, shopOpen: false };

  if (name === 'spots') {
    day.hour = 7.2;
    day.spot = 'roots';
    day.coins = 96;
    ledgerEntry(day, 'perch', 1.3, '06:40');
    ledgerEntry(day, 'mullet', 0.9, '07:02');
    day.message = 'Dawn at the Mangrove Roots — perch and barramundi hide here.';
    view.t = 3.1;
    return { day, view };
  }
  if (name === 'shop') {
    day.hour = 12.6;
    day.spot = 'channel';
    day.coins = 512;
    day.gear = { rod: 1, line: 0, bait: 1 };
    ledgerEntry(day, 'snapper', 2.1, '10:15');
    ledgerEntry(day, 'trevally', 3.4, '11:02');
    ledgerEntry(day, 'catfish', 2.8, '11:47');
    ledgerEntry(day, 'snapper', 1.7, '12:20');
    day.soldTotal = 214;
    day.message = 'Noon on the Deep Channel — spend the morning\'s catch.';
    view.shopOpen = true;
    view.t = 5.2;
    return { day, view };
  }
  if (name === 'night') {
    day.hour = 20.15;
    day.spot = 'pier';
    day.coins = 388;
    day.gear = { rod: 1, line: 1, bait: 2 };
    ledgerEntry(day, 'eel', 1.8, '18:52');
    ledgerEntry(day, 'catfish', 3.1, '19:20');
    ledgerEntry(day, 'eel', 1.4, '19:47');
    ledgerEntry(day, 'koi', 2.2, '20:02');
    day.soldTotal = 402;
    day.escaped = 2;
    startFight(day, 'moonfish', 2.1, 24, 58, 'run');
    day.message = 'A Moonfish under the market lamps — ease off while it runs!';
    return { day, view };
  }
  // cover: dusk at the Broken Jetty, a golden barramundi leaping on the line,
  // seven fish already counted and priced in the ledger beside it.
  day.hour = 17.55;
  day.spot = 'jetty';
  day.coins = 264;
  day.gear = { rod: 1, line: 1, bait: 1 };
  ledgerEntry(day, 'mullet', 1.0, '15:58');
  ledgerEntry(day, 'snapper', 2.4, '16:21');
  ledgerEntry(day, 'trevally', 4.2, '16:44');
  ledgerEntry(day, 'perch', 1.5, '17:03');
  ledgerEntry(day, 'snapper', 1.9, '17:19');
  ledgerEntry(day, 'trevally', 3.1, '17:31');
  day.soldTotal = 188;
  day.escaped = 1;
  startFight(day, 'barramundi', 5.8, 30, 84, 'run');
  day.message = 'Golden Barramundi on the line! Ease off while it runs!';
  return { day, view };
}
