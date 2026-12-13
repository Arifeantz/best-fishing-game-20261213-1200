// The estuary on canvas: sky and water that carry the hour, four spots with their
// own silhouettes, an angler whose rod bends with the tension, and fish drawn as
// their species. Everything is shapes — no image files, nothing to load.
import { SPOTS, RARITY_STARS } from './species.js';

export const W = 1280;
export const H = 720;
const HORIZON = 252;

const PALETTES = {
  dawn:  { sky: ['#2e4a6b', '#e8906f', '#ffd9a0'], sun: '#ffdf9e', sunY: 218, water: ['#3d7a8c', '#173f52'], glow: 'rgba(255,190,120,', dark: false },
  noon:  { sky: ['#3a7bd5', '#7ec3e8', '#cfeef5'], sun: '#fff6d8', sunY: 84,  water: ['#2e8aa8', '#0f4a63'], glow: 'rgba(255,250,210,', dark: false },
  dusk:  { sky: ['#3b2d5e', '#c65d63', '#ffb36b'], sun: '#ffb36b', sunY: 228, water: ['#4a5f8a', '#1c2b4a'], glow: 'rgba(255,160,90,', dark: false },
  night: { sky: ['#0b1026', '#1b2a4a', '#2c4468'], sun: '#f4f0dc', sunY: 92,  water: ['#1d3a55', '#081826'], glow: 'rgba(200,220,255,', dark: true },
};

