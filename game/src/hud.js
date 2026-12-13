// The interface that stays out of the water: a slim top bar, spot tabs, the market
// ledger pricing the day on the right, and big readable meters for power and tension.
import { SPOTS, GEAR, RARITY_STARS, RARITY_NAME } from './species.js';
import { W, H, panel, text, rr, drawFish } from './render.js';

function bar(ctx, x, y, w, h, frac, fill, back = 'rgba(255,255,255,0.16)') {
  ctx.fillStyle = back;
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = fill;
    rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fill();
  }
}

function drawTopBar(ctx, day) {
  panel(ctx, 14, 12, 742, 56, 0.88);
  text(ctx, 'LAST TIDE LEDGER', 30, 40, 25, '#ffd98a', 'left', 900);
  text(ctx, `Day ${day.day} · ${day.clock} ${day.phaseOfDay.name}`, 292, 40, 22, '#ffffff');
  text(ctx, `🪙 ${day.coins}`, 520, 40, 23, '#ffe9b0');
  text(ctx, `🎣 caught ${day.caught}`, 626, 40, 22, '#bfe8ff');
  // quota progress under the bar
  panel(ctx, 14, 74, 742, 34, 0.85);
  text(ctx, `Market quota ${day.dayWorth} / ${day.quota} coins`, 30, 91, 18, '#e8f2f8');
  bar(ctx, 330, 83, 300, 16, day.dayWorth / day.quota, day.dayWorth >= day.quota ? '#7dd87d' : '#ffb36b');
  text(ctx, day.dayWorth >= day.quota ? 'QUOTA MET ✓' : `${day.quota - day.dayWorth} to go`, 644, 91, 17, day.dayWorth >= day.quota ? '#9fe89f' : '#ffd9a0');
  // spot tabs
  SPOTS.forEach((spot, i) => {
    const x = 14 + i * 188;
    const active = day.spot === spot.id;
    panel(ctx, x, 114, 180, 40, active ? 0.9 : 0.55);
    if (active) { ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.6; rr(ctx, x, 114, 180, 40, 14); ctx.stroke(); }
    text(ctx, `${spot.key} ${spot.name}`, x + 90, 134, 16.5, active ? '#ffd98a' : '#cfe0ea', 'center');
  });
}

function drawLedger(ctx, day) {
  const x = 952; const y = 12; const w = 314;
  const rows = day.ledger.slice(-7);
  const h = 118 + Math.max(1, rows.length) * 30 + 74;
  panel(ctx, x, y, w, h, 0.82);
  text(ctx, '📒 MARKET LEDGER', x + 18, y + 28, 20, '#ffd98a', 'left', 900);
  text(ctx, `🎣${day.caught} · 💨${day.escaped}`, x + w - 16, y + 28, 16, '#bfe8ff', 'right');
  ctx.strokeStyle = 'rgba(255,220,160,0.4)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 48); ctx.lineTo(x + w - 16, y + 48); ctx.stroke();
  if (!rows.length) text(ctx, 'No fish yet — the ledger waits.', x + 18, y + 76, 17, '#cfe0ea');
  rows.forEach((f, i) => {
    const ry = y + 72 + i * 30;
    ctx.fillStyle = f.species.body;
    ctx.beginPath(); ctx.arc(x + 26, ry, 8, 0, 7); ctx.fill();
    text(ctx, f.species.name, x + 44, ry, 17.5, '#ffffff');
    text(ctx, `${f.kg.toFixed(1)}kg`, x + w - 84, ry, 16.5, '#cfe0ea', 'right');
    text(ctx, `${f.price}c`, x + w - 16, ry, 18, '#ffe9b0', 'right');
  });
  const ty = y + 72 + Math.max(1, rows.length) * 30 + 14;
  ctx.beginPath(); ctx.moveTo(x + 16, ty - 14); ctx.lineTo(x + w - 16, ty - 14); ctx.stroke();
  text(ctx, `Creel ${day.creelValue}c`, x + 18, ty + 8, 18, '#e8f2f8');
  text(ctx, `Day worth ${day.dayWorth}c`, x + w - 16, ty + 8, 19, '#ffd98a', 'right', 900);
  text(ctx, 'S sell creel · B shop', x + 18, ty + 36, 15.5, '#9fb8c8');
}

