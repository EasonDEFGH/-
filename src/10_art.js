// ---------- 繪圖工具:所有圖案都先畫好存成快取 ----------
const SPK = 2; // 快取解析度倍率
const sprCache = new Map();
function spr(key, w, h, fn, ox = 0.5, oy = 0.5) {
  let s = sprCache.get(key); if (s) return s;
  s = { key, w, h, ox: w * ox, oy: h * oy, fn, get c() { // 高解析原圖(只在圖案裡再畫圖案時用到)
    if (this.hi) return this.hi; const c = this.hi = document.createElement('canvas'); c.width = Math.ceil(w * SPK); c.height = Math.ceil(h * SPK);
    const g = c.getContext('2d'); g.scale(SPK, SPK); g.translate(this.ox, this.oy); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = OUT; fn(g); return c;
  } }; sprCache.set(key, s); return s;
}
const flat7 = s => { s.flat = 1; return s; }; // 一整片的地板、跑道:不要打光
function tinted(key, s, color, alpha = 1) {
  const k = key + '#' + color; let r = sprCache.get(k); if (r) return r;
  r = { base: s, tint: color, ta: alpha, w: s.w, h: s.h, ox: s.ox, oy: s.oy }; sprCache.set(k, r); return r;
}
function ds(s, x, y, sx = 1, sy = sx, rot = 0) { if (WM) dsWorld(s, x, y, sx, sy, rot); else dsUI(s, x, y, sx, sy, rot); }
const el = (g, x, y, rx, ry, f, st = 1) => { if (g === X && !WM) { steprr(x - rx, y - ry, rx * 2, ry * 2, rx, f, st); return; } g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (st) g.stroke(); };
const rr = (g, x, y, w, h, r, f, st = 1) => {
  if (g === X) { if (WM) prect(x, y, w, h, f || 'rgba(0,0,0,0)', st ? X.strokeStyle : null); else steprr(x, y, w, h, r, f, st); return; }
  r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  if (f) { g.fillStyle = f; g.fill(); } if (st) g.stroke();
};
const po = (g, pts, f, st = 1, close = 1) => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); if (close) g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (st) g.stroke(); };
const ln = (g, pts, col, w = 3) => { g.save(); g.strokeStyle = col; g.lineWidth = w; po(g, pts, null, 1, 0); g.restore(); };
const bar = (g, pts, col, w) => { ln(g, pts, OUT, w + 5); ln(g, pts, col, w); }; // 有黑邊的粗線
const star = (g, x, y, r, f, n = 5, k = 0.48, st = 1) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } po(g, p, f, st); };
const heart = (g, x, y, r, f) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.2, x, y + r); g.closePath(); g.fillStyle = f; g.fill(); g.stroke(); };
let SIGN = null; // 招牌上的字另外用清楚的文字畫
const gt = (g, s, x, y, size, col, st = OUT) => { if (SIGN && size > 20) { SIGN.push([s, x, y, size, col]); return; } if (size > 23) { glyphRects(g, s, x, y, size, col, st); return; } g.save(); g.font = 'bold ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; if (st) { g.strokeStyle = st; g.lineWidth = size * 0.28; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
const flame = (g, x, y, s) => { po(g, [x - 9 * s, y, x - 11 * s, y - 10 * s, x - 5 * s, y - 14 * s, x - 3 * s, y - 24 * s, x + 4 * s, y - 15 * s, x + 9 * s, y - 18 * s, x + 11 * s, y - 7 * s, x + 7 * s, y], '#ff7a1a'); po(g, [x - 5 * s, y - 1, x - 5 * s, y - 7 * s, x, y - 14 * s, x + 5 * s, y - 7 * s, x + 4 * s, y - 1], '#ffe14d', 0); };
const bolt = (g, x, y, s, f = '#ffe14d') => po(g, [x + 3 * s, y - 14 * s, x - 9 * s, y + 2 * s, x - 1 * s, y + 2 * s, x - 4 * s, y + 14 * s, x + 9 * s, y - 3 * s, x + 1 * s, y - 3 * s], f);
const skull = (g, x, y, s) => { rr(g, x - 6 * s, y + 3 * s, 12 * s, 8 * s, 2 * s, '#f4f1e4'); el(g, x, y - 1 * s, 11 * s, 9 * s, '#f4f1e4'); el(g, x - 4 * s, y, 2.8 * s, 3 * s, OUT, 0); el(g, x + 4 * s, y, 2.8 * s, 3 * s, OUT, 0); };
function glow(color, r = 32) {
  return spr('glow' + color + r, r * 2, r * 2, g => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [u, v, k] of [[0, 0.36, 'aa'], [0.36, 0.66, '66'], [0.66, 0.98, '33'], [0.98, 1, '00']]) { q.addColorStop(u, color + k); q.addColorStop(v, color + k); } g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); });
}
const shadowS = () => spr('shadow', 48, 24, g => { g.fillStyle = 'rgba(20,10,30,.32)'; g.beginPath(); g.ellipse(0, 0, 23, 11, 0, 0, TAU); g.fill(); });