function seeded(n) { let s = n; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const STARS = Array.from({ length: 90 }, (_, i) => { const r = seeded(i * 7 + 3); return { x: r() * W, y: r() * 210, r: 0.6 + r() * 1.6, tw: r() * 6 }; });
const REEDS = Array.from({ length: 46 }, (_, i) => { const r = seeded(i * 13 + 5); return { x: 330 + r() * 930, h: 26 + r() * 54, lean: (r() - 0.5) * 14, ph: r() * 6 }; });
const AMBIENT_FISH = Array.from({ length: 7 }, (_, i) => { const r = seeded(i * 29 + 11); return { x: r(), y: 0.55 + r() * 0.4, sp: 0.008 + r() * 0.02, dir: r() > 0.5 ? 1 : -1, size: 14 + r() * 26 }; });

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(10,22,32,${alpha})`;
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = '#fff', align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(str, x + 1.5, y + 1.5);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawFish(ctx, sp, x, y, size, angle = 0, flip = 1, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;
  const L = size;           // body length
  const B = size * 0.34;    // body depth
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.72, -B * 0.85);
  ctx.lineTo(-L * 0.64, 0);
  ctx.lineTo(-L * 0.72, B * 0.85);
  ctx.closePath();
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -B, 0, B);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.65, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.55, 0);
  ctx.quadraticCurveTo(L * 0.2, -B, -L * 0.25, -B * 0.72);
  ctx.quadraticCurveTo(-L * 0.5, -B * 0.3, -L * 0.5, 0);
  ctx.quadraticCurveTo(-L * 0.5, B * 0.3, -L * 0.25, B * 0.72);
  ctx.quadraticCurveTo(L * 0.2, B, L * 0.55, 0);
  ctx.fill();
  // patterns, clipped to the body
  ctx.save();
  ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(40,26,14,0.4)';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(-L * 0.34 + i * L * 0.2, -B, L * 0.09, B * 2);
  } else if (sp.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(20,50,80,0.55)';
    ctx.fillRect(-L * 0.5, -B * 0.18, L * 1.05, B * 0.36);
  } else if (sp.pattern === 'spots' || sp.pattern === 'koi') {
    ctx.fillStyle = sp.pattern === 'koi' ? 'rgba(217,111,78,0.85)' : 'rgba(50,28,18,0.5)';
    const r = seeded(sp.id.length * 31);
    for (let i = 0; i < 9; i += 1) {
      ctx.beginPath();
      ctx.ellipse(-L * 0.4 + r() * L * 0.85, (r() - 0.5) * B * 1.2, L * (0.05 + r() * 0.09), B * (0.16 + r() * 0.2), r(), 0, 7);
      ctx.fill();
    }
  } else if (sp.pattern === 'glow' || sp.pattern === 'moon') {
    ctx.fillStyle = sp.pattern === 'glow' ? 'rgba(140,255,190,0.9)' : 'rgba(255,255,240,0.95)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(-L * 0.36 + i * L * 0.15, Math.sin(i * 1.4) * B * 0.3, Math.max(2, L * 0.028), 0, 7);
      ctx.fill();
    }
    ctx.shadowColor = sp.pattern === 'glow' ? '#7dffbe' : '#eef2ff';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(L * 0.05, 0, L * 0.1, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(120,86,20,0.45)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-L * 0.3 + i * L * 0.17, 0, B * 0.62, -1.1, 1.1);
      ctx.stroke();
    }
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.1, -B * 0.8);
  ctx.quadraticCurveTo(L * 0.08, -B * 1.45, L * 0.3, -B * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.12, B * 0.35);
  ctx.quadraticCurveTo(L * 0.3, B * 1.05, L * 0.02, B * 0.95);
  ctx.closePath();
  ctx.fill();
  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = Math.max(1.4, L * 0.02);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.5, B * 0.18 * s);
      ctx.quadraticCurveTo(L * 0.78, B * 0.5 * s, L * 0.92, B * 0.24 * s);
      ctx.stroke();
    }
  }
  if (sp.pattern === 'ray') {
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, L * 0.62, B * 1.5, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = Math.max(2, L * 0.035);
    ctx.beginPath();
    ctx.moveTo(-L * 0.55, 0);
    ctx.quadraticCurveTo(-L * 1.15, B * 0.7, -L * 1.5, B * 0.2);
    ctx.stroke();
  }
  // eye + gill
  ctx.fillStyle = '#12202a';
  ctx.beginPath();
  ctx.arc(L * 0.38, -B * 0.28, Math.max(2.2, L * 0.045), 0, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(L * 0.395, -B * 0.34, Math.max(0.9, L * 0.018), 0, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = Math.max(1.4, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.24, 0, B * 0.72, -1.15, 1.15);
  ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, day, pal, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
  grad.addColorStop(0, pal.sky[0]);
  grad.addColorStop(0.62, pal.sky[1]);
  grad.addColorStop(1, pal.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, HORIZON + 30);
  if (pal.dark) {
    for (const s of STARS) {
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 1.7 + s.tw);
      ctx.fillStyle = '#e8eeff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // sun or moon, low over the water
  const sx = 880;
  const halo = ctx.createRadialGradient(sx, pal.sunY, 8, sx, pal.sunY, 190);
  halo.addColorStop(0, `${pal.glow}0.75)`);
  halo.addColorStop(1, `${pal.glow}0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 200, pal.sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sx, pal.sunY, pal.dark ? 30 : 40, 0, 7); ctx.fill();
  if (pal.dark) {
    ctx.fillStyle = 'rgba(180,190,215,0.5)';
    ctx.beginPath(); ctx.arc(sx - 10, pal.sunY - 6, 6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 12, pal.sunY + 10, 4.5, 0, 7); ctx.fill();
  }
  // drifting clouds
  ctx.fillStyle = pal.dark ? 'rgba(30,44,74,0.85)' : 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 317 + t * (4 + i)) % (W + 320)) - 160;
    const cy = 52 + i * 34;
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, r * 1.7, r * 0.55, 0, 0, 7); ctx.fill();
    }
  }
  // far mangrove shore
  ctx.fillStyle = pal.dark ? '#12233a' : '#2c5a4e';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON + 6);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, HORIZON - 14 - Math.abs(Math.sin(x * 0.011)) * 34 - Math.sin(x * 0.05) * 5);
  ctx.lineTo(W, HORIZON + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = pal.dark ? '#0c1a2c' : '#1f463c';
  ctx.fillRect(0, HORIZON - 4, W, 10);
}