function drawMeters(ctx, day, t) {
  if (day.phase === 'charge') {
    const x = 340; const y = 596; const w = 600;
    panel(ctx, x - 18, y - 44, w + 36, 96, 0.8);
    text(ctx, 'CAST POWER — release in the green!', x + w / 2, y - 20, 21, '#ffd98a', 'center', 900);
    bar(ctx, x, y, w, 26, 1, 'rgba(255,255,255,0.14)');
    ctx.fillStyle = 'rgba(110,220,130,0.85)';
    ctx.fillRect(x + w * 0.68, y, w * 0.2, 26);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + w * day.power - 3, y - 6, 6, 38);
    text(ctx, 'short', x + 6, y + 44, 15, '#cfe0ea');
    text(ctx, 'sweet spot', x + w * 0.78, y + 44, 15, '#9fe89f', 'center');
    text(ctx, 'wild', x + w - 6, y + 44, 15, '#ffb0a0', 'right');
  }
  if (day.phase === 'fight' && day.fight) {
    const f = day.fight;
    const x = 300; const y = 588; const w = 680;
    panel(ctx, x - 18, y - 52, w + 36, 128, 0.84);
    const running = f.mode === 'run';
    text(ctx, running ? '⚠ IT RUNS — EASE OFF!' : 'IT RESTS — HOLD SPACE, REEL!',
      x + w / 2, y - 28, 25, running ? '#ff9d7a' : '#9fe89f', 'center', 900);
    text(ctx, 'LINE TENSION', x, y + 6, 16, '#cfe0ea');
    const frac = f.tension / day.line.tensionCap;
    bar(ctx, x + 128, y - 6, w - 128, 24, frac, frac > 0.78 ? '#ff5a47' : frac > 0.5 ? '#ffb36b' : '#7dd87d');
    text(ctx, frac > 0.78 ? 'SNAPPING!' : `${Math.round(frac * 100)}%`, x + w - 6, y + 6, 16, '#fff', 'right', 900);
    text(ctx, 'DISTANCE', x, y + 40, 16, '#cfe0ea');
    bar(ctx, x + 128, y + 28, w - 128, 18, 1 - f.distance / 42, '#6fc3e8');
    text(ctx, `${Math.max(0, f.distance).toFixed(0)} m to land it`, x + w - 6, y + 40, 16, '#bfe8ff', 'right');
    if (f.slack > 0.35) {
      text(ctx, `Hook slipping… ${(f.slack * 100).toFixed(0)}%`, x + w / 2, y + 66, 17,
        `rgba(255,${Math.round(200 - f.slack * 120)},120,1)`, 'center', 900);
    }
  }
}

function drawMessage(ctx, day) {
  panel(ctx, 190, H - 52, 900, 40, 0.72);
  text(ctx, day.message, W / 2, H - 32, 19.5, '#ffffff', 'center');
}

function drawCatchCard(ctx, day, t) {
  const f = day.lastCatch;
  if (!f) return;
  const x = 400; const y = 150; const w = 480; const h = 210;
  panel(ctx, x, y, w, h, 0.92);
  ctx.strokeStyle = f.species.rarity >= 4 ? '#ffd23d' : 'rgba(255,220,160,0.5)';
  ctx.lineWidth = f.species.rarity >= 4 ? 3.4 : 1.6;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, 'CAUGHT!', x + w / 2, y + 34, 30, '#ffd98a', 'center', 900);
  drawFish(ctx, f.species, x + w / 2, y + 96, 190, Math.sin(t * 4) * 0.06, 1);
  text(ctx, `${f.species.name}  ${RARITY_STARS[f.species.rarity]}`, x + w / 2, y + 146, 25, '#ffffff', 'center', 900);
  text(ctx, `${f.kg.toFixed(1)} kg · ${RARITY_NAME[f.species.rarity]} · sells for ${f.price} coins`,
    x + w / 2, y + 178, 19, '#ffe9b0', 'center');
  text(ctx, 'SPACE to cast again', x + w / 2, y + h + 26, 17, '#e8f2f8', 'center');
}

const SHOP_ROWS = [
  { kind: 'rod', key: 'R', label: 'Rod — reel speed & true casts' },
  { kind: 'line', key: 'L', label: 'Line — tension before it snaps' },
  { kind: 'bait', key: 'T', label: 'Bait — sooner bites, rarer fish' },
];

