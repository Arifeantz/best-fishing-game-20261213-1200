// Last Tide Ledger — one day on a mangrove estuary, priced fish by fish.
// Cast into the sweet spot, read the nibbles, strike on the bite, then fight the
// run/rest rhythm without snapping the line; sell the creel, buy gear that changes
// the cast, and meet the night market's quota by 21:00.
import { Day } from './state.js';
import { Renderer, W, H } from './render.js';
import { drawHud } from './hud.js';
import { Input } from './input.js';
import { unlockAudio, playEvent } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const renderer = new Renderer();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

if (shot) {
  // A staged moment of the real game, drawn once for the screenshot.
  const { day, view } = stageShot(shot, seed);
  if (day.phase === 'fight') {
    const bobX = day.bobber.x * W;
    for (let i = 0; i < 42; i += 1) {
      const a = (i / 42) * Math.PI;
      renderer.particles.push({
        x: 720 + Math.cos(a) * (30 + (i % 7) * 13),
        y: 352 - Math.sin(a) * (18 + (i % 5) * 16),
        vx: 0, vy: 0, life: 1, r: 2 + (i % 4),
      });
    }
    renderer.particles.push({ x: bobX, y: 346, vx: 0, vy: 0, life: 1, r: 3 });
  }
  renderer.draw(ctx, day, view);
  drawHud(ctx, day, view);
  status.textContent = day.message;
} else {
  const day = new Day((Math.random() * 1e9) >>> 0);
  const input = new Input(canvas, day, {
    onAnyKey: unlockAudio,
    onShopToggle: () => {},
  });
  let last = performance.now();
  let t = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    if (!input.shopOpen) day.step(dt, { reel: input.reeling });
    for (const ev of day.events.splice(0)) {
      playEvent(ev.type, ev);
      const bob = { x: day.bobber.x * W, y: 340 };
      if (ev.type === 'bite' || ev.type === 'hook') renderer.splash(bob.x, bob.y, 34, 1.2);
      if (ev.type === 'cast') renderer.splash(bob.x, bob.y, 18, 0.7);
      if (ev.type === 'caught') renderer.splash(440, 380, 40, 1.3);
      if (ev.type === 'snap' || ev.type === 'escape') renderer.splash(700, 350, 26, 1);
      if (ev.type === 'nibble') renderer.splash(bob.x, bob.y, 6, 0.4);
    }
    const view = { t, dt, aimX: input.aimX, shopOpen: input.shopOpen };
    renderer.draw(ctx, day, view);
    drawHud(ctx, day, view);
    if (status.textContent !== day.message) status.textContent = day.message;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