function drawWater(ctx, day, pal, t) {
  const grad = ctx.createLinearGradient(0, HORIZON, 0, H);
  grad.addColorStop(0, pal.water[0]);
  grad.addColorStop(0.35, pal.water[1]);
  grad.addColorStop(1, '#06141f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // sun glitter path
  ctx.fillStyle = `${pal.glow}0.5)`;
  const r = seeded(99);
  for (let i = 0; i < 70; i += 1) {
    const y = HORIZON + 8 + r() * 190;
    const spread = 26 + (y - HORIZON) * 0.55;
    const x = 880 + (r() - 0.5) * spread * 2 + Math.sin(t * 2 + i) * 5;
    ctx.globalAlpha = 0.12 + r() * 0.4;
    ctx.fillRect(x, y, 14 + r() * 42, 2.4);
  }
  ctx.globalAlpha = 1;
  // light rays under the surface
  if (!pal.dark) {
    ctx.fillStyle = 'rgba(190,240,255,0.07)';
    for (let i = 0; i < 6; i += 1) {
      const x = 380 + i * 150 + Math.sin(t * 0.4 + i) * 18;
      ctx.beginPath();
      ctx.moveTo(x, HORIZON + 40);
      ctx.lineTo(x + 56, HORIZON + 40);
      ctx.lineTo(x + 150, H);
      ctx.lineTo(x + 40, H);
      ctx.closePath();
      ctx.fill();
    }
  }
  // ambient fish shadows cruising below
  for (const f of AMBIENT_FISH) {
    const fx = (((f.x + t * f.sp * f.dir) % 1.15) + 1.15) % 1.15;
    const x = 300 + fx * 980;
    const y = f.y * H + Math.sin(t * 1.3 + f.x * 9) * 7;
    drawFish(ctx, { body: 'rgba(8,30,44,0.55)', belly: 'rgba(8,30,44,0.4)', fin: 'rgba(8,30,44,0.5)', pattern: 'plain', id: 'shadow' },
      x, y, f.size * 2, 0, f.dir, 0.75);
  }
  // surface wavelets
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const y = HORIZON + 14 + (i % 6) * 26;
    const x = ((i * 173 + t * 26) % (W + 120)) - 60;
    ctx.globalAlpha = 0.14 + (i % 5) * 0.06;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 4, x + 46, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // reeds at the near edge
  ctx.strokeStyle = pal.dark ? '#14342a' : '#2e6b4f';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const reed of REEDS) {
    const sway = Math.sin(t * 1.4 + reed.ph) * 4;
    ctx.beginPath();
    ctx.moveTo(reed.x, H);
    ctx.quadraticCurveTo(reed.x + reed.lean * 0.4, H - reed.h * 0.6, reed.x + reed.lean + sway, H - reed.h);
    ctx.stroke();
  }
}