// ---------- 武器圖案:握把在原點、朝右 ----------
const ball = (g, r, f) => el(g, r, 0, r, r, f);
const ART_W = {
  bat: [54, g => { po(g, [0, -3, 26, -6, 48, -8, 54, 0, 48, 8, 26, 6, 0, 3], '#e0a35a'); rr(g, -4, -5, 6, 10, 2, '#7a4a22'); ln(g, [30, -3, 46, -4], '#f7cf94', 2); }],
  pan: [50, g => { rr(g, -2, -4, 26, 8, 3, '#7a4a22'); el(g, 38, 0, 17, 17, '#4a4d5c'); el(g, 38, 0, 11, 11, '#6b7084', 0); }],
  katana: [62, g => { rr(g, -4, -4, 17, 8, 3, '#c0303e'); po(g, [16, -4, 54, -6, 63, 1, 16, 4], '#e8f0ff'); rr(g, 12, -8, 5, 16, 2, '#f2c33c'); }],
  hammer: [52, g => { rr(g, -4, -4, 38, 8, 3, '#8a5a2c'); rr(g, 28, -20, 24, 40, 5, '#8d95a8'); ln(g, [33, -13, 33, 13], '#c5ccda', 3); }],
  spear: [76, g => { rr(g, -14, -3, 66, 6, 2, '#9a6632'); po(g, [50, -9, 76, 0, 50, 9, 55, 0], '#dfe7f5'); po(g, [46, -3, 52, -10, 54, 0, 52, 10, 46, 3], '#d6394a'); }],
  pencil: [68, g => { rr(g, -4, -8, 8, 16, 3, '#ff9ab0'); rr(g, 3, -8, 6, 16, 0, '#c5ccda'); rr(g, 9, -8, 38, 16, 0, '#ffd02e'); ln(g, [11, -2, 45, -2], '#e8a81a', 2); po(g, [47, -8, 66, 0, 47, 8], '#f6d7a8'); po(g, [59, -3, 66, 0, 59, 3], OUT); }],
  chainsaw: [64, g => { rr(g, 18, -8, 46, 16, 8, '#cfd6e4'); for (let i = 0; i < 5; i++) { po(g, [24 + i * 8, -8, 28 + i * 8, -14, 31 + i * 8, -8], '#8d95a8'); po(g, [24 + i * 8, 8, 28 + i * 8, 14, 31 + i * 8, 8], '#8d95a8'); } rr(g, -6, -11, 27, 22, 5, '#f0562c'); rr(g, 0, -5, 11, 9, 3, OUT, 0); }],
  saber: [64, g => { g.save(); g.shadowColor = '#4dff88'; g.shadowBlur = 14; rr(g, 14, -5, 50, 10, 5, '#5dff95', 0); g.restore(); rr(g, 16, -2, 45, 4, 2, '#fff', 0); rr(g, -5, -5, 20, 10, 3, '#9aa2b5'); rr(g, 2, -5, 4, 10, 0, '#d6394a'); }],
  popsicle: [54, g => { rr(g, -4, -4, 22, 8, 3, '#e8c690'); rr(g, 14, -12, 40, 24, 11, '#6fd6ff'); ln(g, [22, -5, 44, -5], '#d8f6ff', 4); ln(g, [22, 5, 44, 5], '#3fa9e0', 3); }],
  torch: [52, g => { rr(g, -4, -4, 32, 8, 3, '#8a5a2c'); rr(g, 24, -8, 10, 16, 3, '#5a3a1c'); g.save(); g.translate(32, 0); g.rotate(Math.PI / 2); flame(g, 0, 0, 0.95); g.restore(); }],
  nunchuck: [58, g => { rr(g, -4, -4, 26, 8, 4, '#c0303e'); ln(g, [22, 0, 27, -6, 32, 0], OUT, 4); ln(g, [22, 0, 27, -6, 32, 0], '#cfd6e4', 2); rr(g, 32, -4, 26, 8, 4, '#c0303e'); }],
  fish: [58, g => { po(g, [8, 0, -5, -12, -2, 0, -5, 12], '#5d8fb0'); el(g, 32, 0, 26, 11, '#7fb4d6'); el(g, 34, 4, 20, 6, '#d9eefa', 0); el(g, 48, -3, 4, 4, '#fff'); el(g, 49, -3, 1.6, 1.6, OUT, 0); ln(g, [38, -7, 36, 0, 38, 7], OUT, 2); }],
  axe: [52, g => { rr(g, -4, -4, 52, 8, 3, '#8a5a2c'); po(g, [30, -4, 26, -22, 46, -24, 52, -8, 46, -4], '#cfd6e4'); ln(g, [30, -18, 44, -20], '#fff', 3); }],
  glove: [40, g => { rr(g, -4, -9, 14, 18, 3, '#fff'); rr(g, 8, -14, 32, 28, 13, '#e8323e'); el(g, 18, -10, 9, 6, '#ff5a62'); }],
  bow: [34, g => { ln(g, [2, -28, 2, 28], '#fff', 2); g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(32, 0, 0, 30); g.lineWidth = 10; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#a5672b'; g.stroke(); bar(g, [-4, 0, 26, 0], '#e8c690', 2); g.strokeStyle = OUT; g.lineWidth = 2; po(g, [26, -6, 36, 0, 26, 6], '#cfd6e4'); }],
  crossbow: [46, g => { rr(g, -6, -5, 42, 10, 3, '#8a5a2c'); g.beginPath(); g.moveTo(22, -24); g.quadraticCurveTo(44, 0, 22, 24); g.lineWidth = 9; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#8d95a8'; g.stroke(); ln(g, [22, -24, 8, 0, 22, 24], '#fff', 2); g.strokeStyle = OUT; g.lineWidth = 2; po(g, [36, -5, 48, 0, 36, 5], '#cfd6e4'); }],
  basketball: [32, g => { ball(g, 16, '#f0802a'); g.lineWidth = 2; g.beginPath(); g.moveTo(16, -16); g.lineTo(16, 16); g.moveTo(0, 0); g.lineTo(32, 0); g.stroke(); g.beginPath(); g.arc(-2, 0, 14, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(34, 0, 14, Math.PI - 0.8, Math.PI + 0.8); g.stroke(); }],
  shuriken: [34, g => { star(g, 17, 0, 18, '#aeb8cc', 4, 0.36); el(g, 17, 0, 4, 4, '#fff'); }],
  boomerang: [38, g => { po(g, [0, 16, 6, 18, 19, -4, 32, 18, 38, 16, 24, -16, 14, -16], '#e8a13a'); ln(g, [5, 12, 17, -10], '#d6394a', 3); ln(g, [33, 12, 21, -10], '#d6394a', 3); }],
  baseball: [28, g => { ball(g, 14, '#fff'); g.save(); g.strokeStyle = '#e8323e'; g.lineWidth = 2; g.beginPath(); g.arc(-1, 0, 11, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(29, 0, 11, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); g.restore(); }],
  soccer: [32, g => { ball(g, 16, '#fff'); star(g, 16, 0, 7, OUT, 5, 0.8, 0); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; el(g, 16 + Math.cos(a) * 14, Math.sin(a) * 14, 3.4, 3.4, OUT, 0); } ball(g, 16, null); }],
  bowling: [36, g => { ball(g, 18, '#4638a8'); el(g, 12, -8, 5, 4, '#8276e8', 0); el(g, 20, -6, 2.4, 2.4, OUT, 0); el(g, 26, -3, 2.4, 2.4, OUT, 0); el(g, 21, 1, 2.4, 2.4, OUT, 0); }],
  watergun: [50, g => { rr(g, 2, 2, 11, 18, 3, '#ff8a2a'); rr(g, -4, -10, 42, 15, 5, '#38c6f0'); rr(g, 6, -21, 21, 13, 5, '#b9f1ff'); rr(g, 36, -7, 13, 8, 2, '#ff8a2a'); }],
  slingshot: [38, g => { bar(g, [-2, 0, 14, 0], '#a5672b', 7); bar(g, [14, 0, 30, -15], '#a5672b', 6); bar(g, [14, 0, 30, 15], '#a5672b', 6); ln(g, [30, -15, 4, 0, 30, 15], '#e8323e', 3); el(g, 5, 0, 6, 6, '#8d95a8'); }],
  kunai: [48, g => { el(g, 0, 0, 5, 5, null); rr(g, 5, -3, 15, 6, 2, '#d6394a'); po(g, [20, -4, 28, -9, 48, 0, 28, 9, 20, 4], '#9aa5bb'); ln(g, [24, 0, 42, 0], '#e8f0ff', 2); }],
  rocket: [60, g => { rr(g, 8, 6, 9, 14, 3, OUT); rr(g, -8, -9, 48, 18, 5, '#5e7d4a'); rr(g, 4, -9, 6, 18, 0, '#ffd02e'); po(g, [40, -9, 46, -11, 60, 0, 46, 11, 40, 9], '#e8323e'); }],
  bubble: [46, g => { rr(g, 0, 2, 10, 16, 3, '#ff7ac0'); rr(g, -5, -9, 32, 14, 6, '#ffb0dc'); el(g, 36, -3, 11, 11, 'rgba(150,230,255,.75)'); el(g, 32, -7, 3, 3, '#fff', 0); }],
  snowball: [30, g => { ball(g, 15, '#eefaff'); el(g, 18, 5, 9, 7, '#c4e6f7', 0); el(g, 10, -5, 3, 3, '#fff', 0); ball(g, 15, null); }],
  tomato: [32, g => { ball(g, 16, '#e8323e'); el(g, 10, -6, 4, 3, '#ff8a8a', 0); star(g, 16, -11, 9, '#4caf3f', 5, 0.4); }],
  guitar: [66, g => { rr(g, 20, -4, 40, 8, 2, '#8a5a2c'); rr(g, 56, -7, 11, 14, 3, '#e8323e'); el(g, 6, 0, 13, 15, '#e8323e'); el(g, 20, 0, 10, 11, '#e8323e'); el(g, 13, 0, 13, 9, '#e8323e', 0); el(g, 16, 0, 5, 5, OUT, 0); ln(g, [5, 0, 58, 0], '#fff', 1.5); }],
  machinegun: [58, g => { rr(g, 8, 4, 9, 17, 2, OUT); rr(g, 22, 4, 11, 15, 2, '#ffd02e'); rr(g, -6, -9, 42, 15, 4, '#7a5ae0'); rr(g, 34, -6, 23, 8, 2, '#8d95a8'); rr(g, 52, -8, 6, 12, 2, '#ff8a2a'); }],
  bomb: [36, g => { ball(g, 16, '#3a3550'); el(g, 11, -6, 4, 3, '#8b84b5', 0); rr(g, 22, -18, 9, 8, 2, '#8d95a8'); ln(g, [28, -18, 34, -24], '#e8c690', 3); star(g, 35, -25, 7, '#ffcf2e', 6, 0.5, 0); }],
  lightning: [60, g => { rr(g, -8, -3, 44, 7, 3, '#6a4ab0'); g.save(); g.translate(46, 0); g.rotate(0.7); bolt(g, 0, 0, 1.15); g.restore(); }],
  banana: [40, g => { g.beginPath(); g.moveTo(2, -12); g.quadraticCurveTo(8, 18, 38, 6); g.quadraticCurveTo(40, 2, 35, 0); g.quadraticCurveTo(16, 6, 9, -14); g.closePath(); g.fillStyle = '#ffdf3a'; g.fill(); g.stroke(); rr(g, 2, -18, 7, 7, 2, '#7a5a22'); }],
  firestaff: [62, g => { rr(g, -8, -3, 46, 7, 3, '#7a3a1c'); g.save(); g.translate(40, 0); g.rotate(Math.PI / 2); flame(g, 0, 4, 1.05); g.restore(); }],
  icestaff: [62, g => { rr(g, -8, -3, 44, 7, 3, '#3a6fb0'); po(g, [36, -6, 48, -14, 62, 0, 48, 14, 36, 6], '#9ce8ff'); ln(g, [42, -4, 50, -7, 57, 0], '#fff', 2); }],
  poison: [38, g => { rr(g, 24, -5, 11, 10, 2, '#c5ccda'); rr(g, 33, -6, 6, 12, 2, '#a5672b'); el(g, 13, 0, 14, 14, '#7be03a'); g.save(); g.translate(13, 0); g.rotate(Math.PI / 4); g.lineWidth = 1.5; skull(g, 0, 0, 0.62); g.restore(); }],
  blackhole: [38, g => { ball(g, 19, '#6a35c9'); el(g, 19, 0, 13, 13, '#3b1a78', 0); el(g, 19, 0, 7, 7, '#0a0412', 0); g.save(); g.strokeStyle = '#d9a8ff'; g.lineWidth = 2; g.beginPath(); g.arc(19, 0, 12, 0, 2); g.stroke(); g.beginPath(); g.arc(19, 0, 12, Math.PI, 5.1); g.stroke(); g.restore(); }],
  meteor: [44, g => { flame(g, 14, 16, 1.5); el(g, 24, 4, 14, 14, '#8a4a35'); el(g, 20, 0, 4, 3, '#5a2a20', 0); el(g, 29, 8, 3, 3, '#5a2a20', 0); }],
  laser: [54, g => { rr(g, 2, 3, 10, 17, 3, '#4a4d5c'); rr(g, -6, -9, 36, 15, 6, '#e8ecf5'); rr(g, 2, -6, 16, 5, 2, '#ff3d6e'); rr(g, 30, -6, 12, 9, 2, '#8d95a8'); el(g, 46, -2, 7, 7, '#ff3d6e'); }],
  starwand: [60, g => { rr(g, -8, -3, 44, 6, 3, '#ff9ad5'); star(g, 46, 0, 16, '#ffe14d'); }],
  lantern: [40, g => { ln(g, [0, 0, 10, 0], OUT, 4); rr(g, 8, -12, 24, 24, 9, '#8ff0d8'); rr(g, 6, -9, 5, 18, 2, '#4a4d5c'); rr(g, 30, -9, 5, 18, 2, '#4a4d5c'); g.save(); g.translate(20, 0); g.rotate(Math.PI / 4); el(g, 0, 0, 6, 7, '#fff', 0); el(g, -2, -1, 1.4, 2, OUT, 0); el(g, 2, -1, 1.4, 2, OUT, 0); g.restore(); }],
};
const artOf = id => WPN[id] && WPN[id].art || id; // 專屬攻擊借用同一張圖
const weaponSpr = id => spr('w_' + artOf(id), 110, 68, g => ART_W[artOf(id)][1](g), 0.16, 0.5);
const itemIcon = (kind, id) => spr('i_' + id, 76, 76, g => {
  if (kind === 'weapon') { const [len, f] = ART_W[artOf(id)]; const k = len > 60 ? 0.86 : len < 42 ? 1.25 : 1; g.scale(k, k); g.rotate(len < 42 ? 0 : -Math.PI / 4); g.translate(-len / 2, 0); f(g); }
  else ART_E[id](g);
});

// ---------- 裝備圖案(置中 64x64) ----------
const shoe = (g, f, sole = '#fff', extra) => { for (const [x, y] of [[-6, -7], [4, 6]]) { g.save(); g.translate(x, y); po(g, [-14, -12, -2, -12, 2, -3, 15, 0, 17, 8, -14, 8], f); rr(g, -15, 6, 33, 5, 2, sole); if (extra) extra(g); g.restore(); } };
const shirt = (g, f, extra) => { po(g, [-12, -22, -26, -12, -20, 2, -14, -2, -14, 23, 14, 23, 14, -2, 20, 2, 26, -12, 12, -22, 5, -16, -5, -16], f); if (extra) extra(g); };
const ringA = (g, gem, col = '#f2c33c') => { g.beginPath(); g.arc(0, 7, 14, 0, TAU); g.lineWidth = 11; g.stroke(); g.lineWidth = 5; g.strokeStyle = col; g.stroke(); g.strokeStyle = OUT; g.lineWidth = 3; po(g, [-10, -15, -5, -22, 5, -22, 10, -15, 0, -4], gem); };
const neck = (g, col) => { g.beginPath(); g.arc(0, -10, 17, 0.1, Math.PI - 0.1); g.lineWidth = 7; g.stroke(); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); g.strokeStyle = OUT; };
const ART_E = {
  cap: g => { el(g, 0, 4, 20, 17, '#e8323e'); g.fillStyle = '#e8323e'; rr(g, -20, 4, 40, 9, 2, '#e8323e'); rr(g, 6, 7, 24, 7, 3, '#b81f2c'); gt(g, 'B', -2, -2, 17, '#fff'); },
  hood: g => { po(g, [0, -27, 22, -4, 18, 20, -18, 20, -22, -4], '#4c9a3f'); el(g, 0, 6, 12, 13, '#24401e'); po(g, [12, -18, 27, -28, 22, -10], '#e8323e'); },
  headband: g => { rr(g, -25, -9, 50, 15, 4, '#ff8a2a'); star(g, 0, -1.5, 7, '#fff', 5, 0.48, 0); po(g, [22, 0, 30, 10, 24, 16, 17, 6], '#ff8a2a'); },
  ninjamask: g => { el(g, 0, 0, 22, 22, '#2e3560'); rr(g, -16, -8, 32, 12, 5, '#f6cfa5'); el(g, -7, -2, 2.5, 3.5, OUT, 0); el(g, 7, -2, 2.5, 3.5, OUT, 0); },
  knighthelm: g => { rr(g, -19, -18, 38, 40, 14, '#b3bccd'); rr(g, -14, -5, 28, 7, 2, OUT, 0); ln(g, [0, 4, 0, 18], OUT, 3); po(g, [-3, -18, 0, -29, 14, -27, 6, -17], '#e8323e'); },
  potlid: g => { rr(g, -22, -6, 44, 24, 6, '#8d95a8'); rr(g, -30, -2, 9, 7, 3, '#4a4d5c'); rr(g, 21, -2, 9, 7, 3, '#4a4d5c'); rr(g, -24, -12, 48, 9, 4, '#c5ccda'); el(g, 0, -16, 5, 5, '#e8323e'); },
  wizardhat: g => { po(g, [-16, 12, 4, -28, 16, 12], '#7a45d6'); el(g, 0, 14, 28, 8, '#7a45d6'); star(g, 2, -2, 7, '#ffe14d'); },
  crown: g => { po(g, [-22, 16, -25, -14, -11, -1, 0, -20, 11, -1, 25, -14, 22, 16], '#ffcf2e'); el(g, 0, 8, 4, 4, '#e8323e'); el(g, -12, 9, 3, 3, '#4aa8ff'); el(g, 12, 9, 3, 3, '#4aa8ff'); },
  headphone: g => { g.beginPath(); g.arc(0, 2, 19, Math.PI, 0); g.lineWidth = 11; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#e8ecf5'; g.stroke(); g.strokeStyle = OUT; g.lineWidth = 3; rr(g, -27, -2, 14, 23, 6, '#ff4d88'); rr(g, 13, -2, 14, 23, 6, '#ff4d88'); },
  pumpkinhead: g => { el(g, -9, 4, 15, 18, '#f0802a'); el(g, 9, 4, 15, 18, '#f0802a'); el(g, 0, 4, 12, 19, '#ff9a3d'); rr(g, -4, -24, 8, 11, 3, '#4c9a3f'); po(g, [-13, 0, -7, -8, -3, 1], '#ffe14d'); po(g, [13, 0, 7, -8, 3, 1], '#ffe14d'); po(g, [-12, 9, 12, 9, 6, 16, -6, 16], '#ffe14d'); },
  dragonhelm: g => { po(g, [-18, -6, -29, -26, -8, -17], '#f4f1e4'); po(g, [18, -6, 29, -26, 8, -17], '#f4f1e4'); el(g, 0, 3, 21, 19, '#c92f3c'); po(g, [-12, 0, -4, 4, -12, 7], '#ffe14d'); po(g, [12, 0, 4, 4, 12, 7], '#ffe14d'); po(g, [-9, 14, -5, 22, -1, 14, 3, 22, 8, 14], '#fff'); },
  hardhat: g => { el(g, 0, 5, 22, 19, '#ffcf2e'); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(-32, 12, 64, 30); g.restore(); rr(g, -28, 8, 56, 8, 4, '#ffcf2e'); rr(g, -4, -17, 8, 25, 3, '#ffe88a'); },
  tshirt: g => shirt(g, '#f7f7fb', g => { heart(g, 0, 3, 7, '#e8323e'); }),
  jersey: g => shirt(g, '#ff8a2a', g => gt(g, '23', 0, 4, 18, '#fff')),
  baseuniform: g => shirt(g, '#f7f7fb', g => { for (const x of [-9, 9]) ln(g, [x, -12, x, 20], '#e8323e', 2); gt(g, '1', 0, 4, 18, '#e8323e'); }),
  hoodie: g => shirt(g, '#5a7de0', g => { rr(g, -9, 8, 18, 10, 4, '#4562bd'); ln(g, [-4, -14, -4, -2], '#fff', 2); ln(g, [4, -14, 4, -2], '#fff', 2); }),
  leather: g => shirt(g, '#8a5a2c', g => { ln(g, [0, -15, 0, 22], '#f2c33c', 3); rr(g, -14, 8, 28, 6, 0, '#5a3a1c'); }),
  chain: g => shirt(g, '#9aa5bb', g => { for (let y = -8; y < 20; y += 7) for (let x = -9; x < 12; x += 6) el(g, x, y, 2.6, 2.6, '#dfe7f5', 0); }),
  plate: g => { shirt(g, '#c5ccda', g => { po(g, [-11, -8, 0, -3, 11, -8, 8, 9, 0, 14, -8, 9], '#eef2fa'); star(g, 0, 2, 5, '#f2c33c', 5, 0.48, 0); }); el(g, -20, -11, 9, 8, '#9aa5bb'); el(g, 20, -11, 9, 8, '#9aa5bb'); },
  ninjasuit: g => shirt(g, '#2e3560', g => { ln(g, [-8, -14, 7, 6], '#e8323e', 3); rr(g, -14, 6, 28, 7, 1, '#e8323e'); }),
  robe: g => { po(g, [-10, -24, -27, 4, -17, 8, -22, 25, 22, 25, 17, 8, 27, 4, 10, -24], '#7a45d6'); ln(g, [0, -20, 0, 24], '#ffe14d', 3); star(g, -9, 14, 4, '#ffe14d', 5, 0.48, 0); star(g, 10, 6, 4, '#ffe14d', 5, 0.48, 0); },
  raincoat: g => shirt(g, '#ffd92e', g => { for (const y of [-6, 4, 14]) el(g, 0, y, 2.5, 2.5, OUT, 0); }),
  dragonmail: g => shirt(g, '#c92f3c', g => { for (let y = -8; y < 20; y += 8) for (let x = -8; x < 12; x += 8) { g.lineWidth = 1.5; po(g, [x - 4, y, x, y + 6, x + 4, y], '#ff7a5a'); } }),
  bear: g => { shirt(g, '#a5672b', g => el(g, 0, 7, 9, 12, '#e8c690', 0)); el(g, -9, -22, 5, 5, '#a5672b'); el(g, 9, -22, 5, 5, '#a5672b'); },
  sneaker: g => shoe(g, '#4aa8ff', '#fff', g => ln(g, [-2, -5, 4, -2], '#fff', 2)),
  slipper: g => { for (const x of [-12, 12]) { rr(g, x - 9, -20, 18, 40, 9, '#8fd6ff'); po(g, [x - 8, -2, x, -12, x + 8, -2, x + 4, 0, x, -6, x - 4, 0], '#2f7fd0'); } },
  spike: g => shoe(g, '#f7f7fb', '#e8323e', g => { for (const x of [-9, 0, 9]) po(g, [x - 2, 11, x, 16, x + 2, 11], '#8d95a8'); }),
  basketshoe: g => shoe(g, '#e8323e', '#fff', g => { rr(g, -14, -17, 13, 9, 2, '#fff'); }),
  tabi: g => shoe(g, '#2e3560', '#8a5a2c', g => ln(g, [-13, -4, -1, -4], '#e8323e', 3)),
  boots: g => shoe(g, '#8a5a2c', '#4a2c12', g => rr(g, -15, -17, 14, 7, 2, '#c08a50')),
  steelboot: g => shoe(g, '#aeb8cc', '#6b7084', g => ln(g, [2, 1, 12, 3], '#fff', 2)),
  skate: g => shoe(g, '#ff7ac0', '#fff', g => { el(g, -8, 14, 4, 4, '#ffd02e'); el(g, 11, 14, 4, 4, '#ffd02e'); }),
  iceskate: g => shoe(g, '#eefaff', '#9ce8ff', g => ln(g, [-14, 15, 18, 15], '#5a7de0', 3)),
  rocketboot: g => shoe(g, '#e8323e', '#8d95a8', g => { g.save(); g.translate(-15, 2); g.rotate(-Math.PI / 2); flame(g, 0, 0, 0.55); g.restore(); }),
  dragonboot: g => shoe(g, '#c92f3c', '#5a1a20', g => { po(g, [12, 3, 20, 5, 12, 8], '#fff'); po(g, [-13, -12, -19, -18, -7, -12], '#f4f1e4'); }),
  ring: g => ringA(g, '#e8323e'), icering: g => ringA(g, '#6fd6ff', '#dfe7f5'),
  clover: g => { ln(g, [0, 4, 6, 24], OUT, 7); ln(g, [0, 4, 6, 24], '#3f8f35', 3); for (let i = 0; i < 4; i++) { g.save(); g.translate(0, -3); g.rotate(i * Math.PI / 2 + Math.PI / 4); heart(g, 0, -12, 9, '#5ed04a'); g.restore(); } },
  magnet: g => { g.beginPath(); g.arc(0, 2, 15, 0, Math.PI); g.lineWidth = 17; g.lineCap = 'butt'; g.stroke(); g.lineWidth = 11; g.strokeStyle = '#e8323e'; g.stroke(); g.strokeStyle = OUT; g.lineWidth = 3; for (const x of [-15, 15]) { rr(g, x - 7, -8, 14, 11, 0, '#e8323e'); rr(g, x - 7, -20, 14, 12, 0, '#eef2fa'); } },
  fang: g => { neck(g, '#8d95a8'); po(g, [-9, 4, 9, 4, 1, 26], '#fff'); el(g, 1, 22, 3, 4, '#e8323e', 0); },
  heartneck: g => { neck(g, '#f2c33c'); heart(g, 0, 12, 12, '#ff4d6d'); },
  glasses: g => { ln(g, [-8, 0, 8, 0], OUT, 4); el(g, -14, 1, 12, 11, '#9ce8ff'); el(g, 14, 1, 12, 11, '#9ce8ff'); ln(g, [-19, -3, -14, -7], '#fff', 3); ln(g, [9, -3, 14, -7], '#fff', 3); },
  watch: g => { rr(g, -8, -28, 16, 56, 4, '#4a4d5c'); el(g, 0, 0, 16, 16, '#f2c33c'); el(g, 0, 0, 11, 11, '#fff', 0); ln(g, [0, -7, 0, 0, 5, 3], OUT, 3); },
  battery: g => { rr(g, -6, -27, 12, 8, 2, '#c5ccda'); rr(g, -14, -21, 28, 45, 5, '#3a3550'); rr(g, -14, -21, 28, 15, 5, '#ffd02e'); bolt(g, 0, 9, 0.85); },
  flamegem: g => { po(g, [0, -26, 21, -5, 0, 26, -21, -5], '#7a1a22'); flame(g, 0, 12, 1.05); },
  poisonvial: g => { rr(g, -5, -26, 10, 13, 2, '#c5ccda'); rr(g, -7, -28, 14, 6, 2, '#a5672b'); po(g, [-5, -13, 5, -13, 18, 18, 12, 24, -12, 24, -18, 18], '#8ff04a'); el(g, -4, 14, 4, 4, '#d8ffb0', 0); el(g, 6, 8, 2.5, 2.5, '#d8ffb0', 0); },
  gloves: g => { rr(g, -14, 8, 26, 14, 4, '#e8323e'); rr(g, -14, -20, 26, 30, 10, '#a5672b'); el(g, 14, -1, 7, 10, '#a5672b'); for (const x of [-7, 0]) ln(g, [x, -18, x, -6], OUT, 2); },
  backpack: g => { rr(g, -13, -27, 26, 14, 7, null); rr(g, -20, -18, 40, 42, 10, '#4c9a3f'); rr(g, -13, 3, 26, 15, 4, '#7ac96a'); rr(g, -3, 1, 6, 6, 1, '#f2c33c'); },
  trophy: g => { g.beginPath(); g.arc(-15, -9, 8, 0, TAU); g.stroke(); g.beginPath(); g.arc(15, -9, 8, 0, TAU); g.stroke(); po(g, [-15, -22, 15, -22, 11, 2, 0, 9, -11, 2], '#ffcf2e'); rr(g, -4, 7, 8, 9, 0, '#e0a520'); rr(g, -13, 15, 26, 9, 2, '#8a5a2c'); star(g, 0, -9, 6, '#fff', 5, 0.48, 0); },
  whistle: g => { rr(g, -2, -14, 28, 13, 3, '#ffd02e'); el(g, -8, 2, 17, 16, '#ffd02e'); el(g, -8, 2, 6, 6, OUT, 0); ln(g, [-20, -14, -26, -24], '#e8323e', 4); },
  dice: g => { rr(g, -19, -19, 38, 38, 8, '#fff'); for (const [x, y] of [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]]) el(g, x, y, 4, 4, x ? OUT : '#e8323e', 0); },
  thorn: g => { star(g, 0, 0, 26, '#7a9a4a', 10, 0.6); el(g, 0, 0, 11, 11, '#a5672b'); },
};

// ---------- 小圖示:屬性、技能、介面 ----------
const sword = (g, f = '#dfe7f5') => { g.save(); g.rotate(-Math.PI / 4); po(g, [-4, -5, 20, -5, 27, 0, 20, 5, -4, 5], f); rr(g, -8, -11, 6, 22, 2, '#f2c33c'); rr(g, -21, -3.5, 13, 7, 3, '#8a5a2c'); g.restore(); };
const shield = (g, f = '#4aa8ff') => { po(g, [0, -23, 20, -16, 18, 6, 0, 24, -18, 6, -20, -16], f); ln(g, [0, -14, 0, 14], '#fff', 4); ln(g, [-10, -3, 10, -3], '#fff', 4); };
const dropA = (g, x, y, s, f) => { g.beginPath(); g.moveTo(x, y - 16 * s); g.bezierCurveTo(x + 22 * s, y + 10 * s, x + 8 * s, y + 18 * s, x, y + 18 * s); g.bezierCurveTo(x - 8 * s, y + 18 * s, x - 22 * s, y + 10 * s, x, y - 16 * s); g.fillStyle = f; g.fill(); g.stroke(); };
const snow = (g, r, col = '#9ce8ff') => { for (const [w, c] of [[9, OUT], [4, col]]) for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ln(g, [-Math.cos(a) * r, -Math.sin(a) * r, Math.cos(a) * r, Math.sin(a) * r], c, w); for (const s of [-1, 1]) { const q = r * 0.6 * s; for (const o of [-0.7, 0.7]) ln(g, [Math.cos(a) * q, Math.sin(a) * q, Math.cos(a) * q + Math.cos(a + o) * r * 0.36 * s, Math.sin(a) * q + Math.sin(a + o) * r * 0.36 * s], c, w * 0.8); } } };
const arrowUp = (g, x, y, s, f) => po(g, [x, y - 13 * s, x + 12 * s, y, x + 5 * s, y, x + 5 * s, y + 12 * s, x - 5 * s, y + 12 * s, x - 5 * s, y, x - 12 * s, y], f);
const target = g => { el(g, 0, 0, 22, 22, '#fff'); el(g, 0, 0, 15, 15, '#e8323e', 0); el(g, 0, 0, 8, 8, '#fff', 0); el(g, 0, 0, 3.5, 3.5, '#e8323e', 0); };
const coinA = (g, r = 20) => { el(g, 0, 0, r, r, '#ffcf2e'); el(g, 0, 0, r * 0.68, r * 0.68, '#ffe88a', 0); gt(g, '$', 0, 1, r * 1.1, '#b87a10', null); };
const gem = (g, f, s = 1) => { po(g, [0, -18 * s, 13 * s, 0, 0, 18 * s, -13 * s, 0], f); ln(g, [-4 * s, -3 * s, 1 * s, -10 * s], '#fff', 3 * s); };
const W_ = id => g => { const [len, f] = ART_W[id]; g.rotate(len < 42 ? 0 : -Math.PI / 4); g.translate(-len / 2, 0); f(g); };
const ART_I = {
  hp: g => heart(g, 0, 0, 18, '#ff4d6d'), atk: g => sword(g), def: g => shield(g),
  aspd: g => { g.save(); g.translate(-7, 0); W_('katana')(g); g.restore(); arrowUp(g, 15, 7, 0.95, '#5ee06a'); },
  mspd: g => { g.scale(0.9, 0.9); shoe(g, '#4aa8ff'); ln(g, [-30, -4, -22, -4], '#fff', 3); ln(g, [-30, 6, -20, 6], '#fff', 3); },
  crit: g => { star(g, 0, 0, 25, '#ff5a2e', 8, 0.6); gt(g, '!', 0, 1, 26, '#fff'); }, critD: g => { star(g, 0, 0, 25, '#c93ce0', 8, 0.6); gt(g, '×2', 0, 1, 18, '#fff'); },
  life: g => { heart(g, -3, -3, 15, '#c0203a'); po(g, [3, -4, 11, -4, 8, 11], '#fff'); po(g, [12, -4, 20, -4, 16, 11], '#fff'); }, dodge: g => { ln(g, [-26, -9, -13, -9], '#fff', 4); ln(g, [-28, 2, -15, 2], '#fff', 4); el(g, 7, -13, 8, 8, '#9ce8ff'); po(g, [-3, -4, 15, -4, 18, 11, 10, 22, 3, 12, -9, 22, -6, 8], '#9ce8ff'); },
  pick: g => ART_E.magnet(g), luck: g => ART_E.clover(g), fire: g => { g.translate(0, 21); flame(g, 0, 0, 1.75); }, ice: g => snow(g, 23), thunder: g => bolt(g, 0, 0, 1.65),
  poison: g => { dropA(g, 0, 2, 1.3, '#7be03a'); g.lineWidth = 1.5; skull(g, 0, 7, 0.75); }, regen: g => { el(g, 0, 0, 22, 22, '#5ee06a'); rr(g, -5, -14, 10, 28, 2, '#fff', 0); rr(g, -14, -5, 28, 10, 2, '#fff', 0); },
  cdr: g => ART_E.watch(g), area: g => { g.save(); g.setLineDash([7, 6]); g.strokeStyle = '#ffd02e'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.stroke(); g.restore(); el(g, 0, 0, 10, 10, '#ff8a2a'); },
  exp: g => gem(g, '#4aa8ff', 1.2), gold: g => coinA(g), multi: g => { for (const y of [-14, 0, 14]) { bar(g, [-20, y, 12, y], '#e8c690', 3); g.lineWidth = 2.5; po(g, [10, y - 6, 22, y, 10, y + 6], '#dfe7f5'); } },
  pierce: g => { el(g, 0, 0, 16, 20, '#8bc06a'); bar(g, [-26, 0, 16, 0], '#e8c690', 4); g.lineWidth = 3; po(g, [14, -9, 29, 0, 14, 9], '#dfe7f5'); }, dash: g => { for (const x of [-20, -5, 10]) po(g, [x - 5, -15, x + 4, -15, x + 15, 0, x + 4, 15, x - 5, 15, x + 5, 0], '#6fd6ff'); },
  thorn: g => ART_E.thorn(g), stone: g => { po(g, [-19, 6, -11, -15, 8, -20, 21, -3, 13, 18, -10, 18], '#7a8cff'); po(g, [-8, -7, 5, -12, 11, -2, 0, 3], '#c5ceff', 0); }, skull: g => skull(g, 0, -1, 2),
  lock: g => { g.beginPath(); g.arc(0, -8, 10, Math.PI, 0); g.lineWidth = 9; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#c5ccda'; g.stroke(); g.strokeStyle = OUT; g.lineWidth = 3; rr(g, -16, -7, 32, 27, 5, '#ffcf2e'); el(g, 0, 6, 4, 5, OUT, 0); },
  orbit: g => { g.save(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.arc(0, 0, 21, 0, TAU); g.stroke(); g.restore(); el(g, 0, 0, 6, 6, '#f6cfa5'); for (const a of [0.4, 2.5, 4.6]) { g.save(); g.translate(Math.cos(a) * 20, Math.sin(a) * 20); el(g, 0, 0, 10, 10, '#ff8a2a'); g.lineWidth = 2.8; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(0, -9); g.lineTo(0, 9); g.stroke(); g.restore(); } },
  bomb: g => { g.translate(-17, 4); g.scale(1.1, 1.1); ART_W.bomb[1](g); }, banana: g => { g.translate(-22, 2); g.scale(1.15, 1.15); ART_W.banana[1](g); }, shuriken: g => { g.translate(-20, 0); g.scale(1.2, 1.2); ART_W.shuriken[1](g); },
  firetrail: g => { shoe(g, '#e8323e'); flame(g, -17, 25, 0.8); flame(g, 3, 28, 0.7); }, frost: g => { g.save(); g.fillStyle = 'rgba(140,225,255,.4)'; g.beginPath(); g.arc(0, 0, 27, 0, TAU); g.fill(); g.restore(); snow(g, 19); },
  cloud: g => { el(g, -11, 5, 14, 12, '#8ff04a'); el(g, 12, 5, 14, 12, '#8ff04a'); el(g, 0, -7, 15, 13, '#8ff04a'); el(g, 0, 5, 16, 11, '#8ff04a', 0); g.lineWidth = 2; skull(g, 0, 0, 0.9); }, boomerang: g => { g.translate(-22, 0); g.scale(1.15, 1.15); ART_W.boomerang[1](g); },
  drone: g => { ln(g, [-20, -13, 20, -13], OUT, 4); el(g, -20, -16, 10, 3.5, '#c5ccda'); el(g, 20, -16, 10, 3.5, '#c5ccda'); rr(g, -14, -10, 28, 22, 8, '#eef2fa'); el(g, 0, 0, 7, 7, '#ff3d6e'); rr(g, -3, 11, 6, 10, 1, '#8d95a8'); },
  meteor: g => { g.translate(-24, -2); g.scale(1.05, 1.05); ART_W.meteor[1](g); }, laser: g => { bar(g, [-24, 14, 24, -14], '#ff3d6e', 9); ln(g, [-24, 14, 24, -14], '#fff', 3); }, shieldorb: g => { el(g, 0, 0, 24, 24, 'rgba(110,205,255,.55)'); ln(g, [-13, -11, -5, -17], '#fff', 4); g.scale(0.55, 0.55); shield(g); },
  arrows: g => { for (const x of [-15, 0, 15]) { bar(g, [x, -22, x, 10], '#e8c690', 3); g.lineWidth = 2.5; po(g, [x - 6, 9, x, 22, x + 6, 9], '#dfe7f5'); } }, bowling: g => { g.translate(-21, 0); g.scale(1.15, 1.15); ART_W.bowling[1](g); },
  food: g => { bar(g, [6, 8, 20, 21], '#f4f1e4', 7); el(g, 21, 22, 4, 4, '#f4f1e4'); el(g, -4, -4, 17, 15, '#c8703a'); el(g, -9, -9, 6, 4, '#eda565', 0); }, dice: g => ART_E.dice(g), bag: g => ART_E.backpack(g),
  gift: g => { rr(g, -20, -8, 40, 28, 3, '#e8323e'); rr(g, -23, -15, 46, 10, 3, '#ff5a62'); rr(g, -5, -15, 10, 35, 0, '#ffd02e'); el(g, -8, -20, 7, 5, '#ffd02e'); el(g, 8, -20, 7, 5, '#ffd02e'); }, key: g => { el(g, -12, 0, 11, 11, '#ffcf2e'); el(g, -12, 0, 4, 4, OUT, 0); rr(g, -2, -4, 27, 8, 2, '#ffcf2e'); rr(g, 14, 3, 5, 9, 1, '#ffcf2e'); },
  cards: g => { po(g, [0, -26, 23, -3, 10, -3, 10, 9, -10, 9, -10, -3, -23, -3], '#ffe14d'); rr(g, -10, 14, 20, 8, 1, '#ffb53d'); }, pip: g => po(g, [0, -21, 17, 0, 0, 21, -17, 0], '#ffe14d'),
  star: g => star(g, 0, 1, 25, '#ffe14d'), clock: g => { el(g, 0, 0, 23, 23, '#9ce8ff'); el(g, 0, 0, 16, 16, '#fff', 0); ln(g, [0, -11, 0, 0, 8, 5], OUT, 4); }, revive: g => { heart(g, 0, 2, 19, '#5ee06a'); gt(g, '+', 0, 0, 30, '#fff'); }, gun: g => { g.translate(-26, 0); g.scale(0.95, 0.95); ART_W.machinegun[1](g); },
  shop: g => { rr(g, -20, -4, 40, 25, 2, '#f6e2b8'); for (let i = 0; i < 4; i++) rr(g, -24 + i * 12, -20, 12, 18, 4, i % 2 ? '#fff' : '#e8323e'); rr(g, -6, 5, 12, 16, 1, '#8a5a2c'); }, anvil: g => { po(g, [-26, -10, -16, -14, 22, -14, 22, -3, 9, 2, 9, 10, 17, 18, -15, 18, -7, 10, -7, 2, -18, -2], '#6b7084'); }, book: g => { rr(g, -19, -22, 38, 44, 4, '#2f7fd0'); rr(g, -19, -22, 8, 44, 2, '#1f5a9a'); star(g, 5, -3, 9, '#ffe14d'); }, disk: g => { rr(g, -21, -21, 42, 42, 4, '#3a62c9'); rr(g, -11, -21, 22, 15, 1, '#c5ccda'); rr(g, 2, -18, 5, 9, 0, OUT, 0); rr(g, -14, 1, 28, 20, 1, '#fff'); }, dumbbell: g => { bar(g, [-16, 0, 16, 0], '#c5ccda', 6); for (const x of [-22, 14]) rr(g, x, -15, 9, 30, 3, '#4a4d5c'); }, gate: g => { el(g, 0, 0, 21, 25, '#7a45d6'); el(g, 0, 0, 14, 18, '#c99aff', 0); el(g, 0, 0, 7, 10, '#fff', 0); }, shirt: g => ART_E.tshirt(g), gear: g => { star(g, 0, 0, 24, '#9aa5bb', 8, 0.72); el(g, 0, 0, 8, 8, '#3a3550'); },
};
// 進階屬性的圖示:原本的圖案加上彩色底
for (const [k, o, c] of [['basic', 'atk', '#ff8a5a'], ['skd', 'book', '#8a6cff'], ['ultd', 'star', '#ff6a3a'], ['boss', 'skull', '#c0455a'], ['exec', 'crit', '#4a3a68'], ['first', 'crit', '#6fe87a'], ['run', 'mspd', '#ff8a2a'], ['stand', 'anvil', '#a89fc0'], ['rng', 'arrows', '#4c9a5a'], ['red', 'def', '#ffe14d'], ['refl', 'thorn', '#e0573a'], ['healb', 'hp', '#ffffff'], ['killh', 'hp', '#6a2a4a'], ['dcd', 'dash', '#ffe14d'], ['low', 'hp', '#ff8a2a'], ['glass', 'atk', '#c0455a']]) ART_I[k] = g => { el(g, 0, 0, 28, 28, c); g.save(); g.scale(0.72, 0.72); ART_I[o](g); g.restore(); };
const icon = id => id[0] === '@' ? itemIcon('weapon', id.slice(1)) : spr('ic_' + id, 74, 74, ART_I[id]);

// ---------- 角色 ----------
const HAIR = (g, f, y = -52) => { g.beginPath(); g.arc(0, y + 6, 19, Math.PI, 0); g.quadraticCurveTo(10, y - 1, 2, y + 3); g.quadraticCurveTo(-10, y - 2, -19, y + 6); g.closePath(); g.fillStyle = f; g.fill(); g.stroke(); };
const HEROART = {
  batter: { skin: '#f6cfa5', body: '#f7f7fb', leg: '#e6e8f0', top: g => { g.beginPath(); g.arc(0, -47, 19.5, Math.PI, 0); g.closePath(); g.fillStyle = '#e8323e'; g.fill(); g.stroke(); rr(g, 0, -50, 27, 6, 3, '#b81f2c'); gt(g, 'B', 0, -57, 12, '#fff', null); }, mid: g => { ln(g, [-6, -26, -6, -12], '#e8323e', 2); ln(g, [6, -26, 6, -12], '#e8323e', 2); } },
  archer: { skin: '#f6cfa5', body: '#4c9a3f', leg: '#7a4a22', top: g => { po(g, [-21, -36, -20, -54, 0, -72, 20, -54, 21, -36, 14, -48, 0, -53, -14, -48], '#4c9a3f'); po(g, [9, -62, 24, -76, 19, -55], '#e8323e'); }, mid: g => { ln(g, [-9, -27, 9, -13], '#7a4a22', 4); } },
  hooper: { skin: '#a8693e', body: '#ff8a2a', leg: '#ff8a2a', top: g => { el(g, 0, -57, 20, 13, '#2a1a14'); rr(g, -19, -54, 38, 7, 3, '#fff'); }, mid: g => gt(g, '23', 0, -20, 12, '#fff', null) },
  ninja: { skin: '#f6cfa5', body: '#2e3560', leg: '#2e3560', top: g => { g.beginPath(); g.arc(0, -46, 19.5, Math.PI * 0.98, Math.PI * 0.02); g.lineTo(17, -48); g.lineTo(-17, -48); g.closePath(); g.fillStyle = '#2e3560'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, -44, 18.5, 0.1, Math.PI - 0.1); g.closePath(); g.fillStyle = '#2e3560'; g.fill(); g.stroke(); po(g, [-17, -56, -34, -62, -30, -50, -17, -51], '#e8323e'); rr(g, -18, -57, 36, 5, 2, '#e8323e'); }, mid: g => rr(g, -11, -15, 22, 5, 1, '#e8323e') },
  mage: { skin: '#f6cfa5', body: '#7a45d6', leg: '#5a2fa8', top: g => { HAIR(g, '#e8e0ff', -50); po(g, [-16, -54, 5, -92, 17, -54], '#7a45d6'); el(g, 0, -54, 27, 6.5, '#7a45d6'); star(g, 2, -66, 6, '#ffe14d', 5, 0.48, 0); }, mid: g => { ln(g, [0, -28, 0, -9], '#ffe14d', 3); } },
  chef: { skin: '#f6cfa5', body: '#fff', leg: '#4a4d5c', top: g => { el(g, -11, -68, 11, 10, '#fff'); el(g, 11, -68, 11, 10, '#fff'); el(g, 0, -72, 12, 11, '#fff'); rr(g, -16, -66, 32, 14, 2, '#fff'); ln(g, [-7, -36, -2, -38, 3, -36], '#4a2c12', 3); }, mid: g => { rr(g, -9, -30, 18, 6, 2, '#e8323e'); el(g, -4, -18, 1.6, 1.6, OUT, 0); el(g, 4, -18, 1.6, 1.6, OUT, 0); } },
  engineer: { skin: '#e8b88a', body: '#3a7bd0', leg: '#3a7bd0', top: g => { g.beginPath(); g.arc(0, -50, 19.5, Math.PI, 0); g.closePath(); g.fillStyle = '#ffcf2e'; g.fill(); g.stroke(); rr(g, -24, -53, 48, 6, 3, '#ffcf2e'); rr(g, -4, -70, 8, 18, 3, '#ffe88a'); }, mid: g => { rr(g, -7, -26, 14, 11, 2, '#ffcf2e'); } },
  nurse: { skin: '#f6cfa5', body: '#ffb0cf', leg: '#fff', top: g => { HAIR(g, '#b5562f', -51); po(g, [-13, -60, -15, -74, 15, -74, 13, -60], '#fff'); rr(g, -2, -73, 4, 11, 0, '#e8323e', 0); rr(g, -5.5, -69.5, 11, 4, 0, '#e8323e', 0); }, mid: g => { rr(g, -2, -26, 4, 12, 0, '#e8323e', 0); rr(g, -6, -22, 12, 4, 0, '#e8323e', 0); } },
};
function heroSpr(id, f, face = 0) { // f:0 站立 1~4 走路;face:0 正常 1 受傷 2 倒地
  return spr('h_' + id + f + '_' + face, 84, 104, g => {
    const H = HEROART[id], sw = [0, 5, 0, -5, 0][f], bob = f % 2 ? -2 : 0;
    rr(g, -10 + sw * 0.6, -11 - Math.max(0, sw * 0.6), 8, 12, 3, H.leg); rr(g, 2 - sw * 0.6, -11 - Math.max(0, -sw * 0.6), 8, 12, 3, H.leg);
    g.translate(0, bob);
    rr(g, -12, -31, 24, 23, 8, H.body); H.mid(g);
    el(g, -14, -20 + sw * 0.5, 5, 5, H.skin);
    el(g, 0, -45, 18, 16.5, H.skin);
    if (face === 2) { for (const x of [-6, 7]) { ln(g, [x - 3, -47, x + 3, -41], OUT, 2.5); ln(g, [x + 3, -47, x - 3, -41], OUT, 2.5); } }
    else if (face === 1) { ln(g, [-9, -46, -4, -43, -9, -40], OUT, 2.5); ln(g, [11, -46, 6, -43, 11, -40], OUT, 2.5); el(g, 1, -35, 3, 3, '#a02030', 0); }
    else { el(g, -5, -43, 2.8, 4.2, OUT, 0); el(g, 7, -43, 2.8, 4.2, OUT, 0); el(g, -4.2, -44.5, 1, 1.4, '#fff', 0); el(g, 7.8, -44.5, 1, 1.4, '#fff', 0); el(g, -11, -38, 3, 2, '#ff9a9a', 0); el(g, 12, -38, 3, 2, '#ff9a9a', 0); }
    H.top(g);
  }, 0.5, 0.95);
}

// ---------- 敵人(原點在腳下) ----------
const eyes = (g, x1, x2, y, r, col = '#fff', p = OUT) => { if (r < 5.5) { const m = (x1 + x2) / 2, d = Math.max(6, (x2 - x1) / 2); for (const x of [m - d, m + d]) { el(g, x, y, 4.4, 4.8, col, 0); rr(g, x - 0.4, y - 1.6, 3.6, 4.6, 0, p, 0); } return; } for (const x of [x1, x2]) { el(g, x, y, r, r, col); el(g, x + r * 0.25, y, r * 0.42, r * 0.42, p, 0); } };
const angry = (g, x1, x2, y, w) => { ln(g, [x1 - w, y - w * 0.5, x1 + w, y + w * 0.4], OUT, 3.5); ln(g, [x2 + w, y - w * 0.5, x2 - w, y + w * 0.4], OUT, 3.5); };
// 兇的眼睛:外高內低的發光眼,不畫瞳孔(瞳孔縮小後會像鬥雞眼)
const glare = (g, x, y, w, h, c, c2 = '#fff') => { for (const k of [-1, 1]) { const a = q => k * (x + q * w); po(g, [a(-0.5), y - h * 0.1, a(0.55), y - h * 0.75, a(0.5), y + h * 0.35, a(-0.15), y + h * 0.5], c); if (w > 13) el(g, k * (x + w * 0.1), y - h * 0.05, 3, 3, c2, 0); } };
const ENART = {
  zombie: (g, f, c) => { const s = f ? 4 : -4; rr(g, -10, -11 + (f ? -2 : 0), 8, 12, 3, c[1]); rr(g, 2, -11 + (f ? 0 : -2), 8, 12, 3, c[1]); rr(g, -12, -30, 24, 21, 5, c[1]); po(g, [-12, -12, -7, -8, -2, -12, 3, -8, 8, -12, 12, -9, 12, -16, -12, -16], c[1], 0); rr(g, 6, -29 + s * 0.3, 21, 8, 4, c[0]); rr(g, 2, -21 - s * 0.3, 21, 8, 4, c[0]); el(g, 0, -42, 16, 15, c[0]); eyes(g, -4, 8, -44, 5); ln(g, [-3, -33, 2, -35, 7, -33], OUT, 2.5); po(g, [-10, -55, -4, -62, 0, -56, 6, -61, 9, -54], c[2]); },
  bat: (g, f, c) => { const w = f ? -13 : 9; for (const s of [-1, 1]) po(g, [8 * s, -24, 20 * s, -30 + w, 34 * s, -24 + w, 28 * s, -16 + w * 0.5, 20 * s, -18 + w * 0.3, 8 * s, -14], c[1]); po(g, [-9, -31, -8, -43, -1, -34], c[0]); po(g, [9, -31, 8, -43, 1, -34], c[0]); el(g, 0, -23, 13, 12, c[0]); eyes(g, -4, 5, -25, 4, '#ffe14d'); po(g, [-4, -17, -1, -17, -2.5, -12], '#fff', 0); po(g, [2, -17, 5, -17, 3.5, -12], '#fff', 0); },
  spider: (g, f, c) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (i % 2 === f ? 3 : 0); bar(g, [s * 8, -13, s * (18 + i * 2), -25 + i * 5 - u, s * (24 + i * 1.5), -8 + i * 4 - u], c[1], 2.5); } g.lineWidth = 3; el(g, 0, -17, 15, 13, c[0]); po(g, [-4, -26, 4, -26, 0, -19], c[2], 0); po(g, [-4, -13, 4, -13, 0, -19], c[2], 0); el(g, 0, -7, 9, 7, c[0]); el(g, -3.5, -8, 2.4, 2.4, '#ff4d4d', 0); el(g, 3.5, -8, 2.4, 2.4, '#ff4d4d', 0); },
  skeleton: (g, f, c) => { bar(g, [-5, -12, -6 + (f ? 3 : 0), 0], c[0], 4); bar(g, [5, -12, 6 - (f ? 3 : 0), 0], c[0], 4); bar(g, [0, -30, 0, -12], c[0], 5); for (const y of [-27, -21, -15]) bar(g, [-8, y, 8, y], c[0], 2.5); bar(g, [8, -27, 18, -20], c[0], 3.5); g.lineWidth = 3; rr(g, -7, -37, 16, 8, 2, c[0]); el(g, 0, -45, 15, 13, c[0]); el(g, -4, -44, 4, 4.5, OUT, 0); el(g, 7, -44, 4, 4.5, OUT, 0); for (const x of [-3, 1, 5]) ln(g, [x, -35, x, -31], OUT, 1.5); g.save(); g.translate(20, -20); g.scale(0.75, 0.75); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(20, 0, 0, 20); g.lineWidth = 7; g.stroke(); g.lineWidth = 3; g.strokeStyle = c[1]; g.stroke(); g.restore(); },
  fat: (g, f, c) => { const s = f ? 3 : -3; rr(g, -19, -13 + (f ? -2 : 0), 15, 14, 4, '#4a5a8a'); rr(g, 4, -13 + (f ? 0 : -2), 15, 14, 4, '#4a5a8a'); el(g, 0, -28, 28, 21, c[0]); po(g, [-27, -34, -20, -47, 20, -47, 27, -34, 26, -26, 14, -21, 5, -25, -6, -20, -16, -24, -26, -25], c[1]); el(g, 3, -16, 2.5, 2.5, c[2], 0); rr(g, -34, -42 + s, 14, 27, 7, c[0]); rr(g, 20, -42 - s, 14, 27, 7, c[0]); rr(g, -35, -43 + s, 16, 11, 5, c[1]); rr(g, 19, -43 - s, 16, 11, 5, c[1]); rr(g, -17, -70, 34, 27, 11, c[0]); el(g, -6, -60, 4.5, 4.5, '#fff', 0); el(g, 8, -60, 4.5, 4.5, '#fff', 0); el(g, -5, -59, 2, 2, OUT, 0); el(g, 9, -59, 2, 2, OUT, 0); rr(g, -9, -53, 20, 5, 1, '#5a2030', 0); rr(g, -5, -53, 4, 3, 0, '#fff', 0); },
  ghost: (g, f, c) => { const w = f ? 3 : -3; g.beginPath(); g.moveTo(-18, -8); g.lineTo(-18, -34); g.arc(0, -34, 18, Math.PI, 0); g.lineTo(18, -8); g.quadraticCurveTo(12, -2 + w, 9, -9); g.quadraticCurveTo(4, -1 - w, 0, -9); g.quadraticCurveTo(-5, -1 + w, -9, -9); g.quadraticCurveTo(-13, -2 - w, -18, -8); g.closePath(); g.fillStyle = c[0]; g.fill(); g.stroke(); el(g, -5, -34, 4, 6, OUT, 0); el(g, 8, -34, 4, 6, OUT, 0); el(g, 2, -21, 4, 5, '#5a4a7a', 0); el(g, -11, -26, 3, 2, c[1], 0); el(g, 14, -26, 3, 2, c[1], 0); },
  slime: (g, f, c) => { const q = f ? 3 : -2; g.beginPath(); g.moveTo(-20 - q, 0); g.quadraticCurveTo(-22, -28 + q, 0, -30 + q); g.quadraticCurveTo(22, -28 + q, 20 + q, 0); g.closePath(); g.fillStyle = c[0]; g.fill(); g.stroke(); el(g, -8, -21 + q, 5, 3, c[1], 0); eyes(g, -5, 7, -12 + q * 0.5, 4.5); ln(g, [-2, -5, 3, -4, 7, -5], OUT, 2); },
  bomber: (g, f, c) => { rr(g, -9, -7 - (f ? 2 : 0), 7, 8, 2, '#f0802a'); rr(g, 2, -7 - (f ? 0 : 2), 7, 8, 2, '#f0802a'); el(g, 0, -22, 17, 17, c[0]); el(g, -7, -30, 4, 3, '#8b84b5', 0); rr(g, -5, -44, 10, 7, 2, '#8d95a8'); ln(g, [0, -44, 6, -52], '#e8c690', 3); star(g, 7, -53, f ? 9 : 6, '#ffcf2e', 6, 0.5, 0); eyes(g, -4, 7, -23, 5); angry(g, -4, 7, -29, 5); },
  mummy: (g, f, c) => { rr(g, -10, -11 + (f ? -2 : 0), 8, 12, 3, c[0]); rr(g, 2, -11 + (f ? 0 : -2), 8, 12, 3, c[0]); rr(g, -12, -32, 24, 23, 6, c[0]); rr(g, 5, -28, 21, 8, 4, c[0]); el(g, 0, -43, 16, 15, c[0]); for (const [a, b] of [[-14, -49], [-11, -26], [-11, -18]]) ln(g, [a, b, -a, b + 3], c[1], 2); rr(g, -12, -46, 26, 8, 3, OUT, 0); el(g, -3, -42, 3, 3, '#ff4d4d', 0); el(g, 8, -42, 3, 3, '#ff4d4d', 0); ln(g, [-12, -30, -22, -22 + (f ? 3 : 0)], OUT, 6); ln(g, [-12, -30, -22, -22 + (f ? 3 : 0)], c[0], 3); },
  mimic: (g, f) => { const o = f ? -8 : 0; po(g, [-24, -22, 24, -22, 24, -38 + o, -24, -38 + o], '#3a1424'); rr(g, -24, -52 + o, 48, 17, 7, '#b87333'); rr(g, -24, -20, 48, 20, 3, '#a5672b'); for (const x of [-20, -9, 2, 13]) { po(g, [x, -35 + o, x + 8, -35 + o, x + 4, -27 + o], '#fff', 0); po(g, [x, -20, x + 8, -20, x + 4, -27], '#fff', 0); } po(g, [4, -20, 16, -20, 18, -8, 11, -3, 6, -8], '#ff5a7a'); for (const x of [-20, 14]) { rr(g, x, -52 + o, 6, 17, 0, '#f2c33c', 0); rr(g, x, -20, 6, 20, 0, '#f2c33c', 0); } g.save(); g.translate(0, -44 + o); glare(g, 7, 0, 11, 9, '#ffe14d'); g.restore(); },
  yeti: (g, f, c) => { rr(g, -18, -10 + (f ? -2 : 0), 14, 11, 4, c[0]); rr(g, 4, -10 + (f ? 0 : -2), 14, 11, 4, c[0]); star(g, 0, -30, 31, c[0], 14, 0.86); el(g, -27, -24, 9, 12, c[0]); el(g, 27, -24, 9, 12, c[0]); el(g, 2, -36, 15, 12, c[1]); eyes(g, -4, 9, -38, 4); po(g, [-3, -30, 1, -30, -1, -25], '#fff', 0); po(g, [6, -30, 10, -30, 8, -25], '#fff', 0); po(g, [-17, -52, -26, -64, -10, -57], '#8d95a8'); po(g, [17, -52, 26, -64, 10, -57], '#8d95a8'); },
  imp: (g, f, c) => { rr(g, -8, -8 - (f ? 2 : 0), 6, 9, 2, c[0]); rr(g, 2, -8 - (f ? 0 : 2), 6, 9, 2, c[0]); po(g, [-9, -20, -26, -31 + (f ? 4 : 0), -22, -14, -9, -13], c[1]); po(g, [9, -20, 26, -31 + (f ? 4 : 0), 22, -14, 9, -13], c[1]); rr(g, -10, -24, 20, 18, 7, c[0]); el(g, 0, -33, 14, 12, c[0]); po(g, [-12, -39, -16, -52, -5, -44], '#f4f1e4'); po(g, [12, -39, 16, -52, 5, -44], '#f4f1e4'); glare(g, 5.5, -33, 9, 9, '#ffe14d'); ln(g, [-4, -26, 4, -26], OUT, 2.5); },
  nest: (g, f, c) => { el(g, 0, -20, 32, 24, '#5a3a4a'); for (const [x, y] of [[-14, -30], [10, -34], [0, -18], [18, -16], [-19, -12]]) { el(g, x, y, 8, 9, f ? '#b04a8a' : '#8a3a6a'); el(g, x - 2, y - 3, 2, 2, '#ffb0dc', 0); } },
};
const enSpr = (art, f, c, key) => spr('e_' + key + f, 88, 92, g => ENART[art](g, f, c), 0.5, 0.88);

// ---------- 頭目 ----------
const BOSSART = {
  // 殭屍王:紅披風、白毛領、皇冠、垂著大拳頭
  zking: (g, f) => { const s = f ? 5 : -5, G1 = '#8fca68', G2 = '#6ba54c', P1 = '#6a4a9a', P2 = '#4e3478';
    po(g, [-46, -106, 46, -106, 70, -10, 52, -18, 36, -6, 18, -16, 0, -6, -18, -16, -36, -6, -52, -18, -70, -10], '#b01c34');
    for (const k of [-1, 1]) { const u = (k > 0 ? f : !f) ? -5 : 0; rr(g, k * 19 - 14, -34 + u, 28, 28, 5, P2); rr(g, k * 21 - 17, -12 + u, 34, 13, 5, '#5a3a26'); }
    po(g, [-42, -104, 42, -104, 36, -28, 24, -20, 12, -28, 0, -20, -12, -28, -24, -20, -36, -28], P1); po(g, [12, -104, 42, -104, 36, -28, 24, -20, 14, -27], P2, 0); po(g, [-42, -104, 42, -104, 36, -28, 24, -20, 12, -28, 0, -20, -12, -28, -24, -20, -36, -28], null);
    rr(g, -38, -52, 76, 12, 0, '#8a5a2c'); rr(g, -11, -56, 22, 20, 4, '#ffcf2e');
    for (const k of [-1, 1]) { const y = s * k; po(g, [k * 38, -102, k * 62, -96, k * 72, -66 + y, k * 48, -60 + y], k > 0 ? P2 : P1); po(g, [k * 50, -64 + y, k * 70, -68 + y, k * 72, -46 + y, k * 52, -44 + y], G2); rr(g, k * 63 - 17, -52 + y, 34, 30, 9, G1); for (const o of [-6, 4]) ln(g, [k * 63 + o, -34 + y, k * 63 + o, -25 + y], OUT, 2.5); }
    rr(g, -52, -114, 104, 21, 10, '#f4f1e4'); for (const x of [-38, -17, 14, 36]) rr(g, x - 2, -105, 5, 7, 0, OUT, 0);
    rr(g, -33, -162, 66, 58, 17, G1); rr(g, 25, -150, 8, 36, 3, G2, 0); rr(g, -33, -162, 66, 58, 17, null); for (const k of [-1, 1]) po(g, [k * 32, -142, k * 45, -148, k * 41, -128, k * 32, -126], G1);
    glare(g, 14, -138, 20, 15, '#ffe14d', '#e8323e'); rr(g, -5, -129, 3, 5, 0, OUT, 0); rr(g, 3, -129, 3, 5, 0, OUT, 0);
    rr(g, -21, -121, 42, 13, 3, '#4a1626'); for (const x of [-17, -5, 9]) rr(g, x, -120, 6, 6, 0, '#fff', 0); rr(g, -11, -113, 6, 4, 0, '#fff', 0); rr(g, 4, -113, 6, 4, 0, '#fff', 0);
    po(g, [-34, -155, -40, -186, -20, -171, 0, -196, 20, -171, 40, -186, 34, -155], '#ffcf2e'); rr(g, -34, -163, 68, 9, 0, '#e8a51e'); el(g, 0, -172, 6, 7, '#e8323e'); el(g, -24, -170, 3.5, 3.5, '#4aa8ff', 0); el(g, 24, -170, 3.5, 3.5, '#4aa8ff', 0); },
  // 南瓜王:雕刻南瓜頭、黑披風、藤蔓手
  pking: (g, f) => { const s = f ? 5 : -5, L = '#4c9a3f', Y = '#ffe14d', O = '#f5852a', D = '#d9661a';
    for (const k of [-1, 1]) { const y = s * k; bar(g, [k * 28, -56, k * 58, -66 + y, k * 72, -38 + y], L, 10); g.lineWidth = 3; for (const a of [-12, 0, 12]) po(g, [k * 72 + a - 5, -36 + y, k * 72 + a + 5, -36 + y, k * 72 + a * 1.5, -14 + y], '#6fc05a'); rr(g, k * 72 - 15, -47 + y, 30, 16, 6, '#6fc05a'); }
    po(g, [-34, -66, 34, -66, 54, 0, 36, -9, 18, 0, 0, -9, -18, 0, -36, -9, -54, 0], '#3a2456'); po(g, [-13, -66, 13, -66, 19, -8, 0, -9, -19, -8], '#5d3f86', 0); po(g, [-34, -66, -62, -84, -30, -78, 30, -78, 62, -84, 34, -66, 0, -54], '#6a4a9a');
    el(g, 0, -114, 66, 47, D); el(g, -4, -115, 54, 46, O, 0); el(g, -8, -117, 27, 45, '#ff9d42', 0); for (const x of [-34, 26]) ln(g, [x, -152, x * 1.18, -140], D, 3); el(g, 0, -114, 66, 47, null);
    po(g, [-12, -158, -9, -178, -22, -188, -6, -194, 9, -180, 12, -158, 0, -153], L); po(g, [10, -160, 30, -174, 46, -162, 28, -154], '#6fc05a');
    po(g, [-50, -132, -14, -113, -38, -103], Y); po(g, [50, -132, 14, -113, 38, -103], Y); po(g, [0, -112, 6, -101, -6, -101], OUT, 0);
    po(g, [-46, -98, -30, -92, -24, -84, -16, -92, -6, -91, 0, -82, 6, -91, 16, -92, 24, -84, 30, -92, 46, -98, 34, -78, 20, -72, 13, -80, 6, -71, -8, -71, -14, -80, -20, -72, -34, -78], Y); },
  // 蜘蛛女王:大肚子、骷髏花紋、皇冠
  squeen: (g, f) => { g.scale(0.92, 0.92);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = i % 2 === f ? 9 : 0; bar(g, [s * 22, -50, s * (62 + i * 5), -106 + i * 21 - u, s * (84 + i * 4), -34 + i * 15 - u], '#6a3f86', 8); el(g, s * (62 + i * 5), -106 + i * 21 - u, 6, 6, '#b05ad0'); }
    g.lineWidth = 3; el(g, 0, -98, 54, 50, '#5a2f72'); el(g, -12, -108, 34, 30, '#6d3c88', 0); el(g, 0, -98, 54, 50, null); el(g, 0, -116, 19, 17, '#ff5a94', 0); rr(g, -10, -104, 20, 12, 2, '#ff5a94', 0); el(g, -7, -115, 5, 6, '#3a1c4c', 0); el(g, 7, -115, 5, 6, '#3a1c4c', 0); for (const x of [-4, 3]) ln(g, [x, -98, x, -92], '#3a1c4c', 2.5);
    el(g, 0, -38, 37, 30, '#8a52a8'); el(g, 0, -29, 24, 15, '#a56cc4', 0); po(g, [-25, -62, -30, -88, -13, -75, 0, -96, 13, -75, 30, -88, 25, -62], '#ffcf2e'); el(g, 0, -72, 4.5, 4.5, '#e8323e', 0);
    glare(g, 14, -41, 20, 17, '#ff4d6d'); for (const k of [-1, 1]) { el(g, k * 28, -52, 4, 4, '#ff4d6d', 0); po(g, [k * 3, -20, k * 14, -20, k * 10, 3], '#fff'); } },
  // 冰霜巨人:冰晶肩膀、長鬍子、大冰拳
  frost: (g, f) => { const s = f ? 6 : -6, A = '#8fd0f0', B = '#5f9fd4', C = '#d8f4ff', E = '#3f78b4';
    for (const k of [-1, 1]) { const u = (k > 0 ? f : !f) ? -5 : 0; po(g, [k * 6, -36 + u, k * 38, -36 + u, k * 44, 0 + u, k * 4, 0 + u], B); }
    po(g, [-46, -128, 46, -128, 58, -96, 40, -30, 0, -22, -40, -30, -58, -96], A); po(g, [10, -128, 46, -128, 58, -96, 40, -30, 0, -22, 22, -76], B, 0); po(g, [-42, -110, -20, -120, -30, -66], C, 0); po(g, [-46, -128, 46, -128, 58, -96, 40, -30, 0, -22, -40, -30, -58, -96], null);
    po(g, [-42, -44, 42, -44, 38, -26, 24, -14, 12, -26, 0, -12, -12, -26, -24, -14, -38, -26], E); rr(g, -12, -48, 24, 16, 3, C);
    for (const k of [-1, 1]) { const y = s * k; po(g, [k * 50, -114, k * 76, -104, k * 82, -60 + y, k * 60, -56 + y], k > 0 ? B : A); po(g, [k * 54, -66 + y, k * 86, -68 + y, k * 98, -48 + y, k * 90, -22 + y, k * 62, -20 + y, k * 50, -42 + y], k > 0 ? B : A); po(g, [k * 58, -60 + y, k * 82, -62 + y, k * 72, -48 + y], C, 0); po(g, [k * 36, -120, k * 42, -160, k * 56, -128, k * 74, -152, k * 82, -100, k * 56, -98], C); po(g, [k * 58, -124, k * 72, -142, k * 76, -106], A, 0); }
    rr(g, -31, -162, 62, 50, 12, '#b8e6f9'); po(g, [-35, -134, -18, -129, 0, -134, 18, -129, 35, -134, 30, -104, 18, -90, 12, -100, 0, -76, -12, -100, -18, -90, -30, -104], '#fff'); rr(g, -13, -124, 26, 8, 3, '#1c3f7a');
    rr(g, -28, -153, 56, 17, 3, '#1c3f7a', 0); glare(g, 14, -143, 19, 13, '#5fe6ff'); rr(g, -6, -141, 12, 13, 4, A);
    po(g, [-34, -152, -40, -178, -22, -168, -14, -192, 0, -174, 14, -192, 22, -168, 40, -178, 34, -152], C); po(g, [4, -154, 14, -186, 20, -164, 36, -172, 32, -154], A, 0); },
  // 巨龍
  dragon: (g, f) => { const w = f ? -36 : 16, R = '#c92f3c', R2 = '#9c1f2e';
    for (const k of [-1, 1]) { po(g, [k * 28, -98, k * 74, -150 + w, k * 128, -132 + w, k * 118, -92 + w * 0.8, k * 98, -98 + w * 0.6, k * 88, -64 + w * 0.6, k * 66, -76 + w * 0.4, k * 34, -56], '#ff8a3d'); for (const [x, y] of [[98, -98 + w * 0.6], [66, -76 + w * 0.4]]) ln(g, [k * 74, -146 + w, k * x, y - 4], '#d9601f', 3); bar(g, [k * 28, -98, k * 74, -150 + w, k * 128, -132 + w], R2, 7); }
    g.lineWidth = 3; bar(g, [30, -20, 74, -8, 96, -26], R, 14); g.lineWidth = 3; po(g, [90, -22, 118, -46, 106, -12], '#ffcf2e');
    for (const k of [-1, 1]) { rr(g, k * 25 - 15, -28, 30, 28, 9, R2); for (const o of [-8, 0, 8]) po(g, [k * 25 + o - 4, -2, k * 25 + o + 4, -2, k * 25 + o, 7], '#fff', 0); }
    po(g, [-30, -104, 30, -104, 44, -66, 42, -30, 22, -12, -22, -12, -42, -30, -44, -66], R); po(g, [-18, -100, 18, -100, 27, -64, 25, -32, 13, -17, -13, -17, -25, -32, -27, -64], '#ffcf7a'); for (const y of [-80, -64, -48, -32]) ln(g, [-20, y, 20, y], '#e0a050', 3);
    for (const k of [-1, 1]) { bar(g, [k * 38, -82, k * 54, -62, k * 44, -50], R, 9); g.lineWidth = 3; po(g, [k * 38, -50, k * 48, -50, k * 40, -40], '#fff', 0); po(g, [k * 18, -152, k * 32, -166, k * 50, -192, k * 46, -160, k * 32, -142], '#f4f1e4'); po(g, [k * 30, -138, k * 52, -146, k * 44, -126, k * 32, -122], R2); }
    po(g, [-8, -154, 0, -174, 8, -154], '#ffcf2e'); po(g, [-26, -156, 26, -156, 38, -136, 30, -106, 18, -92, -18, -92, -30, -106, -38, -136], R); po(g, [-18, -128, 18, -128, 28, -106, 18, -92, -18, -92, -28, -106], '#e8605a');
    glare(g, 18, -137, 21, 16, '#ffe14d', OUT); for (const k of [-1, 1]) { el(g, k * 9, -117, 3, 3.4, OUT, 0); po(g, [k * 24, -103, k * 14, -100, k * 18, -86], '#fff'); po(g, [k * 10, -99, k * 2, -99, k * 6, -89], '#fff', 0); } ln(g, [-25, -104, -12, -99, 12, -99, 25, -104], OUT, 3); },
};
const bossSpr = (id, f) => spr('b_' + id + f, 280, 220, g => BOSSART[id](g, f), 0.5, 0.93);

// ---------- 場景物件(原點在底部) ----------
const wood = (g, x, y, w, h) => { rr(g, x, y, w, h, 3, '#c08a50'); ln(g, [x + 3, y + h / 3, x + w - 3, y + h / 3], '#8a5a2c', 2); ln(g, [x + 3, y + h * 2 / 3, x + w - 3, y + h * 2 / 3], '#8a5a2c', 2); };
const NPCd = (g, id, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.drawImage(heroSpr(id, 0).c, -42, -98.8, 84, 104); g.restore(); };
const ART_P = {
  crate: [56, 60, g => { rr(g, -22, -42, 44, 42, 3, '#c08a50'); ln(g, [-18, -38, 18, -4], '#8a5a2c', 6); ln(g, [18, -38, -18, -4], '#8a5a2c', 6); rr(g, -22, -42, 44, 42, 3, null); rr(g, -22, -42, 44, 8, 2, '#dba86c'); rr(g, -22, -8, 44, 8, 2, '#dba86c'); }],
  barrel: [54, 66, g => { rr(g, -19, -46, 38, 46, 8, '#e8323e'); rr(g, -21, -38, 42, 6, 2, '#8d95a8'); rr(g, -21, -10, 42, 6, 2, '#8d95a8'); el(g, 0, -46, 19, 6, '#ff6a6a'); flame(g, 0, -12, 0.85); }],
  chest: [66, 60, g => { rr(g, -26, -24, 52, 24, 3, '#a5672b'); rr(g, -27, -42, 54, 20, 9, '#c08a50'); for (const x of [-20, 14]) rr(g, x, -42, 6, 42, 1, '#f2c33c'); rr(g, -7, -30, 14, 14, 3, '#ffcf2e'); el(g, 0, -23, 2.5, 3, OUT, 0); }],
  chestopen: [66, 70, g => { rr(g, -27, -52, 54, 20, 9, '#8a5a2c'); rr(g, -26, -34, 52, 12, 1, '#3a2010'); el(g, -8, -27, 8, 5, '#ffcf2e'); el(g, 9, -27, 9, 5, '#ffcf2e'); rr(g, -26, -24, 52, 24, 3, '#a5672b'); for (const x of [-20, 14]) rr(g, x, -24, 6, 24, 1, '#f2c33c'); }],
  altar: [90, 100, g => { rr(g, -34, -16, 68, 16, 3, '#6b6480'); rr(g, -24, -34, 48, 20, 2, '#857d9e'); rr(g, -32, -44, 64, 12, 3, '#a49cc0'); el(g, 0, -66, 17, 17, '#b04dff'); el(g, -5, -72, 5, 4, '#f0d8ff', 0); }],
  fountain: [120, 100, g => { el(g, 0, -20, 54, 22, '#8d95a8'); el(g, 0, -24, 46, 16, '#4ab8f0'); rr(g, -7, -58, 14, 34, 3, '#aeb8cc'); el(g, 0, -58, 22, 9, '#aeb8cc'); el(g, 0, -60, 16, 5, '#9ce8ff', 0); ln(g, [0, -62, 0, -80], '#d0f2ff', 5); ln(g, [0, -80, -14, -68, -20, -40], '#9ce8ff', 4); ln(g, [0, -80, 14, -68, 20, -40], '#9ce8ff', 4); }],
  slots: [96, 110, g => { rr(g, -30, -86, 60, 86, 8, '#e8323e'); rr(g, -24, -68, 48, 26, 3, '#fff'); for (const [i, x] of [-15, 0, 15].entries()) { g.save(); g.translate(x, -55); g.scale(0.3, 0.3); [ART_I.star, ART_I.gold, ART_I.hp][i](g); g.restore(); } rr(g, -20, -30, 40, 14, 3, '#ffcf2e'); bar(g, [30, -40, 37, -66], '#c5ccda', 4); g.lineWidth = 3; el(g, 37, -68, 6, 6, '#ffcf2e'); gt(g, '拉霸', 0, -77, 11, '#ffe14d', null); }],
  cannon: [96, 76, g => { g.save(); g.translate(0, -28); g.rotate(-0.12); rr(g, -26, -15, 66, 30, 12, '#4a4d5c'); rr(g, 32, -18, 11, 36, 3, '#6b7084'); g.restore(); el(g, -6, -14, 15, 15, '#a5672b'); el(g, -6, -14, 5, 5, '#5a3a1c'); }],
  spring: [64, 40, g => { el(g, 0, -4, 25, 9, '#4a4d5c'); ln(g, [-13, -5, 13, -9, -13, -13, 13, -17], OUT, 7); ln(g, [-13, -5, 13, -9, -13, -13, 13, -17], '#c5ccda', 3); el(g, 0, -20, 26, 10, '#5ee06a'); arrowUp(g, 0, -20, 0.55, '#fff'); }],
  cage: [84, 90, g => { rr(g, -34, -76, 68, 8, 2, '#6b7084'); rr(g, -34, -8, 68, 8, 2, '#6b7084'); for (let i = 0; i < 6; i++) bar(g, [-29 + i * 11.6, -69, -29 + i * 11.6, -8], '#aeb8cc', 3); }],
  airdrop: [64, 66, g => { rr(g, -25, -42, 50, 42, 4, '#5e8a4a'); rr(g, -25, -26, 50, 9, 0, '#ffd02e'); rr(g, -8, -36, 16, 30, 2, '#fff'); rr(g, -2.5, -32, 5, 20, 0, '#e8323e', 0); rr(g, -7, -25, 14, 5, 0, '#e8323e', 0); }],
  chute: [110, 70, g => { g.beginPath(); g.arc(0, -4, 48, Math.PI, 0); g.quadraticCurveTo(32, -16, 16, -4); g.quadraticCurveTo(0, -16, -16, -4); g.quadraticCurveTo(-32, -16, -48, -4); g.fillStyle = '#ff8a2a'; g.fill(); g.stroke(); po(g, [-16, -4, 0, -52, 16, -4, 0, -10], '#fff'); }],
  portal: [100, 120, g => { el(g, 0, -52, 40, 52, '#4a4d5c'); el(g, 0, -52, 31, 43, '#7a45d6'); el(g, 0, -52, 22, 32, '#b07aff', 0); el(g, 0, -52, 11, 18, '#fff', 0); }],
  rock: [64, 54, g => { po(g, [-26, 0, -28, -18, -14, -36, 8, -40, 26, -22, 27, 0], '#8d95a8'); po(g, [-18, -18, -10, -30, 5, -33, -2, -18], '#c5ccda', 0); }],
  tree: [96, 118, g => { rr(g, -8, -34, 16, 34, 4, '#8a5a2c'); el(g, -20, -48, 22, 20, '#3f9a45'); el(g, 20, -48, 22, 20, '#3f9a45'); el(g, 0, -72, 29, 27, '#54b858'); el(g, 0, -50, 24, 17, '#54b858', 0); el(g, -9, -80, 9, 6, '#8fe08a', 0); for (const [x, y] of [[-14, -56], [13, -62], [2, -88]]) el(g, x, y, 4, 4, '#e8323e'); }],
  grave: [56, 60, g => { rr(g, -19, -44, 38, 44, 16, '#8a87a0'); rr(g, -24, -8, 48, 8, 3, '#6b6480'); ln(g, [0, -34, 0, -16], '#4a4560', 4); ln(g, [-7, -28, 7, -28], '#4a4560', 4); }],
  pumpkin: [58, 50, g => { el(g, -12, -16, 13, 16, '#e8731c'); el(g, 12, -16, 13, 16, '#e8731c'); el(g, 0, -16, 13, 17, '#ff9a3d'); rr(g, -4, -40, 8, 10, 2, '#4c9a3f'); }],
  web: [64, 64, g => { bar(g, [0, 0, 0, -48], '#8a7a8a', 6); el(g, 0, -34, 22, 21, 'rgba(240,240,255,.92)'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; ln(g, [-Math.cos(a) * 21, -34 - Math.sin(a) * 20, Math.cos(a) * 21, -34 + Math.sin(a) * 20], '#a8a0b8', 1.5); } }],
  icerock: [62, 74, g => { po(g, [-26, 0, -20, -34, -7, -22, 2, -60, 14, -26, 24, -34, 27, 0], '#8fd8f5'); po(g, [-3, -14, 2, -48, 7, -16], '#e2f8ff', 0); }],
  lavarock: [64, 56, g => { po(g, [-27, 0, -24, -24, -6, -42, 14, -36, 27, -14, 27, 0], '#4a3540'); ln(g, [-14, -4, -6, -20, 4, -16, 10, -30], '#ff8a2a', 4); }],
  spikes0: [60, 40, g => { rr(g, -26, -30, 52, 30, 3, '#5a5568'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) el(g, -16 + i * 16, -22 + j * 13, 4, 3, OUT, 0); }],
  spikes1: [60, 58, g => { rr(g, -26, -30, 52, 30, 3, '#5a5568'); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) po(g, [-22 + i * 16, -17 + j * 13, -16 + i * 16, -42 + j * 13, -10 + i * 16, -17 + j * 13], '#e8ecf5'); }],
  vent: [60, 44, g => { rr(g, -25, -32, 50, 32, 14, '#4a3a40'); for (const y of [-24, -16, -8]) ln(g, [-14, y, 14, y], '#ff8a2a', 3); }],
  sign: [60, 60, g => { bar(g, [0, 0, 0, -24], '#8a5a2c', 6); g.lineWidth = 3; rr(g, -24, -48, 48, 27, 4, '#e8c690'); gt(g, '?', 0, -33, 27, '#7a4a22', null); }],
  dummy: [64, 86, g => { bar(g, [0, 0, 0, -30], '#8a5a2c', 7); bar(g, [-24, -38, 24, -38], '#e8c690', 9); g.lineWidth = 3; rr(g, -14, -50, 28, 30, 8, '#e8c690'); el(g, 0, -62, 14, 13, '#f0d8a8'); ln(g, [-7, -66, -3, -62], OUT, 2.5); ln(g, [-3, -66, -7, -62], OUT, 2.5); ln(g, [7, -66, 3, -62], OUT, 2.5); ln(g, [3, -66, 7, -62], OUT, 2.5); g.save(); g.translate(0, -36); g.scale(0.42, 0.42); target(g); g.restore(); }],
  hoop: [90, 130, g => { rr(g, -4, -70, 8, 70, 2, '#6b7084'); rr(g, -36, -122, 72, 50, 4, '#fff'); rr(g, -14, -100, 28, 20, 1, null); el(g, 0, -76, 17, 6, null); g.save(); g.strokeStyle = '#ff8a2a'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -76, 17, 6, 0, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; for (const x of [-14, -5, 5, 14]) { g.beginPath(); g.moveTo(x, -72); g.lineTo(x * 0.6, -52); g.stroke(); } g.restore(); }],
  b_shop: [230, 200, g => { rr(g, -90, -100, 180, 100, 4, '#f6e2b8'); rr(g, -76, -62, 152, 40, 3, '#8a5a2c'); for (const [i, x] of [-52, -18, 18, 52].entries()) { g.save(); g.translate(x, -44); g.scale(0.52, 0.52); [ART_E.cap, ART_E.tshirt, ART_I.food, ART_E.clover][i](g); g.restore(); } for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-104 + i * 26, -124); g.lineTo(-78 + i * 26, -124); g.lineTo(-78 + i * 26, -92); g.arc(-91 + i * 26, -92, 13, 0, Math.PI); g.closePath(); g.fillStyle = i % 2 ? '#fff' : '#e8323e'; g.fill(); g.stroke(); } rr(g, -52, -170, 104, 42, 6, '#ffcf2e'); gt(g, '商店', 0, -148, 28, '#fff'); }],
  b_smith: [230, 200, g => { rr(g, -88, -112, 176, 112, 4, '#7a7488'); po(g, [-104, -108, -80, -146, 80, -146, 104, -108], '#4a4560'); rr(g, 50, -182, 24, 40, 2, '#5a5568'); rr(g, -70, -78, 58, 78, 26, '#2a1a24'); flame(g, -41, -4, 2.2); g.save(); g.translate(40, -26); g.scale(1.25, 1.25); ART_I.anvil(g); g.restore(); rr(g, -62, -178, 104, 42, 6, '#ff8a2a'); gt(g, '鐵匠', -10, -156, 28, '#fff'); }],
  b_store: [230, 190, g => { rr(g, -92, -106, 184, 106, 4, '#5a8ac0'); po(g, [-104, -102, 0, -146, 104, -102], '#3a5f8a'); rr(g, -56, -74, 112, 74, 2, '#c5ccda'); for (const y of [-60, -45, -30, -15]) ln(g, [-52, y, 52, y], '#8d95a8', 2); g.save(); g.translate(66, 0); g.scale(0.9, 0.9); ART_P.chest[2](g); g.restore(); rr(g, -52, -176, 104, 42, 6, '#4aa8ff'); gt(g, '倉庫', 0, -154, 28, '#fff'); }],
  b_gate: [250, 230, g => { rr(g, -92, -150, 34, 150, 4, '#6b6480'); rr(g, 58, -150, 34, 150, 4, '#6b6480'); el(g, 0, -72, 58, 74, '#7a45d6'); el(g, 0, -72, 42, 56, '#a86dff', 0); el(g, 0, -72, 24, 34, '#e6ccff', 0); rr(g, -106, -178, 212, 36, 6, '#857d9e'); rr(g, -86, -212, 172, 46, 6, '#7a45d6'); gt(g, '關卡入口', 0, -188, 28, '#fff'); }],
  b_room: [210, 190, g => { rr(g, -80, -104, 160, 104, 4, '#ffc2d8'); po(g, [-94, -100, -72, -138, 72, -138, 94, -100], '#ff7aa8'); rr(g, -26, -72, 52, 72, 3, '#a5672b'); el(g, 16, -36, 3, 3, '#ffcf2e'); for (const x of [-53, 53]) { g.save(); g.translate(x, -50); g.scale(0.62, 0.62); ART_E.tshirt(g); g.restore(); } rr(g, -62, -174, 124, 44, 6, '#ff5a94'); gt(g, '換角色', 0, -151, 28, '#fff'); }],
  b_gym: [210, 190, g => { rr(g, -80, -104, 160, 104, 4, '#9fdc8a'); rr(g, -90, -118, 180, 18, 4, '#4c9a3f'); rr(g, -62, -76, 124, 76, 3, '#e2f7d8'); g.save(); g.translate(0, -34); g.scale(1.6, 1.6); ART_I.dumbbell(g); g.restore(); rr(g, -62, -168, 124, 44, 6, '#4c9a3f'); gt(g, '訓練館', 0, -145, 28, '#fff'); }],
  b_save: [120, 130, g => { rr(g, -40, -30, 80, 30, 3, '#a5672b'); rr(g, -32, -78, 64, 48, 4, '#4a4d5c'); rr(g, -26, -72, 52, 36, 2, '#6fe0ff'); g.save(); g.translate(0, -54); g.scale(0.55, 0.55); ART_I.disk(g); g.restore(); rr(g, -45, -121, 90, 37, 6, '#3a62c9'); gt(g, '存檔', 0, -102, 22, '#fff'); }],
  b_book: [120, 130, g => { rr(g, -34, -32, 68, 32, 3, '#8a5a2c'); g.save(); g.translate(0, -52); g.scale(1.05, 1.05); ART_I.book(g); g.restore(); rr(g, -45, -121, 90, 37, 6, '#2f7fd0'); gt(g, '圖鑑', 0, -102, 22, '#fff'); }],
  stall: [150, 140, g => { NPCd(g, 'chef', 0, -26, 0.95); rr(g, -56, -38, 112, 38, 4, '#c08a50'); for (const [i, x] of [-34, 0, 34].entries()) { g.save(); g.translate(x, -42); g.scale(0.44, 0.44); [ART_I.food, ART_I.gift, ART_I.poison][i](g); g.restore(); } bar(g, [-58, 0, -58, -96], '#8a5a2c', 5); bar(g, [58, 0, 58, -96], '#8a5a2c', 5); g.lineWidth = 3; for (let i = 0; i < 6; i++) rr(g, -66 + i * 22, -116, 22, 26, 7, i % 2 ? '#fff' : '#38b06a'); }],
};
const prop = id => { const a = ART_P[id]; return spr('p_' + id, a[0], a[1] + 8, a[2], 0.5, (a[1] + 2) / (a[1] + 8)); };