function drawShop(ctx, day) {
  ctx.fillStyle = 'rgba(4,12,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  const x = 290; const y = 128; const w = 700; const h = 452;
  panel(ctx, x, y, w, h, 0.96);
  text(ctx, '🛒 TACKLE SHOP', x + 34, y + 44, 32, '#ffd98a', 'left', 900);
  text(ctx, `🪙 ${day.coins} coins`, x + w - 34, y + 44, 24, '#ffe9b0', 'right', 900);
  text(ctx, 'Gear changes the cast itself: faster reels, stronger line, bait the rare ones want.',
    x + 34, y + 82, 17.5, '#cfe0ea');
  SHOP_ROWS.forEach((row, i) => {
    const ry = y + 118 + i * 104;
    const owned = GEAR[row.kind][day.gear[row.kind]];
    const next = GEAR[row.kind][day.gear[row.kind] + 1];
    panel(ctx, x + 26, ry, w - 52, 92, 0.6);
    text(ctx, row.label, x + 48, ry + 24, 18, '#9fb8c8');
    text(ctx, owned.name, x + 48, ry + 56, 24, '#ffffff', 'left', 900);
    if (next) {
      const afford = day.coins >= next.price;
      text(ctx, `→ ${next.name}`, x + 302, ry + 42, 20, afford ? '#9fe89f' : '#ffb0a0', 'left', 900);
      text(ctx, next.note, x + 302, ry + 70, 14.5, '#cfe0ea');
      panel(ctx, x + w - 172, ry + 18, 128, 56, afford ? 0.95 : 0.5);
      text(ctx, `[${row.key}] ${next.price}c`, x + w - 108, ry + 46, 22, afford ? '#ffd98a' : '#8aa0b0', 'center', 900);
    } else {
      text(ctx, 'BEST IN THE ESTUARY ✓', x + w - 48, ry + 46, 20, '#9fe89f', 'right', 900);
    }
  });
  text(ctx, 'R / L / T to buy · B or Esc to close · S sells the creel', x + w / 2, y + h - 26, 17, '#cfe0ea', 'center');
}

function drawDayOver(ctx, day) {
  ctx.fillStyle = 'rgba(4,12,20,0.6)';
  ctx.fillRect(0, 0, W, H);
  const x = 340; const y = 150; const w = 600; const h = 400;
  panel(ctx, x, y, w, h, 0.96);
  text(ctx, day.won ? '🌙 QUOTA MET!' : '🌙 THE MARKET CLOSES', x + w / 2, y + 52, 36,
    day.won ? '#9fe89f' : '#ffb0a0', 'center', 900);
  text(ctx, day.message, x + w / 2, y + 98, 19, '#ffffff', 'center');
  const lines = [
    [`Fish caught`, `${day.caught}`],
    [`Fish escaped`, `${day.escaped}`],
    [`Day's worth`, `${day.soldTotal} coins`],
    [`Quota`, `${day.quota} coins`],
    [`Coins in purse`, `${day.coins}`],
    [`Best catch`, day.ledger.length
      ? (() => { const b = day.ledger.reduce((a, f) => (f.price > a.price ? f : a)); return `${b.species.name} ${b.kg.toFixed(1)}kg · ${b.price}c`; })()
      : '—'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, x + 70, y + 152 + i * 38, 20, '#cfe0ea');
    text(ctx, v, x + w - 70, y + 152 + i * 38, 21, '#ffe9b0', 'right', 900);
  });
  text(ctx, `SPACE — Day ${day.day + 1}, quota ${Math.round(day.quota * 1.35)} coins`, x + w / 2, y + h - 34, 20, '#ffd98a', 'center', 900);
}

export function drawHud(ctx, day, view) {
  drawTopBar(ctx, day);
  drawLedger(ctx, day);
  drawMeters(ctx, day, view.t);
  if (day.phase === 'caught') drawCatchCard(ctx, day, view.t);
  if (day.phase === 'dayover') drawDayOver(ctx, day);
  if (view.shopOpen) drawShop(ctx, day);
  else drawMessage(ctx, day);
  if (day.phase === 'aim' && !view.shopOpen) {
    text(ctx, 'Mouse aims · hold SPACE, release in the green · 1–4 spots · B shop · S sell',
      W / 2, H - 74, 16.5, 'rgba(232,242,248,0.92)', 'center');
  }
}