function drawSpotScenery(ctx, day, pal, t) {
  const dark = pal.dark;
  if (day.spot === 'roots') {
    // mangrove trunks with root arches standing in the water, right side
    for (const [x, s] of [[1010, 1.15], [1140, 0.9], [905, 0.7]]) {
      ctx.strokeStyle = dark ? '#1a2c22' : '#4a3826';
      ctx.lineWidth = 13 * s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, HORIZON + 130 * s); ctx.lineTo(x + 8 * s, HORIZON - 66 * s); ctx.stroke();
      ctx.lineWidth = 6 * s;
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        ctx.beginPath();
        ctx.moveTo(x + 4 * s, HORIZON + 66 * s);
        ctx.quadraticCurveTo(x + Math.sin(a) * 62 * s, HORIZON + 108 * s, x + Math.sin(a) * 84 * s, HORIZON + 138 * s);
        ctx.stroke();
      }
      ctx.fillStyle = dark ? '#16382c' : '#2f7a55';
      for (const [ox, oy, r] of [[0, -96, 58], [-46, -72, 42], [48, -74, 44], [4, -128, 40]]) {
        ctx.beginPath(); ctx.ellipse(x + ox * s, HORIZON + oy * s, r * s, r * 0.62 * s, 0, 0, 7); ctx.fill();
      }
    }
  } else if (day.spot === 'jetty') {
    // broken pylons marching into the channel
    for (let i = 0; i < 5; i += 1) {
      const x = 560 + i * 145;
      const top = HORIZON + 66 - i * 9 + (i === 2 ? 26 : 0);
      ctx.fillStyle = dark ? '#22303e' : '#5d4630';
      ctx.fillRect(x, top, 17, 190);
      ctx.fillStyle = dark ? '#2c3e4f' : '#75593c';
      ctx.fillRect(x - 3, top - 7, 23, 9);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x + 8, top + 118, 30 + Math.sin(t * 2 + i) * 5, 6, 0, 0, 7); ctx.stroke();
    }
    // a cormorant drying its wings on the tallest pylon
    ctx.fillStyle = dark ? '#0d1622' : '#1d2b33';
    ctx.beginPath(); ctx.ellipse(560 + 8, HORIZON + 34, 13, 19, 0.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(576, HORIZON + 16, 7.5, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(562, HORIZON + 30); ctx.lineTo(528, HORIZON + 6); ctx.lineTo(556, HORIZON + 48); ctx.closePath(); ctx.fill();
  } else if (day.spot === 'channel') {
    // channel buoy and a distant sampan
    const bx = 1005; const by = HORIZON + 92 + Math.sin(t * 1.6) * 5;
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath(); ctx.moveTo(bx - 22, by + 16); ctx.lineTo(bx, by - 34); ctx.lineTo(bx + 22, by + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2e3c8'; ctx.fillRect(bx - 13, by - 8, 26, 9);
    ctx.fillStyle = dark ? '#ffe9a3' : '#8a4a38';
    ctx.beginPath(); ctx.arc(bx, by - 40, 6, 0, 7); ctx.fill();
    if (dark) {
      const halo = ctx.createRadialGradient(bx, by - 40, 2, bx, by - 40, 70);
      halo.addColorStop(0, 'rgba(255,220,140,0.55)'); halo.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = halo; ctx.fillRect(bx - 72, by - 112, 144, 144);
    }
    ctx.fillStyle = dark ? '#16283e' : '#31556b';
    ctx.beginPath();
    ctx.moveTo(690, HORIZON + 26); ctx.lineTo(800, HORIZON + 26); ctx.lineTo(778, HORIZON + 42); ctx.lineTo(708, HORIZON + 42); ctx.closePath(); ctx.fill();
    ctx.fillRect(738, HORIZON + 2, 26, 24);
  } else {
    // night market pier: stalls and string lights behind the angler
    for (let i = 0; i < 3; i += 1) {
      const x = 430 + i * 235;
      ctx.fillStyle = dark ? '#1d2c44' : '#6b4a34';
      ctx.fillRect(x, HORIZON - 58, 150, 62);
      ctx.fillStyle = ['#b5524a', '#c98a3d', '#4a7a8c'][i];
      ctx.beginPath();
      ctx.moveTo(x - 12, HORIZON - 58); ctx.lineTo(x + 75, HORIZON - 96); ctx.lineTo(x + 162, HORIZON - 58); ctx.closePath(); ctx.fill();
      ctx.fillStyle = dark ? 'rgba(255,214,140,0.95)' : 'rgba(255,240,210,0.75)';
      ctx.fillRect(x + 14, HORIZON - 46, 122, 34);
    }
    ctx.strokeStyle = 'rgba(20,20,30,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(400, HORIZON - 118);
    ctx.quadraticCurveTo(800, HORIZON - 58, 1240, HORIZON - 118);
    ctx.stroke();
    for (let i = 0; i <= 16; i += 1) {
      const u = i / 16;
      const x = 400 + u * 840;
      const y = (1 - u) * (1 - u) * (HORIZON - 118) + 2 * (1 - u) * u * (HORIZON - 58) + u * u * (HORIZON - 118);
      const warm = i % 3 === 0 ? '#ffd98a' : i % 3 === 1 ? '#ff9d7a' : '#a8e6c9';
      ctx.fillStyle = warm;
      ctx.shadowColor = warm;
      ctx.shadowBlur = dark ? 16 : 4;
      ctx.beginPath(); ctx.arc(x, y + 7, 5, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}

const PIER_Y = 452;
function drawPierAndAngler(ctx, day, pal, t, rodTip) {
  // pier deck from the left bank
  ctx.fillStyle = pal.dark ? '#2a3648' : '#7a5a3c';
  ctx.fillRect(0, PIER_Y, 340, 16);
  ctx.fillStyle = pal.dark ? '#1f2a3a' : '#63482e';
  for (let x = 8; x < 340; x += 42) ctx.fillRect(x, PIER_Y, 4, 16);
  for (const x of [36, 150, 262, 322]) ctx.fillRect(x, PIER_Y + 14, 15, 210);
  // creel basket that fills as you catch
  const bx = 96; const by = PIER_Y - 34;
  ctx.fillStyle = '#a87c48';
  ctx.beginPath();
  ctx.moveTo(bx - 34, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 26, by + 34); ctx.lineTo(bx - 26, by + 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,54,26,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(bx - 32 + i * 3, by + 8 + i * 7); ctx.lineTo(bx + 32 - i * 3, by + 8 + i * 7); ctx.stroke(); }
  if (day.creel.length) {
    const top = day.creel[day.creel.length - 1];
    drawFish(ctx, top.species, bx + 4, by - 4, 62, -0.35, 1);
    text(ctx, `×${day.creel.length}`, bx + 44, by + 12, 21, '#ffe9b0', 'left');
  }
  // lantern on a post
  ctx.fillStyle = pal.dark ? '#1f2a3a' : '#63482e';
  ctx.fillRect(316, PIER_Y - 92, 7, 92);
  const lampGlow = pal.dark || day.phaseOfDay.id === 'dusk';
  if (lampGlow) {
    const halo = ctx.createRadialGradient(320, PIER_Y - 104, 4, 320, PIER_Y - 104, 120);
    halo.addColorStop(0, 'rgba(255,205,120,0.6)'); halo.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = halo; ctx.fillRect(196, PIER_Y - 228, 248, 248);
  }
  ctx.fillStyle = lampGlow ? '#ffd98a' : '#cbb98f';
  rr(ctx, 308, PIER_Y - 118, 24, 30, 6); ctx.fill();
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 2.4; ctx.stroke();

  // the angler: hat, shirt, bent knees, rod arm following the fight
  const ax = 212; const ay = PIER_Y;
  const lean = day.phase === 'fight' ? Math.min(0.3, day.fight.tension / 320) : day.phase === 'charge' ? -day.power * 0.22 : 0.04;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-lean * 0.4);
  ctx.strokeStyle = '#2e4055'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(-16, -28); ctx.lineTo(-20, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(18, -30); ctx.lineTo(26, 0); ctx.stroke();
  ctx.fillStyle = '#e2725b';
  rr(ctx, -17, -122, 36, 66, 12); ctx.fill();
  ctx.fillStyle = '#c95a45';
  rr(ctx, -17, -76, 36, 10, 5); ctx.fill();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(4, -140, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(4, -152, 34, 9, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -154, 17, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#e8b08a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(12, -108); ctx.lineTo(46, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -100); ctx.lineTo(38, -76); ctx.stroke();
  ctx.restore();
  // rod: a curve whose bend is the tension, tip returned for the line
  const hand = { x: ax + 46, y: ay - 92 };
  const bend = day.phase === 'fight' ? Math.min(1, day.fight.tension / day.line.tensionCap) : day.phase === 'charge' ? day.power * 0.55 : 0.12;
  const tip = { x: hand.x + 238 - bend * 66, y: hand.y - 168 + bend * 92 };
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hand.x - 34, hand.y + 26);
  ctx.quadraticCurveTo(hand.x + 150, hand.y - 128 + bend * 60, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hand.x + 6, hand.y + 8, 11, 0, 7); ctx.stroke();
  rodTip.x = tip.x; rodTip.y = tip.y;
  return hand;
}

function bobberPos(day, t) {
  const x = day.bobber.x * W;
  const dip = day.phase === 'bite' ? 13 : day.phase === 'wait' && day.wait && day.wait.nibbleIdx > 0 && (t % 1.4) < 0.18 ? 6 : 0;
  const y = HORIZON + 66 + day.bobber.depth * 30 + Math.sin(t * 2.1) * 3.4 + dip;
  return { x, y };
}

function drawLineAndFish(ctx, day, t, rodTip, particles) {
  const bob = bobberPos(day, t);
  if (day.phase === 'aim' || day.phase === 'charge' || day.phase === 'dayover') {
    // lure dangling from the tip, aim ring on the water
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.lineTo(rodTip.x + 6, rodTip.y + 52 + Math.sin(t * 2) * 4); ctx.stroke();
    ctx.fillStyle = '#e2725b';
    ctx.beginPath(); ctx.arc(rodTip.x + 6, rodTip.y + 56 + Math.sin(t * 2) * 4, 5, 0, 7); ctx.fill();
    return bob;
  }
  if (day.phase === 'caught' && day.lastCatch) {
    // the catch held high at the pier, dripping
    const sp = day.lastCatch.species;
    const size = 130 + Math.min(120, day.lastCatch.kg * 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y); ctx.lineTo(430, 300); ctx.stroke();
    drawFish(ctx, sp, 470, 322 + Math.sin(t * 3) * 5, size, -0.5 + Math.sin(t * 5) * 0.08, 1);
    return bob;
  }
  // where the fish is: under the bobber while waiting, dragged toward the pier in the fight
  let fishX = bob.x; let fishY = bob.y + 96; let leap = 0;
  if (day.phase === 'fight' && day.fight) {
    const frac = Math.max(0, Math.min(1, day.fight.distance / 42));
    fishX = 400 + frac * (bob.x - 400);
    const cycle = (t * 0.55) % 1;
    leap = day.fight.mode === 'run' && cycle < 0.34 ? Math.sin((cycle / 0.34) * Math.PI) : 0;
    fishY = bob.y + 104 - leap * 168;
  }
  const sp = day.phase === 'fight' ? day.fight.species : day.wait ? day.wait.fish : null;
  if (sp) {
    const kg = day.phase === 'fight' ? day.fight.kg : 1.6;
    const size = 92 + Math.min(150, kg * 20);
    if (day.phase === 'wait') {
      // a shadow circling the bait — you can read its size before it bites
      drawFish(ctx, { ...sp, body: 'rgba(6,26,40,0.6)', belly: 'rgba(6,26,40,0.45)', fin: 'rgba(6,26,40,0.55)', pattern: 'plain' },
        bob.x + Math.sin(t * 0.9) * 66, bob.y + 88, size, Math.cos(t * 0.9) * 0.16, Math.cos(t * 0.9) > 0 ? -1 : 1);
    } else {
      const angle = leap > 0 ? -0.85 + leap * 0.9 : Math.sin(t * 6) * 0.14;
      drawFish(ctx, sp, fishX, fishY, size, angle, -1);
      if (leap > 0.25 && particles.length < 240 && Math.random() < 0.7) {
        particles.push({ x: fishX + (Math.random() - 0.5) * 90, y: bob.y + 6, vx: (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 150, life: 0.7, r: 2 + Math.random() * 3.4 });
      }
    }
  }
  // the line: taut and singing in a run, sagging at rest
  const endX = day.phase === 'fight' ? fishX - 30 : bob.x;
  const endY = day.phase === 'fight' ? fishY - 8 : bob.y;
  const taut = day.phase === 'fight' && day.fight.mode === 'run';
  const tensionFrac = day.phase === 'fight' ? day.fight.tension / day.line.tensionCap : 0;
  ctx.strokeStyle = tensionFrac > 0.75 ? 'rgba(255,110,90,0.95)' : 'rgba(255,255,255,0.85)';
  ctx.lineWidth = taut ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo((rodTip.x + endX) / 2, Math.min(rodTip.y, endY) + (taut ? 6 : 66), endX, endY);
  ctx.stroke();
  // bobber with ripples; a bite throws a ring and a "! "
  if (day.phase === 'wait' || day.phase === 'bite') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const rr2 = 16 + ((t * 26 + i * 17) % 52);
      ctx.globalAlpha = Math.max(0, 0.55 - rr2 / 110);
      ctx.beginPath(); ctx.ellipse(bob.x, bob.y + 5, rr2, rr2 * 0.3, 0, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e84f3d';
    ctx.beginPath(); ctx.arc(bob.x, bob.y, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath(); ctx.arc(bob.x, bob.y, 10, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#e84f3d';
    ctx.fillRect(bob.x - 2, bob.y - 24, 4, 15);
    if (day.phase === 'bite') {
      const pop = 1 + Math.sin(t * 18) * 0.12;
      ctx.save();
      ctx.translate(bob.x + 34, bob.y - 58);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#ffd23d';
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3; ctx.stroke();
      text(ctx, '!', 0, 2, 40, '#7a3b06', 'center', 900);
      ctx.restore();
    }
  }
  return bob;
}

export class Renderer {
  constructor() { this.particles = []; }

  splash(x, y, n = 26, power = 1) {
    for (let i = 0; i < n; i += 1) {
      this.particles.push({
        x, y, vx: (Math.random() - 0.5) * 260 * power,
        vy: -70 - Math.random() * 210 * power, life: 0.55 + Math.random() * 0.5, r: 1.8 + Math.random() * 3.6,
      });
    }
  }

  draw(ctx, day, view) {
    const t = view.t;
    const pal = PALETTES[day.phaseOfDay.id];
    drawSky(ctx, day, pal, t);
    drawWater(ctx, day, pal, t);
    drawSpotScenery(ctx, day, pal, t);
    const rodTip = { x: 0, y: 0 };
    drawPierAndAngler(ctx, day, pal, t, rodTip);
    if ((day.phase === 'aim' || day.phase === 'charge') && view.aimX) {
      const ax = view.aimX * W;
      const ay = HORIZON + 66 + Math.max(0, (view.aimX - 0.34) / 0.63) * 30;
      ctx.strokeStyle = 'rgba(255,226,150,0.9)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.ellipse(ax, ay, 44, 15, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, view.aimX > 0.78 ? 'DEEP — big fish' : view.aimX > 0.55 ? 'mid-water' : 'shallows — small fry', ax, ay - 30, 17, '#ffe9b0', 'center');
    }
    const bob = drawLineAndFish(ctx, day, t, rodTip, this.particles);
    view.bobber = bob;
    // particles
    const dt = view.dt || 0.016;
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    ctx.fillStyle = 'rgba(230,248,255,0.9)';
    for (const p of this.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
      ctx.globalAlpha = Math.min(1, p.life * 1.8);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export { panel, text, rr, RARITY_STARS, SPOTS };
