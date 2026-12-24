// ---------- 冰霜震波:一整片冰面鋪開來,邊緣是尖尖的冰刺,最後裂成一片一片碎掉 ----------
const ICR = ['#1f5fae', '#3f93d8', '#5fb2ea', '#7fcbf5', '#a6e2fc', '#cdf2ff', '#ecfbff', '#ffffff'].map(c => { const v = parseInt(c.slice(1), 16); return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; }), ICB = new Map(), ICN = 512;
const ICS = 13, ICW = ICS * 12, ICC = new Float32Array(ICW * ICW), ICF = new Float32Array(ICW * ICW); // 冰塊的紋路:每個像素屬於哪一塊、離裂縫多遠,開場算一小塊就好,之後重複鋪
for (let y = 0, i = 0; y < ICW; y++) for (let x = 0; x < ICW; x++, i++) { let a = 1e9, b = 1e9, id = 0; const gx = x / ICS | 0, gy = y / ICS | 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const cx = (gx + p + 12) % 12, cy = (gy + q + 12) % 12, dx = (gx + p + 0.1 + 0.8 * hash(cx, cy, 31)) * ICS - x, dy = (gy + q + 0.1 + 0.8 * hash(cx, cy, 32)) * ICS - y, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; id = cy * 12 + cx; } else if (d < b) b = d; } ICC[i] = hash(id, 33); ICF[i] = b - a; }
function iceBuf(R) { // 每個像素的角度、距離先算好
  let B = ICB.get(R); if (B) { ICB.delete(R); ICB.set(R, B); return B; } const w = R * 2 + 1, H = Math.ceil(R * 0.8), h = H * 2 + 5, n = w * h, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
  B = { R, w, h, H, c, g, im, u: new Uint32Array(im.data.buffer), A: new Uint16Array(n), D: new Float32Array(n), C: new Float32Array(n), F: new Float32Array(n), E: new Float32Array(ICN) };
  for (let y = 0, i = 0; y < h; y++) { const dy = (y - H) / 0.8, Y = (Math.floor(dy) + ICW * 4) % ICW * ICW; for (let x = 0; x < w; x++, i++) { const dx = x - R, j = Y + (dx + ICW * 4) % ICW; B.A[i] = Math.round(Math.atan2(dy, dx) / TAU * ICN) & ICN - 1; B.D[i] = Math.sqrt(dx * dx + dy * dy); B.C[i] = ICC[j]; B.F[i] = ICF[j]; } }
  ICB.set(R, B); if (ICB.size > 4) { const k = ICB.keys().next().value; ICB.get(k).c.width = 0; ICB.delete(k); } return B;
}
function icePaint(B, z, r) { // r:冰面半徑(像素)
  const { w, h, H, R, u, A, D, C, F, E } = B, t = z.t, s = z.s, g = ease_(t / 0.2), sp = ease_((t - 0.07) / 0.2), k = clamp((t - z.T + 0.4) / 0.4, 0, 1), q = r * 0.84 * g; u.fill(0); if (q < 2) return;
  for (let a = 0; a < ICN; a++) { const b = a * TAU / ICN; E[a] = q * (1 + 0.035 * Math.sin(b * 5 + s) + 0.03 * Math.sin(b * 11 - s * 2)); }
  for (let i = 0, n = 30; i < n; i++) { const m = Math.round((i + hash(i, s, 3) * 0.8) / n * ICN), W = 5 + 6 * hash(i, s, 5), L = q * (i % 3 ? 0.07 + 0.13 * hash(i, s, 7) : 0.2 + 0.2 * hash(i, s, 7)) * sp; for (let d = -Math.ceil(W); d <= W; d++) { const a = m + d + ICN & ICN - 1, e = q + L * (1 - Math.abs(d) / W); if (e > E[a]) E[a] = e; } } // 往外的尖刺
  const sh = ((t - 0.25) / 0.55) * 3.4 - 1.7, cut = k * k * 20, ed = Math.max(1.2, R * 0.018), cr = 0.9 + 1.4 * k, on = i => D[i] <= E[A[i]] && !(k > 0 && F[i] < cut * (0.5 + C[i]));
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (!on(i)) { if (y > 2 && (on(i - w) || on(i - w * 2) || on(i - w * 3))) u[i] = ICR[on(i - w) ? 1 : 0]; continue; } // 冰的厚度
    const d = D[i], e = E[A[i]] - d; if (e < ed) { u[i] = ICR[7]; continue; } if (F[i] < cr) { u[i] = ICR[F[i] < cr * 0.6 ? 6 : 2]; continue; } // 白邊、裂縫
    const X1 = (x - R) / r, Y1 = (y - H) / r, l = X1 * 0.75 + Y1, f = d / q; let m = 2 + C[i] * 1.5 + (f > 0.86 ? 1.6 : f > 0.7 ? 0.7 : 0); // 每一塊冰亮度不同,越外面越白
    const G1 = l + 0.42, G2 = l + 0.2, G3 = l - 0.4; if (G1 > 0 && G1 < 0.13 || G2 > 0 && G2 < 0.045 || G3 > 0 && G3 < 0.07) m += 1.7; if (Math.abs(l - sh) < 0.16) m += 1.8; u[i] = ICR[m > 6 ? 6 : m | 0]; // 斜斜的反光 + 掃過去的亮光
  }
  B.g.putImageData(B.im, 0, 0);
}
function drawIce(z, r) {
  const R = Math.ceil(r * ART * 1.24), B = iceBuf(R), still = z.t > 0.95 && z.t < z.T - 0.42, step = still ? 1 : z.t / (Q === FXL[0] ? 0.045 : 0.03) | 0; if (B.z !== z || B.st !== step) { icePaint(B, z, r * ART); B.z = z; B.st = step; }
  wPix(); X.globalAlpha = 1; X.drawImage(B.c, Math.round(z.x * ART + WTX) - R, Math.round(z.y * ART + WTY) - B.H); wBase();
  for (let i = 0, n = Q === FXL[0] ? 5 : 12; i < n; i++) { const c = z.t * 1.6 + hash(i, z.s, 41), v = Math.floor(c), p = Math.sin((c % 1) * Math.PI), a = hash(i, v, 42) * TAU, d = r * 0.78 * Math.sqrt(hash(i, v, 43)) * Math.min(1, z.t * 5), x = z.x + Math.cos(a) * d, y = z.y + Math.sin(a) * d * 0.8; if (p < 0.35 || z.t > z.T - 0.2) continue; const l = (4 + 7 * hash(i, 44)) * p; prect(x - l, y - 1, l * 2, 3, '#fff'); prect(x - 1, y - l, 3, l * 2, '#fff'); } // 冰面上閃一下的十字星
}
function iceFx(x, y, r) {
  const T = 1.5, s = randi(1, 99); y += 4; zone({ x, y, r: 0, T, s, k: 'icef', big: r * 1.4, up() { }, dr(z) { drawIce(z, r); } });
  crysAt(x, y, r * 0.93, { ring: 1, out: 1, n: clamp(Math.round(r / 9), 12, 26), h: clamp(r * 0.42, 46, 84), T: T - 0.22 }); fxAdd({ k: 'spike', x, y, r: Math.min(r, 170) * 0.8, T: 0.2, s: randi(0, 9), P: slP('ice') });
  burst(x, y - 8, Q === FXL[0] ? 5 : 14, ['#fff', '#d8f6ff', '#9ce8ff'], r * 2.6, 6, 0.5, 0, 300);
  later(T - 0.36, () => { for (let i = Q === FXL[0] ? 6 : 18; i--;) { const a = rand(0, TAU), d = r * Math.sqrt(Math.random()) * 0.95; part(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, Math.cos(a) * rand(30, 160), Math.sin(a) * 60 - rand(120, 300), rand(0.35, 0.6), rand(5, 10), pick(['#fff', '#c8f2ff', '#6fc8ff', '#3f93d8']), 0, 900); } });
}
PFXN.frost = (x, y, sc) => iceFx(x, y, 150 * sc);
