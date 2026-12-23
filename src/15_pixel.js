// ---------- 像素引擎 ----------
// 世界先畫在低解析度畫布(1 邏輯單位 = ART 個像素點),再用整數倍放大;向量圖案會自動轉成乾淨的像素圖。
const WC = document.createElement('canvas'), WX = WC.getContext('2d');
let WM = false, WTX = 0, WTY = 0; // WM:正在畫世界
const TXQ = []; // 世界裡的文字放大後才畫,保持清晰
const scr = document.createElement('canvas'), SG = scr.getContext('2d', { willReadFrequently: true });
const NOPIX = { c: null, ox: 0, oy: 0 }, ROT = 24; let pixN = 0, pixGen = 0;
function pix(s, kx, ky, rot = 0) { // kx, ky:每個邏輯單位要變成幾個像素點
  const ix = Math.round(kx * 40), iy = Math.round(ky * 40); if (!ix || !iy) return NOPIX;
  const r = rot ? ((Math.round(rot / TAU * ROT) % ROT) + ROT) % ROT : 0, key = ((ix + 2048) * 4096 + iy + 2048) * 32 + r;
  if (!s.px || s.pg !== pixGen) { s.px = new Map(); s.pg = pixGen; } let p = s.px.get(key); if (p) return p;
  if (++pixN > 5000) { pixN = 0; pixGen++; s.px = new Map(); s.pg = pixGen; }
  if (s.base) { // 染色版
    const b = pix(s.base, kx, ky, rot); if (!b.c) return NOPIX; const c = document.createElement('canvas'); c.width = b.c.width; c.height = b.c.height; const g = c.getContext('2d');
    g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = s.ta; g.fillStyle = s.tint; g.fillRect(0, 0, c.width, c.height); p = { c, ox: b.ox, oy: b.oy };
  } else p = pixelize(s, ix / 40, iy / 40, r * TAU / ROT);
  s.px.set(key, p); return p;
}
function pixelize(s, kx, ky, a) {
  const ca = Math.cos(a), sa = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [u, v] of [[-s.ox, -s.oy], [s.w - s.ox, -s.oy], [-s.ox, s.h - s.oy], [s.w - s.ox, s.h - s.oy]]) { const x = u * kx * ca - v * ky * sa, y = u * kx * sa + v * ky * ca; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const W = Math.ceil(x1) + 1 - x0, H = Math.ceil(y1) + 1 - y0, F = W * H > 24000 ? 3 : 4, w = W * F, h = H * F;
  if (scr.width < w || scr.height < h) { scr.width = Math.max(scr.width, w); scr.height = Math.max(scr.height, h); }
  const g = SG; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(kx * ca * F, kx * sa * F, -ky * sa * F, ky * ca * F, -x0 * F, -y0 * F); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = OUT; g.globalAlpha = 1; SIGN = s.key && s.key.startsWith('p_b_') ? s.labs = [] : null; s.fn(g); SIGN = null; g.restore();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.putImageData(crunch(g.getImageData(0, 0, w, h).data, W, H, F), 0, 0); return { c, ox: -x0, oy: -y0 };
}
const OUTC = (255 << 24 | 0x24 << 16 | 0x14 << 8 | 0x1c) >>> 0, SR = new Uint8Array(16), SGN = new Uint8Array(16), SB = new Uint8Array(16), SK = new Uint16Array(16);
function crunch(D, W, H, F) { // F×F 個取樣點變成 1 個像素:挑最多的顏色,不混色,邊緣才會乾淨
  const img = new ImageData(W, H), O = new Uint32Array(img.data.buffer), w = W * F, N = F * F, lum = new Uint8Array(W * H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    let sa = 0, ma = 0, n = 0, m = 0, dr = 0, dg = 0, db = 0, dn = 0, tr = 0, tg = 0, tb = 0;
    for (let v = 0; v < F; v++) { let j = ((y * F + v) * w + x * F) * 4; for (let u = 0; u < F; u++, j += 4) { const al = D[j + 3]; if (!al) continue; const r = D[j], g = D[j + 1], b = D[j + 2]; sa += al; if (al > ma) ma = al; tr += r * al; tg += g * al; tb += b * al; if (al < 128) continue; n++; if (r * 3 + g * 5 + b * 2 < 460) { dr += r; dg += g; db += b; dn++; } else { SR[m] = r; SGN[m] = g; SB[m] = b; SK[m++] = (r >> 5) << 6 | (g >> 5) << 3 | b >> 5; } } }
    if (!sa) continue;
    if (ma < 225) { const a = Math.round(sa / N / 255 * 6) / 6; if (a > 0) { O[i] = (Math.round(a * 255) << 24 | Math.round(tb / sa) << 16 | Math.round(tg / sa) << 8 | Math.round(tr / sa)) >>> 0; lum[i] = 0; } continue; }
    if (n < N * 0.45) continue;
    if (dn >= n * 0.45 || !m) { O[i] = (255 << 24 | db / dn << 16 | dg / dn << 8 | dr / dn) >>> 0; lum[i] = 1; continue; }
    let bk = 0, bn = 0; for (let k = 0; k < m; k++) { let t = 0; for (let l = 0; l < m; l++) if (SK[l] === SK[k]) t++; if (t > bn) { bn = t; bk = SK[k]; } }
    let r = 0, g = 0, b = 0; for (let k = 0; k < m; k++) if (SK[k] === bk) { r += SR[k]; g += SGN[k]; b += SB[k]; } O[i] = (255 << 24 | b / bn << 16 | g / bn << 8 | r / bn) >>> 0; lum[i] = 2;
  }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (!O[i] && (x && lum[i - 1] === 2 || x < W - 1 && lum[i + 1] === 2 || y && lum[i - W] === 2 || y < H - 1 && lum[i + W] === 2)) O[i] = OUTC; // 補上外框
  return img;
}
const wBase = () => X.setTransform(ART, 0, 0, ART, WTX, WTY), wPix = () => X.setTransform(1, 0, 0, 1, 0, 0);
function dsWorld(s, x, y, sx, sy, rot) { const p = pix(s, sx * ART, sy * ART, rot); if (!p.c) return; wPix(); X.drawImage(p.c, Math.round(x * ART + WTX) - p.ox, Math.round(y * ART + WTY) - p.oy); wBase(); }
function dsUI(s, x, y, sx, sy, rot) { const m = X.getTransform(), u = m.a, st = s.w * Math.abs(sx) * u > 130 && PN > 1 ? PN : PN > 2 && s.w * Math.abs(sx) * u > 30 ? 2 : 1, p = pix(s, sx * u / st, sy * u / st, rot); if (!p.c) return; X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(p.c, Math.round(x * u + m.e) - p.ox * st, Math.round(y * u + m.f) - p.oy * st, p.c.width * st, p.c.height * st); X.setTransform(m); }
// 像素橢圓:f 填色、s 外框色、lw 外框粗(像素點)
function pel(x, y, rx, ry, f, s, lw = 1) {
  const cx = Math.round(x * ART + WTX), cy = Math.round(y * ART + WTY), a = Math.max(0.6, rx * ART), b = Math.max(0.6, ry * ART), n = Math.floor(b), a2 = a - lw, b2 = b - lw; wPix();
  for (let pass = f ? 0 : 1; pass < (s ? 2 : 1); pass++) { X.fillStyle = pass ? s : f; for (let d = -n; d <= n; d++) { const o = Math.round(a * Math.sqrt(Math.max(0, 1 - d * d / b / b))), q = b2 > 0 && a2 > 0 ? 1 - d * d / b2 / b2 : -1, i = !s || q <= 0 ? -1 : Math.round(a2 * Math.sqrt(q)); if (!pass) { const k = s ? i : o; if (k >= 0) X.fillRect(cx - k, cy + d, k * 2 + 1, 1); } else if (i < 0) X.fillRect(cx - o, cy + d, o * 2 + 1, 1); else { const t = Math.max(1, o - i); X.fillRect(cx - o, cy + d, t, 1); X.fillRect(cx + o - t + 1, cy + d, t, 1); } } } wBase();
}
function pline(pts, c, w) { wPix(); X.fillStyle = c; const h = w >> 1; for (let i = 2; i < pts.length; i += 2) { const x0 = pts[i - 2] * ART + WTX, y0 = pts[i - 1] * ART + WTY, x1 = pts[i] * ART + WTX, y1 = pts[i + 1] * ART + WTY, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let k = 0; k < n; k++) X.fillRect(Math.round(lerp(x0, x1, k / n)) - h, Math.round(lerp(y0, y1, k / n)) - h, w, w); } wBase(); }
function prect(x, y, w, h, f, s) { wPix(); const a = Math.round(x * ART + WTX), b = Math.round(y * ART + WTY), c = Math.max(1, Math.round(w * ART)), d = Math.max(1, Math.round(h * ART)); if (s) { X.fillStyle = s; X.fillRect(a - 1, b - 1, c + 2, d + 2); } X.fillStyle = f; X.fillRect(a, b, c, d); wBase(); }
// 介面的方框:像素圓角。r 等於寬度一半時就是圓形
const ARCS = {}; // 圓角每一列往內縮幾格
const arcIn = R => ARCS[R] || (ARCS[R] = Array.from({ length: R }, (_, i) => R - Math.round(Math.sqrt(R * R - (R - i - 0.5) ** 2))));
function pathrr(x, y, w, h, r) {
  const u = PN / TK, R = r < 4 ? 0 : Math.min(Math.round(r / u), Math.floor(Math.min(w, h) / u / 2)), A = arcIn(R), P = []; X.beginPath(); if (R < 1) { X.rect(x, y, w, h); return; }
  for (let i = 0; i < R; i++) P.push([A[i] * u, i * u], [A[i] * u, (i + 1) * u]); // 左上角,由上往下
  for (const [a, c] of P) X.lineTo(x + a, y + c); for (let i = P.length; i--;) X.lineTo(x + P[i][0], y + h - P[i][1]);
  for (const [a, c] of P) X.lineTo(x + w - a, y + h - c); for (let i = P.length; i--;) X.lineTo(x + w - P[i][0], y + P[i][1]); X.closePath();
}
function steprr(x, y, w, h, r, f, st) { pathrr(x, y, w, h, r); if (f) { X.fillStyle = f; X.fill(); } if (st) { X.lineJoin = 'miter'; X.stroke(); X.lineJoin = 'round'; } }
// 傷害數字用的像素字
const DIG = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '01110100001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010000101110', '+': '00000001000010011111001000010000000', '-': '00000000000000011111000000000000000', '.': '00000000000000000000000000110001100' };
const digC = new Map();
function digits(str, c, big) { // 每個字 5×7 點,加一圈黑邊
  const key = str + c; let s = digC.get(key); if (s) return s; const cv2 = document.createElement('canvas'); cv2.width = str.length * 6 + 1; cv2.height = 9; const g = cv2.getContext('2d');
  for (const o of [1, 0]) { g.fillStyle = o ? OUT : c; for (let i = 0; i < str.length; i++) { const d = DIG[str[i]]; for (let k = 0; k < 35; k++) if (d[k] === '1') { const x = i * 6 + k % 5 + 1, y = (k / 5 | 0) + 1; if (o) g.fillRect(x - 1, y - 1, 3, 3); else g.fillRect(x, y, 1, 1); } } }
  if (digC.size > 500) digC.clear(); digC.set(key, cv2); return cv2;
}
function drawNum(n) { if (/^[\d+\-.]+$/.test(n.s)) { const c = digits(n.s, n.c), k = n.big && n.t > 0.58 ? 2 : 1; wPix(); X.drawImage(c, Math.round(n.x * ART + WTX - c.width * k / 2), Math.round(n.y * ART + WTY - 4.5 * k), c.width * k, 9 * k); wBase(); return true; } return false; }

