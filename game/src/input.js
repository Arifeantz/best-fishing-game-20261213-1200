// Keyboard and mouse, translated into the day's verbs: charge, strike, reel,
// move spot, open the shop, sell the creel. Holding is the whole language.
export class Input {
  constructor(canvas, day, hooks) {
    this.day = day;
    this.hooks = hooks;      // { onShopToggle, onAnyKey }
    this.aimX = 0.72;        // where on the water the cast is pointed, 0..1
    this.holding = false;
    this.shopOpen = false;

    const press = () => {
      hooks.onAnyKey();
      if (this.shopOpen) return;
      if (day.phase === 'aim') { day.beginCharge(); this.holding = true; }
      else if (day.phase === 'wait' || day.phase === 'bite') day.strike();
      else if (day.phase === 'caught') day.dismissCatch();
      else if (day.phase === 'dayover') day.nextDay();
      else if (day.phase === 'fight') this.holding = true;
    };
    const release = () => {
      if (day.phase === 'charge') day.releaseCast(this.aimX);
      this.holding = false;
    };
    this.press = press;
    this.release = release;

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
      else if (k >= '1' && k <= '4') day.setSpot(['roots', 'jetty', 'channel', 'pier'][Number(k) - 1]);
      else if (k === 'b' || k === 'tab') { e.preventDefault(); this.shopOpen = !this.shopOpen; hooks.onShopToggle(this.shopOpen); }
      else if (k === 's') day.sellCreel();
      else if (this.shopOpen && k === 'r') day.buy('rod');
      else if (this.shopOpen && k === 'l') day.buy('line');
      else if (this.shopOpen && k === 't') day.buy('bait');
      else if (k === 'escape') { this.shopOpen = false; hooks.onShopToggle(false); }
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') release();
    });
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.aimX = Math.min(0.98, Math.max(0.3, (e.clientX - rect.left) / rect.width));
    });
    canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
    window.addEventListener('pointerup', release);
  }

  get reeling() { return this.holding && this.day.phase === 'fight'; }
}
