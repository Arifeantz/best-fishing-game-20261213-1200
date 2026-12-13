// The day itself: casting, the bite, the fight, the creel and the market ledger.
// Pure logic with a seeded rng, so a shot scene or a test can replay a day exactly.
import { SPECIES, SPOTS, GEAR, phaseAt } from './species.js';

export const DAY_START = 6;      // 06:00, first light on the estuary
export const DAY_END = 21;       // 21:00, the night market shutters come down
export const CAST_MINUTES = 30;  // a cast, a wait and a fight eat about half an hour

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class Day {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.day = 1;
    this.hour = DAY_START;
    this.coins = 60;
    this.quota = 1500;
    this.spot = 'jetty';
    this.gear = { rod: 0, line: 0, bait: 0 };
    this.creel = [];        // unsold fish: {species, kg, price}
    this.ledger = [];       // every catch today, sold or not, in order
    this.caught = 0;
    this.escaped = 0;
    this.soldTotal = 0;
    this.phase = 'aim';     // aim | charge | wait | bite | fight | caught | dayover
    this.power = 0;
    this.castQuality = 0;   // 0..1, how sweet the cast was
    this.bobber = { x: 0.62, depth: 0.5 };
    this.wait = null;
    this.fight = null;
    this.lastCatch = null;
    this.message = 'Hold SPACE to charge your cast. Release in the green.';
    this.events = [];       // drained by the renderer for sound and splashes
  }

  get clock() {
    const h = Math.floor(this.hour);
    const m = Math.floor((this.hour - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  get phaseOfDay() { return phaseAt(this.hour); }
  get creelValue() { return this.creel.reduce((sum, f) => sum + f.price, 0); }
  get dayWorth() { return this.soldTotal + this.creelValue; }
  get rod() { return GEAR.rod[this.gear.rod]; }
  get line() { return GEAR.line[this.gear.line]; }
  get bait() { return GEAR.bait[this.gear.bait]; }

  emit(type, data = {}) { this.events.push({ type, ...data }); }

  setSpot(id) {
    if (this.phase !== 'aim' || !SPOTS.some((s) => s.id === id)) return false;
    this.spot = id;
    this.message = `${SPOTS.find((s) => s.id === id).name}. ${SPOTS.find((s) => s.id === id).hint}.`;
    this.emit('spot');
    return true;
  }

  // --- casting -------------------------------------------------------------
  beginCharge() {
    if (this.phase !== 'aim') return;
    this.phase = 'charge';
    this.power = 0;
    this.powerDir = 1;
  }

  releaseCast(aimX) {
    if (this.phase !== 'charge') return;
    const sweet = 0.78; // the green band on the power bar
    const off = Math.abs(this.power - sweet);
    this.castQuality = Math.max(0, 1 - off * 2.4);
    const wobble = (this.rng() - 0.5) * 0.16 * this.rod.aim * (1 - this.castQuality);
    this.bobber.x = Math.min(0.97, Math.max(0.34, aimX * (0.55 + this.power * 0.55) + wobble));
    this.bobber.depth = Math.min(1, Math.max(0, (this.bobber.x - 0.34) / 0.63));
    this.hour += CAST_MINUTES / 60;
    this.phase = 'wait';
    const speed = this.bait.biteSpeed * (0.7 + this.castQuality * 0.7);
    this.wait = {
      t: 0,
      biteAt: (2.2 + this.rng() * 4.5) / speed,
      nibbles: [0.35, 0.62, 0.85].map((f) => f * (2.2 + this.rng() * 4.5) / speed),
      nibbleIdx: 0,
      fish: this.rollFish(),
    };
    this.message = this.castQuality > 0.85 ? 'Perfect cast — right on the seam. Watch the bobber…'
      : this.castQuality > 0.5 ? 'Good cast. Watch the bobber…'
      : 'Sloppy cast. The fish will take their time…';
    this.emit('cast', { quality: this.castQuality });
  }

  rollFish() {
    const phase = this.phaseOfDay.id;
    const weights = SPECIES.map((sp) => {
      let w = (sp.spots[this.spot] || 0) * (sp.times[phase] || 0);
      w /= [1, 1, 2.4, 5.5, 12, 30][sp.rarity]; // rarity must actually be rare
      // Far, sweet casts reach the deep fish; short casts stay with the small fry.
      w *= 0.45 + this.bobber.depth * (sp.rarity >= 3 ? 1.5 : 0.55);
      if (sp.rarity >= 3) w *= this.bait.rareBoost;
      return w;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return SPECIES[0];
    let roll = this.rng() * total;
    for (let i = 0; i < SPECIES.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) return SPECIES[i];
    }
    return SPECIES[SPECIES.length - 1];
  }

  // --- the bite ------------------------------------------------------------
  strike() {
    if (this.phase === 'wait') {
      this.message = 'Too soon! You yanked the bait away from a nibbling fish.';
      this.emit('scare');
      this.endCast();
      return;
    }
    if (this.phase !== 'bite') return;
    const sp = this.wait.fish;
    const kg = sp.kg[0] + Math.pow(this.rng(), 1.6) * (sp.kg[1] - sp.kg[0]);
    this.fight = {
      species: sp, kg,
      distance: 19 + this.bobber.depth * 23,  // metres of line out
      tension: 18,
      slack: 0,                                // builds while a running fish is ignored
      mode: 'run',                             // run | rest — read it, don't mash
      modeT: 0,
      runFor: 1.1 + this.rng() * 1.2,
      restFor: 1.4 + this.rng() * 1.4,
      reeling: false,
    };
    this.phase = 'fight';
    this.message = `Hooked! Something ${sp.strength > 0.7 ? 'heavy' : 'lively'} is on. Ease off while it runs!`;
    this.emit('hook', { rarity: sp.rarity });
  }

  endCast() {
    this.wait = null;
    this.fight = null;
    if (this.hour >= DAY_END) return this.endDay();
    this.phase = 'aim';
  }

  // --- the fight -----------------------------------------------------------
  stepFight(dt) {
    const f = this.fight;
    const sp = f.species;
    f.modeT += dt;
    if (f.mode === 'run' && f.modeT >= f.runFor) {
      f.mode = 'rest'; f.modeT = 0; f.restFor = (1.3 + this.rng() * 1.5) * (1.15 - sp.strength * 0.5);
      this.message = 'It is resting — REEL NOW!';
      this.emit('rest');
    } else if (f.mode === 'rest' && f.modeT >= f.restFor) {
      f.mode = 'run'; f.modeT = 0; f.runFor = (0.9 + this.rng() * 1.3) * (0.6 + sp.strength);
      this.message = 'It runs! Ease off or the line snaps!';
      this.emit('run');
    }

    if (f.reeling) {
      const gain = (f.mode === 'rest' ? 9.5 : 2.6) * this.rod.reel;
      f.distance -= gain * dt;
      const load = f.mode === 'run' ? 46 + sp.strength * 55 : 13 + sp.strength * 16;
      f.tension += load * dt;
      f.slack = Math.max(0, f.slack - dt * 2);
    } else {
      f.tension -= 34 * dt;
      if (f.mode === 'run') {
        f.distance += (1.8 + sp.strength * 3) * dt;   // a running fish takes line
        f.slack += dt * (0.13 + sp.strength * 0.2);   // …and slowly shakes the hook loose
      }
    }
    f.tension = Math.max(0, f.tension);
    f.distance = Math.min(80, f.distance);

    if (f.tension >= this.line.tensionCap) {
      this.escaped += 1;
      this.message = `SNAP! The ${sp.name} took your ${this.line.name.toLowerCase()} with it.`;
      this.emit('snap');
      return this.endCast();
    }
    if (f.slack >= 1) {
      this.escaped += 1;
      this.message = `It shook the hook loose while you gave it slack. The ${sp.name} is gone.`;
      this.emit('escape');
      return this.endCast();
    }
    if (f.distance <= 0) return this.landFish();
  }

  landFish() {
    const f = this.fight;
    const price = Math.round(f.kg * f.species.price);
    const entry = { species: f.species, kg: f.kg, price, at: this.clock, spot: this.spot };
    this.creel.push(entry);
    this.ledger.push(entry);
    this.caught += 1;
    this.lastCatch = entry;
    this.phase = 'caught';
    this.message = `${f.species.name}, ${f.kg.toFixed(1)} kg — worth ${price} coins at market.`;
    this.emit('caught', { rarity: f.species.rarity, price });
    this.fight = null;
    this.wait = null;
  }

  dismissCatch() {
    if (this.phase !== 'caught') return;
    if (this.hour >= DAY_END) return this.endDay();
    this.phase = 'aim';
    this.message = 'Hold SPACE to charge your cast. Release in the green.';
  }

  // --- market --------------------------------------------------------------
  sellCreel() {
    if (!this.creel.length) return 0;
    const total = this.creelValue;
    this.coins += total;
    this.soldTotal += total;
    this.creel = [];
    this.message = `Sold the creel for ${total} coins. The market ledger is pleased.`;
    this.emit('sell', { total });
    return total;
  }

  buy(kind) {
    const tier = this.gear[kind] + 1;
    const item = GEAR[kind][tier];
    if (!item || this.coins < item.price) return false;
    this.coins -= item.price;
    this.gear[kind] = tier;
    this.message = `Bought the ${item.name}. ${item.note}.`;
    this.emit('buy', { kind });
    return true;
  }

  endDay() {
    this.sellCreel();
    this.phase = 'dayover';
    this.won = this.soldTotal >= this.quota;
    this.message = this.won
      ? `Quota met! ${this.soldTotal} coins — the night market feasts tonight.`
      : `${this.soldTotal} of ${this.quota} coins. The stall rent is due anyway.`;
    this.emit('dayover', { won: this.won });
  }

  nextDay() {
    this.day += 1;
    this.hour = DAY_START;
    this.quota = Math.round(this.quota * 1.35);
    this.ledger = [];
    this.creel = [];
    this.caught = 0;
    this.escaped = 0;
    this.soldTotal = 0;
    this.phase = 'aim';
    this.message = `Day ${this.day}. The market wants ${this.quota} coins by 21:00.`;
  }

  // --- one tick ------------------------------------------------------------
  step(dt, input = {}) {
    if (this.phase === 'charge') {
      this.power += this.powerDir * dt * 1.15;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.phase === 'wait') {
      const w = this.wait;
      w.t += dt;
      if (w.nibbleIdx < w.nibbles.length && w.t >= w.nibbles[w.nibbleIdx]) {
        w.nibbleIdx += 1;
        this.emit('nibble');
      }
      if (w.t >= w.biteAt) {
        this.phase = 'bite';
        this.biteT = 0;
        this.message = 'BITE! Strike now — SPACE!';
        this.emit('bite');
      }
    } else if (this.phase === 'bite') {
      this.biteT += dt;
      if (this.biteT > 0.85) {
        this.message = 'Too slow — it stole the bait and left a ripple.';
        this.emit('stolen');
        this.endCast();
      }
    } else if (this.phase === 'fight') {
      this.fight.reeling = !!input.reel;
      this.stepFight(dt);
    }
  }
}