// ---------- pixelfx 特效:開場時分批算好,之後只要貼圖 ----------
const FXC = {}; let fxJobs = Object.keys(PFX.LIST), fxJ = null;
function bakeFx(ms) {
  const end = performance.now() + ms;
  while (fxJobs.length && performance.now() < end) {
    if (!fxJ) { const k = fxJobs[0], [m, o, t0, t1, fps, loop, keep] = PFX.LIST[k], [w, h] = m.meta.size, [ox, oy] = m.meta.origin; fxJ = { k, w, h, ox, oy, fps, loop, keep: keep || 0, wait: t0, n: Math.round((t1 - t0) * fps), f: PFX.createFrame(w, h), u: new ImageData(w, h), fx: PFX.createFx(m, Object.assign({ x: ox, y: oy }, o)), fr: [] }; }
    const J = fxJ; if (J.wait > 0) { const d = Math.min(0.1, J.wait); J.fx.update(d); J.wait -= d; if (J.wait < 1e-6) J.wait = 0; continue; }
    J.fx.update(1 / J.fps); PFX.clearFrame(J.f); J.fx.draw(J.f); PFX.composite(J.f, J.u.data, null); J.fr.push(cropFx(J));
    if (J.fr.length >= J.n) { FXC[J.k] = { fr: J.fr, fps: J.fps, loop: J.loop, T: J.n / J.fps }; fxJobs.shift(); fxJ = null; }
  }
}
function cropFx(J) {
  const { w, h, oy, keep } = J, d = J.u.data; let x0 = w, y0 = h, x1 = -1, y1 = -1; const top = keep ? Math.max(0, oy - keep) : 0;
  for (let y = 0, j = 3; y < h; y++) for (let x = 0; x < w; x++, j += 4) { if (y < top) d[j] = 0; else if (keep && y < top + 30) d[j] *= Math.ceil((y - top + 1) / 6) / 5; if (d[j] < 14) { d[j] = 0; continue; } if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext('2d').putImageData(J.u, -x0, -y0); return { c, x: x0 - J.ox, y: y0 - J.oy };
}
function fxDraw(key, x, y, t, sc = 1) { const F = FXC[key]; if (!F) return false; let i = Math.floor(t * F.fps); if (F.loop) i %= F.fr.length; const f = F.fr[i]; if (f) { wPix(); X.drawImage(f.c, Math.round(x * ART + WTX + f.x * sc), Math.round(y * ART + WTY + f.y * sc), Math.round(f.c.width * sc), Math.round(f.c.height * sc)); wBase(); } return true; }
function pfx(key, x, y, sc = 1, T = 0) { const F = FXC[key]; if (!F) return false; if (Q === FXL[0] && G.fx.length > 30) return true; fxAdd({ k: 'pfx', key, x, y, sc, T: Math.min(T || F.T, Q === FXL[0] ? F.T * 0.6 : F.T) }); return true; }