// ---------- 子彈圖案(置中、朝右) ----------
const ART_B = {
  arrow: [44, 16, g => { bar(g, [-16, 0, 10, 0], '#e8c690', 3); g.lineWidth = 2.5; po(g, [8, -6, 20, 0, 8, 6], '#dfe7f5'); po(g, [-19, -6, -11, -1, -11, 1, -19, 6, -15, 0], '#e8323e'); }],
  bolt: [38, 14, g => { bar(g, [-13, 0, 8, 0], '#8d95a8', 4); g.lineWidth = 2.5; po(g, [6, -5, 17, 0, 6, 5], '#fff'); }],
  bullet: [22, 14, g => { rr(g, -8, -4, 16, 8, 4, '#ffd02e'); }], pebble: [18, 18, g => el(g, 0, 0, 7, 6, '#9aa5bb')],
  water: [22, 18, g => { el(g, 0, 0, 8, 6, '#4ac0ff'); el(g, 2, -2, 3, 2, '#fff', 0); }], bub: [36, 36, g => { el(g, 0, 0, 15, 15, 'rgba(150,230,255,.55)'); el(g, -5, -5, 4, 3, '#fff', 0); }],
  rocketb: [40, 22, g => { po(g, [-10, -5, -18, -10, -14, 0, -18, 10, -10, 5], '#e8323e'); rr(g, -12, -6, 20, 12, 3, '#dfe7f5'); po(g, [8, -6, 18, 0, 8, 6], '#e8323e'); }], fireball: [40, 30, g => { g.save(); g.rotate(-Math.PI / 2); flame(g, 0, 8, 1); g.restore(); el(g, 6, 0, 6, 6, '#fff3b0', 0); }],
  iceshard: [38, 18, g => { po(g, [-14, 0, -2, -7, 17, 0, -2, 7], '#9ce8ff'); ln(g, [-6, -1, 8, -1], '#fff', 2); }], starb: [30, 30, g => star(g, 0, 0, 13, '#ffe14d')], ghostb: [36, 36, g => { g.translate(0, 14); g.scale(0.7, 0.7); ENART.ghost(g, 0, ['#c8fff0', '#8ff0d8']); }],
  note: [34, 34, g => { el(g, -5, 8, 6, 5, '#ff4d88'); ln(g, [0, 8, 0, -12, 10, -8], OUT, 5); }], poisonb: [30, 30, g => { el(g, 0, 2, 10, 10, '#7be03a'); rr(g, -3, -12, 6, 7, 1, '#c5ccda'); }], hole: [46, 46, g => { el(g, 0, 0, 20, 20, '#6a35c9'); el(g, 0, 0, 13, 13, '#0a0412', 0); }], rockb: [44, 44, g => { flame(g, 0, 16, 1.4); el(g, 0, 2, 13, 13, '#8a4a35'); }],
  bone: [36, 18, g => { for (const x of [-11, 11]) { el(g, x, -3.5, 4, 4, '#f4f1e4'); el(g, x, 3.5, 4, 4, '#f4f1e4'); } rr(g, -11, -3, 22, 6, 1, '#f4f1e4'); }], webb: [28, 28, g => { el(g, 0, 0, 11, 11, '#f0eeff'); ln(g, [-9, 0, 9, 0], '#a8a0b8', 2); ln(g, [0, -9, 0, 9], '#a8a0b8', 2); }], evil: [28, 28, g => { el(g, 0, 0, 11, 11, '#ff3d6e'); el(g, -2, -2, 5, 5, '#ffd0dc', 0); }], pumpb: [60, 52, g => { g.translate(0, 18); ART_P.pumpkin[2](g); }], evilice: [30, 30, g => { star(g, 0, 0, 13, '#6fd6ff', 6, 0.55); el(g, 0, 0, 4, 4, '#fff', 0); }], cball: [34, 34, g => { el(g, 0, 0, 14, 14, '#3a3550'); el(g, -4, -5, 4, 3, '#8b84b5', 0); }], iceball: [80, 80, g => { el(g, 0, 0, 36, 36, '#dff4ff'); el(g, 8, 10, 22, 18, '#b0daf0', 0); el(g, -12, -12, 9, 7, '#fff', 0); el(g, 0, 0, 36, 36, null); }],
};
const bspr = id => ART_B[id] ? spr('u_' + id, ART_B[id][0], ART_B[id][1], ART_B[id][2]) : spr('u_' + id, 60, 60, g => { g.translate(-ART_W[id][0] / 2, 0); ART_W[id][1](g); });
// 撿取物
const ART_K = {
  xp1: g => gem(g, '#4aa8ff', 0.55), xp2: g => gem(g, '#5ee06a', 0.7), xp3: g => gem(g, '#ff5a7a', 0.9), coin: g => coinA(g, 10),
  heal: g => { g.scale(0.7, 0.7); ART_I.food(g); }, magnet: g => { g.scale(0.7, 0.7); ART_E.magnet(g); }, bomb: g => { g.scale(0.7, 0.7); ART_I.bomb(g); }, stone: g => { g.scale(0.62, 0.62); ART_I.stone(g); },
  inv: g => { g.scale(0.75, 0.75); ART_I.star(g); }, gun: g => { g.scale(0.75, 0.75); ART_I.gun(g); }, freeze: g => { g.scale(0.7, 0.7); ART_I.clock(g); }, gift: g => { g.scale(0.7, 0.7); ART_I.gift(g); },
};
const kspr = id => spr('k_' + id, 50, 50, ART_K[id]);
