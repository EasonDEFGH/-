// ---------- 像素引擎 ----------
// 世界先畫在低解析度畫布(1 邏輯單位 = ART 個像素點),再用整數倍放大;向量圖案會自動轉成乾淨的像素圖。
const WC = document.createElement('canvas'), WX = WC.getContext('2d', { alpha: false });
let WM = false, WTX = 0, WTY = 0; // WM:正在畫世界
const TXQ = []; // 世界裡的文字放大後才畫,保持清晰
const scr = document.createElement('canvas'), SG = scr.getContext('2d', { willReadFrequently: true });
const NOPIX = { c: null, ox: 0, oy: 0 }, ROT = 24; let pixGen = 0;
// 圖集:很多小圖拼在同幾張大畫布上。畫布少,手機才不會爆記憶體,顯示卡也不用一直換圖
function atlas(size, max, full) {
  const A = { pages: [], put(w, h, draw) { // draw(g, x, y):把圖畫進分到的位置
    if (w + 2 > size || h + 2 > size) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), 0, 0); return { c, x: 0, y: 0, w, h }; }
    let P = null, S = null; for (const q of A.pages) { for (const s of q.sh) if (s.h >= h + 1 && s.h <= h * 1.35 + 6 && s.x + w + 1 <= size) { P = q; S = s; break; } if (!S && q.top + h + 1 <= size) { P = q; S = { y: q.top, h: Math.min(size - q.top, Math.ceil((h + 1) / 4) * 4), x: 0 }; q.top += S.h; q.sh.push(S); } if (S) break; }
    if (!S) { if (max && A.pages.length >= max) { for (const q of A.pages) { q.g.clearRect(0, 0, size, size); q.sh = []; q.top = 0; } full(); } else { const c = document.createElement('canvas'); c.width = c.height = size; c.addEventListener('contextrestored', gpuBack); A.pages.push({ c, g: c.getContext('2d'), sh: [], top: 0 }); } return A.put(w, h, draw); }
    const x = S.x, y = S.y; S.x += w + 1; draw(P.g, x, y); return { c: P.c, x, y, w, h };
  } }; return A;
}
const SPA = atlas(512, 28, () => { pixGen++; digC.clear(); }), FXA = atlas(1024, 0), tmpC = document.createElement('canvas'), tmpG = tmpC.getContext('2d');
function pix(s, kx, ky, rot = 0) { // kx, ky:每個邏輯單位要變成幾個像素點
  const ix = Math.round(kx * 40), iy = Math.round(ky * 40); if (!ix || !iy) return NOPIX;
  const r = rot ? ((Math.round(rot / TAU * ROT) % ROT) + ROT) % ROT : 0, key = ((ix + 2048) * 4096 + iy + 2048) * 32 + r;
  if (!s.px || s.pg !== pixGen) { s.px = new Map(); s.pg = pixGen; } let p = s.px.get(key); if (p) return p;
  if (s.base) { // 染色版
    const b = pix(s.base, kx, ky, rot); if (!b.c) return NOPIX; const { w, h } = b, g = tmpG; if (tmpC.width < w || tmpC.height < h) { tmpC.width = Math.max(tmpC.width, w); tmpC.height = Math.max(tmpC.height, h); }
    g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(b.c, b.x, b.y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = s.ta; if (s.tint === 'stone') stoneTint(g, w, h); else if (s.tint === 'steel') steelTint(g, w, h); else { g.fillStyle = s.tint; g.fillRect(0, 0, w, h); } p = SPA.put(w, h, (q, x, y) => q.drawImage(tmpC, 0, 0, w, h, x, y, w, h)); p.ox = b.ox; p.oy = b.oy;
  } else p = pixelize(s, ix / 40, iy / 40, r * TAU / ROT);
  if (s.pg !== pixGen) { s.px = new Map(); s.pg = pixGen; } s.px.set(key, p); return p;
}
const STONEC = [[58, 54, 68], [112, 108, 110], [156, 152, 144], [196, 192, 180], [232, 228, 216]];
function stoneTint(g, w, h) { // 變成石像:顏色換成石頭的灰階,再加上裂縫
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let j = 0; j < d.length; j += 4) if (d[j + 3] > 20) { const L = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11, c = STONEC[L < 48 ? 0 : L < 92 ? 1 : L < 140 ? 2 : L < 200 ? 3 : 4]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; }
  for (const [x0, y0, y1, m] of [[0.36, 0.2, 0.6, 5], [0.66, 0.42, 0.86, 4]]) for (let y = Math.floor(h * y0); y < h * y1; y++) { const x = Math.round(w * x0 + Math.abs((y * 1.35) % (m * 2) - m) - m / 2), j = (y * w + x) * 4; if (d[j + 3]) { d[j] = 74; d[j + 1] = 70; d[j + 2] = 82; } } g.putImageData(im, 0, 0);
}
const STEELC = [[40, 52, 92], [84, 112, 160], [138, 172, 212], [196, 222, 244], [255, 255, 255]];
function steelTint(g, w, h) { // 變成鋼鐵:亮亮的藍灰色,加一道斜斜的反光
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = (y * w + x) * 4; if (d[j + 3] < 21) continue; const L = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11; let q = L < 44 ? 0 : L < 96 ? 1 : L < 156 ? 2 : 3; const s = (x + y) % 23; if (q && s < 3) q = 4; else if (q && s > 19) q = Math.min(3, q + 1); const c = STEELC[q]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255; } g.putImageData(im, 0, 0);
}
function pixelize(s, kx, ky, a) {
  const ca = Math.cos(a), sa = Math.sin(a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [u, v] of [[-s.ox, -s.oy], [s.w - s.ox, -s.oy], [-s.ox, s.h - s.oy], [s.w - s.ox, s.h - s.oy]]) { const x = u * kx * ca - v * ky * sa, y = u * kx * sa + v * ky * ca; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const W = Math.ceil(x1) + 1 - x0, H = Math.ceil(y1) + 1 - y0, F = W * H > 24000 ? 3 : 4, w = W * F, h = H * F;
  if (scr.width < w || scr.height < h) { scr.width = Math.max(scr.width, w); scr.height = Math.max(scr.height, h); }
  const g = SG; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(kx * ca * F, kx * sa * F, -ky * sa * F, ky * ca * F, -x0 * F, -y0 * F); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = OUT; g.globalAlpha = 1; SIGN = s.key && s.key.startsWith('p_b_') ? s.labs = [] : null; s.fn(g); SIGN = null; g.restore();
  const im = crunch(g.getImageData(0, 0, w, h).data, W, H, F, s.flat, s.flat), p = SPA.put(W, H, (q, x, y) => q.putImageData(im, x, y)); p.ox = -x0; p.oy = -y0; return p;
}
const OUTC = (255 << 24 | 0x24 << 16 | 0x14 << 8 | 0x1c) >>> 0, SR = new Uint8Array(16), SGN = new Uint8Array(16), SB = new Uint8Array(16), SK = new Uint16Array(16);
function crunch(D, W, H, F, flat, raw) { // flat:不打光;raw:也不補外框(整片的地板用)
  // F×F 個取樣點變成 1 個像素:挑最多的顏色,不混色,邊緣才會乾淨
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
  if (!raw) for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (!O[i] && (x && lum[i - 1] === 2 || x < W - 1 && lum[i + 1] === 2 || y && lum[i - W] === 2 || y < H - 1 && lum[i + W] === 2)) O[i] = OUTC; // 補上外框
  if (!flat) shade(O, W, H, lum); return img;
}
// 打光:每一塊顏色都當成立體的,左上受光、右下是偏紫的陰影,外框換成同色系的深色。這樣角色和特效才像同一套
const RAMP = [[0.62, 0.55, 0.74], [0.82, 0.78, 0.9], 0, 0.3, 0.6]; // 陰影用乘的保留原本的顏色(白色會變淡紫,不會變灰);亮處往暖白靠
const litOf = (c, k) => { const m = RAMP[k], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255; return (k < 2 ? 255 << 24 | b * m[2] << 16 | g * m[1] << 8 | r * m[0] : 255 << 24 | b + (228 - b) * m * (b < 228) << 16 | g + (250 - g) * m * (g < 250) << 8 | r + (255 - r) * m) >>> 0; };
let SID = new Int32Array(4096), SST = new Int32Array(4096), SRC = new Uint32Array(4096);
function shade(O, W, H, lum) {
  const N = W * H; if (SID.length < N) { SID = new Int32Array(N); SST = new Int32Array(N); SRC = new Uint32Array(N); } SID.fill(0, 0, N); SRC.set(O);
  let c = 0, id = 0, n = 0; const add = j => { if (lum[j] !== 2 || SID[j]) return; const b = SRC[j]; if (Math.abs((c & 255) - (b & 255)) + Math.abs((c >> 8 & 255) - (b >> 8 & 255)) + Math.abs((c >> 16 & 255) - (b >> 16 & 255)) < 36) { SID[j] = id; SST[n++] = j; } };
  let y0 = H, y1 = 0; for (let i = 0; i < N; i++) if (lum[i]) { const y = i / W | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const gh = Math.max(1, y1 - y0), edge = (j, d) => !(j + d >= 0 && j + d < N && lum[j + d]); // 外輪廓
  for (let s = 0; s < N; s++) { if (lum[s] !== 2 || SID[s]) continue; // 找出同色相連的一塊
    n = 0; let h = 0, ax = W, bx = 0, ay = H, by = 0; SST[n++] = s; SID[s] = ++id;
    while (h < n) { const i = SST[h++], x = i % W, y = i / W | 0; c = SRC[i]; if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (x) add(i - 1); if (x < W - 1) add(i + 1); if (y) add(i - W); if (y < H - 1) add(i + W); }
    if (n < 7) continue; const w = bx - ax + 1, hh = by - ay + 1, cx = (ax + bx) / 2, cy = (ay + by) / 2, big = Math.min(1, n / 40), thin = Math.min(w, hh) < 4;
    for (let k = 0; k < n; k++) { const i = SST[k], x = i % W, y = i / W | 0, up = y ? lum[i - W] : 0, lf = x ? lum[i - 1] : 0, dn = y < H - 1 ? lum[i + W] : 0, rt = x < W - 1 ? lum[i + 1] : 0;
      let v = -((x - cx) / w * 0.9 + (y - cy) / hh * 1.5) * (thin ? 0.5 : 0.55 + big * 0.45) - ((y - y0) / gh - 0.45) * 0.3; if (!thin) { if (up < 2) v += edge(i - W, -W) ? 0.45 : 0; if (lf < 2) v += edge(i - 1, -1) ? 0.22 : 0; if (dn < 2) v -= edge(i + W, W) ? 0.42 : 0; if (rt < 2) v -= edge(i + 1, 1) ? 0.26 : 0; }
      const t = v > 1 ? 4 : v > 0.52 ? 3 : v > -0.56 || n < 14 ? 2 : v > -1.12 || n < 60 ? 1 : 0; if (t !== 2) O[i] = litOf(SRC[i], t); } }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { if (lum[i] === 2 || SRC[i] >>> 24 !== 255) continue; const c = SRC[i]; if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 150) continue; // 只換接近黑色的線
    let r = 0, g = 0, b = 0, n = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const X1 = x + u, Y1 = y + v; if (X1 < 0 || Y1 < 0 || X1 >= W || Y1 >= H) continue; const j = Y1 * W + X1; if (lum[j] !== 2) continue; const q = SRC[j]; r += q & 255; g += q >> 8 & 255; b += q >> 16 & 255; n++; }
    if (!n) continue; const lit = y < H - 1 && lum[i + W] === 2 && !(y && lum[i - W] === 2), m = (lit ? 0.4 : 0.24) / n; O[i] = (255 << 24 | Math.min(255, b * m + 26) << 16 | Math.min(255, g * m + 6) << 8 | Math.min(255, r * m + 18)) >>> 0; }
}
const wBase = () => X.setTransform(ART, 0, 0, ART, WTX, WTY), wPix = () => X.setTransform(1, 0, 0, 1, 0, 0);
function dsWorld(s, x, y, sx, sy, rot) { const p = pix(s, sx * ART, sy * ART, rot); if (!p.c) return; wPix(); X.drawImage(p.c, p.x, p.y, p.w, p.h, Math.round(x * ART + WTX) - p.ox, Math.round(y * ART + WTY) - p.oy, p.w, p.h); wBase(); }
function dsUI(s, x, y, sx, sy, rot) { const m = X.getTransform(), u = m.a, q = s.w * Math.abs(sx) * u / PN, st = q > 32 ? PN : PN > 2 && q > 8 ? 2 : 1, p = pix(s, sx * u / st, sy * u / st, rot); if (!p.c) return; X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(p.c, p.x, p.y, p.w, p.h, Math.round(x * u + m.e) - p.ox * st, Math.round(y * u + m.f) - p.oy * st, p.w * st, p.h * st); X.setTransform(m); }
// 像素橢圓:f 填色、s 外框色、lw 外框粗(像素點)
function pel(x, y, rx, ry, f, s, lw = 1) {
  const cx = Math.round(x * ART + WTX), cy = Math.round(y * ART + WTY), a = Math.max(0.6, rx * ART), b = Math.max(0.6, ry * ART), n = Math.floor(b), a2 = a - lw, b2 = b - lw; wPix();
  for (let pass = f ? 0 : 1; pass < (s ? 2 : 1); pass++) { X.fillStyle = pass ? s : f; for (let d = -n; d <= n; d++) { const o = Math.round(a * Math.sqrt(Math.max(0, 1 - d * d / b / b))), q = b2 > 0 && a2 > 0 ? 1 - d * d / b2 / b2 : -1, i = !s || q <= 0 ? -1 : Math.round(a2 * Math.sqrt(q)); if (!pass) { const k = s ? i : o; if (k >= 0) X.fillRect(cx - k, cy + d, k * 2 + 1, 1); } else if (i < 0) X.fillRect(cx - o, cy + d, o * 2 + 1, 1); else { const t = Math.max(1, o - i); X.fillRect(cx - o, cy + d, t, 1); X.fillRect(cx + o - t + 1, cy + d, t, 1); } } } wBase();
}
const EQ = (a, b) => Math.abs(a - b) < 0.001;
function pline(pts, c, w) { // 正的直線、橫線一次畫完,斜的才一格一格畫
  wPix(); X.fillStyle = c; const h = w >> 1; for (let i = 2; i < pts.length; i += 2) { const x0 = pts[i - 2] * ART + WTX, y0 = pts[i - 1] * ART + WTY, x1 = pts[i] * ART + WTX, y1 = pts[i + 1] * ART + WTY, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); if (n > 2 && (EQ(x0, x1) || EQ(y0, y1))) { const q = (n - 1) / n, a = Math.round(x0), b = Math.round(y0), u = Math.round(lerp(x0, x1, q)), v = Math.round(lerp(y0, y1, q)); X.fillRect(Math.min(a, u) - h, Math.min(b, v) - h, Math.abs(u - a) + w, Math.abs(v - b) + w); continue; } for (let k = 0; k < n; k++) X.fillRect(Math.round(lerp(x0, x1, k / n)) - h, Math.round(lerp(y0, y1, k / n)) - h, w, w); } wBase(); }
function prect(x, y, w, h, f, s) { wPix(); const a = Math.round(x * ART + WTX), b = Math.round(y * ART + WTY), c = Math.max(1, Math.round(w * ART)), d = Math.max(1, Math.round(h * ART)); if (s) { X.fillStyle = s; X.fillRect(a - 1, b - 1, c + 2, d + 2); } X.fillStyle = f; X.fillRect(a, b, c, d); wBase(); }
const ARCS = {}; // 圓形每一列往內縮幾格
const arcIn = R => ARCS[R] || (ARCS[R] = Array.from({ length: R }, (_, i) => R - Math.round(Math.sqrt(R * R - pw(R - i - 0.5, 2)))));
// 傷害數字用的像素字
const DIG = { 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '01110100001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010000101110', '+': '00000001000010011111001000010000000', '-': '00000000000000011111000000000000000', '.': '00000000000000000000000000110001100' };
const digC = new Map();
function digits(str, c) { // 每個字 5×7 點,加一圈黑邊。一個字一張,不用每個新數字都改到大圖集
  const key = str + c; let s = digC.get(key); if (s) return s; s = SPA.put(str.length * 6 + 1, 9, (g, ax, ay) => {
  for (const o of [1, 0]) { g.fillStyle = o ? OUT : c; for (let i = 0; i < str.length; i++) { const d = DIG[str[i]]; for (let k = 0; k < 35; k++) if (d[k] === '1') { const x = ax + i * 6 + k % 5 + 1, y = ay + (k / 5 | 0) + 1; if (o) g.fillRect(x - 1, y - 1, 3, 3); else g.fillRect(x, y, 1, 1); } } }
  }); digC.set(key, s); return s;
}
function drawNum(n) { if (/^[\d+\-.]+$/.test(n.s)) { const L = n.s.length, k = n.big && n.t > 0.58 ? 2 : 1, x = Math.round(n.x * ART + WTX - (L * 6 + 1) * k / 2), y = Math.round(n.y * ART + WTY - 4.5 * k); wPix(); for (let i = 0; i < L; i++) { const c = digits(n.s[i], n.c); X.drawImage(c.c, c.x, c.y, 7, 9, x + i * 6 * k, y, 7 * k, 9 * k); } wBase(); return true; } return false; }

// ---------- pixelfx 特效:開場時分批算好,之後只要貼圖 ----------
const PFXM = new Map(); for (const L of [PFX.LIST, PFX.MORE]) for (const k in L) if (!PFXM.has(L[k][0])) PFXM.set(L[k][0], k);
const FXC = {}, FXOWN = {}; for (const k of ['hole', 'puddle', 'dark', 'potion', 'geyser', 'root', 'inkc', 'nova', 'frost']) delete PFX.LIST[k]; { const m = PFX.LIST.strike[0]; PFX.LIST.strike = [m, {}, 0.73, 1.23, 24]; PFX.LIST.strike2 = [m, { seed: 11 }, 0.73, 1.23, 24]; const L = PFX.LIST; L.slam = [L.slam[0], { reach: 50 }, 0, 0.65, 20]; L.slamL = [L.slamL[0], { reach: 92, seed: 9 }, 0, 0.75, 20]; L.poof = [L.poof[0], {}, 0, 0.5, 20]; L.crit = [L.crit[0], {}, 0, 0.5, 20]; } let fxJobs = Object.keys(PFX.LIST), fxJ = null; // FXOWN:專用特效各自的圖集,換角色時可以整個釋放
const FXHERO = { magician: ['confetti', 'hearts'], rocker: ['disco', 'notes'], engineer: ['cog'], samurai: ['xslash'], miner: ['gold'], pirate: ['lock'], painter: ['rainbow'], icecream: ['snowf'], tamer: ['leaf'], photo: ['sun', 'emoji'], reaper: ['reap', 'souls'] }, FXBOSS = { zking: ['hand'], pking: ['wail'], frost: ['icecry'], kraken: ['tent', 'whirl', 'inkc'], cake: ['confetti'], mecha: ['lock', 'emp'], pharaoh: ['gold'], flora: ['leaf'], roc: ['feather'], overlord: ['emp'], kyubi: ['spirit', 'bless'], trex: ['stunx'], golem: ['icrys'], bobak: ['confetti'], jack: ['poppr'], djking: ['disco'] }; let fxSt = -1;
// 清單上沒寫到、打到一半才用到的特效:這次先用畫的,同時在背景準備,下次就有圖。回營地清掉
const fxAsk = new Set(), fxWant = k => { if (PFX.MORE[k] && !fxAsk.has(k)) { fxAsk.add(k); if (!fxJobs.includes(k)) fxJobs.push(k); } };
function needFx(stage = fxSt) { fxSt = stage; if (stage === -1) fxAsk.clear(); // 準備這一場會用到的特效,用不到的釋放掉
  const want = new Set(fxAsk), S = NET ? NET.L.map(i => NET.sv[i]) : [SV], two = NET || SV.coop; for (const h of NET ? S.map(s => s.p[0]) : two ? SV.p : [SV.p[0]]) for (const k of FXHERO[h] || []) want.add(k); if (G.run && G.run.lord && G.run.lord.T) for (const h of G.run.lord.T.flat()) for (const k of FXHERO[h] || []) want.add(k); if (two) want.add('hearts'); if (NET) want.add('confetti'); /* 擂台第一名的彩帶 */ for (const L of NET ? S.map(s => s.tsl[0]) : SV.tsl.slice(0, two ? 2 : 1)) for (const s of L) for (const k of FXTREE[s] || []) want.add(k); for (const s in FXPAS) if (S.some(q => q.tree[s])) for (const k of FXPAS[s]) want.add(k); if (stage === 'all' || stage >= 0) { want.add('beam5').add('sbirth'); /* 寶物台 */ for (const r of G.map && G.map.rooms || []) for (const k of FXEV[r.ev] || []) want.add(k); } for (const p of G.players) { if (p.rl && p.rl.clock) want.add('tstop'); for (const s in p.sk) for (const k of (FXSKILL[s] || []).concat(fzHint(p, s) ? FXSKILL[FMATE[s][1]] || [] : [])) want.add(k); /* 快要能合體的先準備 */ for (const k of FXWPN[p.wid2] || []) want.add(k); for (const k of p.s && p.s.sp || []) for (const f of FXSPC[k] || []) want.add(f); }
  for (const b in FXBOSS) if (stage === 'all' || stage >= 0 && STAGES[stage].boss === b) for (const k of FXBOSS[b]) want.add(k);
  for (const k in FXOWN) if (!want.has(k)) { for (const q of FXOWN[k].pages) q.c.width = q.c.height = 0; delete FXOWN[k]; delete FXC[k]; if (fxJ && fxJ.k === k) fxJ = null; }
  fxJobs = fxJobs.filter(k => PFX.LIST[k] || want.has(k)); for (const k of want) if (!FXC[k] && !fxJobs.includes(k)) fxJobs.push(k); if (G.fx.length) G.fx = G.fx.filter(f => f.k !== 'pfx' || FXC[f.key]);
}
function fxNew(k, m, o, t0, t1, fps, loop, keep) { const [w, h] = m.meta.size, [ox, oy] = m.meta.origin; return { k, w, h, ox, oy, fps, loop, keep: keep || 0, wait: t0, n: Math.round((t1 - t0) * fps), f: PFX.createFrame(w, h), u: new ImageData(w, h), fx: PFX.createFx(m, Object.assign({ x: ox, y: oy }, o)), fr: [] }; }
function fxPaint(J) { J.fx.update(1 / J.fps); PFX.clearFrame(J.f); J.fx.draw(J.f); PFX.composite(J.f, J.u.data, null); if (TINTK[J.k]) fireTint(J.u.data, BMP[TINTK[J.k]]); }
function fxSpin(J) { const d = Math.min(0.1, J.wait); J.fx.update(d); J.wait -= d; if (J.wait < 1e-6) J.wait = 0; }
const fxTwin = k => BOOMK[k] === 1 || k === 'slam'; // 這幾個另外多一組藍色的
function fxSet(J) { FXC[J.k] = { fr: J.fr, fps: J.fps, loop: J.loop, T: J.n / J.fps }; if (J.tb) { FXC[J.k + '_b'] = Object.assign({}, FXC[J.k], { fr: J.tb }); } fxJobs = fxJobs.filter(k => k !== J.k); }
function bakeFx(ms) { // 直接在這裡算(背景計算不能用的時候)
  const end = performance.now() + ms;
  while (fxJobs.length && performance.now() < end) {
    if (!fxJ || !fxJobs.includes(fxJ.k)) { const k = fxJobs[0]; fxJ = fxNew(k, ...(PFX.LIST[k] || PFX.MORE[k])); if (PFX.MORE[k]) fxJ.at = FXOWN[k] = atlas(512, 0); }
    const J = fxJ; if (J.wait > 0) { fxSpin(J); continue; }
    fxPaint(J); J.fr.push(cropFx(J)); if (fxTwin(J.k)) boomTint(J);
    if (J.fr.length >= J.n) { fxSet(J); fxJ = null; }
  }
}
// 背景計算:特效圖在另一條線上算,完全不佔遊戲的時間。算好一整組才拿來貼
let fxWk = null, fxOff = 0, fxIdle = 0, fxOdd = 0; const fxFly = new Set(), fxIn = [];
function fxWorkerMain() { // 這一段在背景跑
  onmessage = e => {
    const [k, src, spec] = e.data, J = fxNew(k, (PFX.LIST[src] || PFX.MORE[src])[0], ...spec), out = [], tr = []; while (J.wait > 0) fxSpin(J);
    for (let i = 0; i < J.n; i++) {
      fxPaint(J); const b = cleanFx(J); if (!b) { out.push(null); continue; } const [x0, y0, x1, y1] = b, W = x1 - x0 + 1, H = y1 - y0 + 1, D = J.u.data, a = new Uint8ClampedArray(W * H * 4); let z = null;
      for (let y = 0; y < H; y++) a.set(D.subarray(((y + y0) * J.w + x0) * 4, ((y + y0) * J.w + x1 + 1) * 4), y * W * 4); tr.push(a.buffer);
      if (fxTwin(k)) { z = a.slice(); for (let i = 0; i < z.length; i += 4) { const r = z[i]; z[i] = z[i + 2]; z[i + 2] = r; } tr.push(z.buffer); for (let i = 0; i < D.length; i += 4) if (D[i + 3]) { const r = D[i]; D[i] = D[i + 2]; D[i + 2] = r; } }
      out.push([W, H, x0 - J.ox, y0 - J.oy, a, z]);
    }
    postMessage([k, out, J.n, J.fps, J.loop], tr);
  };
}
function fxStart() {
  try {
    const T = [...document.scripts].map(s => s.textContent).find(t => t.includes('// ===== 05_' + 'pixelfx.js =====')); if (!T || typeof Worker === 'undefined') throw 0;
    const a = T.indexOf('// ===== 05_' + 'pixelfx.js ====='), b = T.indexOf('// ===== 06_', a), C = { INK, HAZE, GOLDK, PUFC, BOLTK, PISC, DUSTK, BOOMK, TINTK, BMP, CLEAN_OFF };
    const code = T.slice(a, b) + '\n' + Object.keys(C).map(k => 'const ' + k + '=' + JSON.stringify(C[k]) + ';').join('') + 'const RECOL={' + Object.keys(RECOL).map(k => k + ':' + RECOL[k]).join(',') + '};const fxTwin=' + fxTwin + ';' + [fxNew, fxPaint, fxSpin, cleanFx, fireTint, fxWorkerMain].join('\n') + ';fxWorkerMain();';
    const u = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); fxWk = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 9000);
    fxWk.onmessage = e => { fxIdle = 0; const [k, L, n, fps, loop] = e.data; fxFly.delete(k); if (fxJobs.includes(k)) fxIn.push({ k, L, n, fps, loop, fr: [], tb: fxTwin(k) ? [] : null, at: PFX.MORE[k] ? atlas(512, 0) : null }); }; fxWk.onerror = e => { e.preventDefault && e.preventDefault(); fxStop(); };
  } catch (e) { fxStop(); }
}
function fxStop() { fxOff = 1; if (fxWk) fxWk.terminate(); fxWk = null; fxFly.clear(); }
function fxTick(raw, play) { // 每一格叫一次
  if (!fxOff && !fxWk) fxStart(); if (fxOff) { if (!play) bakeFx(9); else if (raw < 0.021 || (fxOdd ^= 1)) bakeFx(raw < 0.021 ? 3 : 1); return; }
  if (fxFly.size && !fxIn.length && (fxIdle += Math.min(raw, 0.1)) > 12) { fxStop(); return; }
  for (const k of fxJobs) { if (fxFly.size > 1) break; if (fxFly.has(k) || fxIn.some(q => q.k === k)) continue; const S = PFX.LIST[k] || PFX.MORE[k]; try { fxWk.postMessage([k, PFXM.get(S[0]), S.slice(1)]); fxFly.add(k); } catch (e) { fxStop(); return; } }
  const end = performance.now() + (play ? 1.5 : 6), pu = (A, a, W, H, x, y) => { const p = A.put(W, H, (g, X, Y) => g.putImageData(new ImageData(a, W, H), X, Y)); return { c: p.c, sx: p.x, sy: p.y, w: W, h: H, x, y }; };
  while (fxIn.length && performance.now() < end) {
    const J = fxIn[0]; if (!fxJobs.includes(J.k)) { fxIn.shift(); continue; } const q = J.L[J.fr.length], A = J.at || FXA;
    if (q) { const [W, H, x, y, a, z] = q; J.fr.push(pu(A, a, W, H, x, y)); if (J.tb) J.tb.push(z && pu(FXA, z, W, H, x, y)); } else { J.fr.push(null); if (J.tb) J.tb.push(null); }
    if (J.fr.length >= J.n) { if (J.at) FXOWN[J.k] = J.at; fxSet(J); fxIn.shift(); }
  }
}
let CLEAN_OFF = 0; const HAZE = { cshield: 40, dshield: 60, tractor: 60, rise: 205, bloom: 215, mana: 210, fring: 215, claw: 205, rune: 210, sfall: 180, beam2: 190, beam3: 190, beam4: 190, beam5: 190, sun: 200, holyp: 120, magic: 170, stars: 190 }; // 半透明的霧、灰灰的煙都清掉,只留下銳利的像素
const INK = { potion: 1, geyser: 1, puddle: 1, leaf: 0, emp: 1 }; // 這幾個去掉太重的黑色地面線
const GOLDK = { slam: 1, slamL: 1, crit: 1 }; // 重擊、爆擊:只留金色的光,灰煙和黑石頭拿掉(石頭改用會飛的土塊)
const PUFC = [[255, 255, 255], [240, 247, 255], [216, 230, 255], [184, 205, 240]]; // 白煙:原本灰灰紫紫的雲換成乾淨的白
const BOLTK = { strike: 1, strike2: 1, strike_m: 1, strike2_m: 1, strike_y: 1, strike2_y: 1 }; // 落雷:留下閃電和貼著它的藍光,大片的霧、地上的黑線都拿掉(地面改用砸裂的坑)
const PISC = [[52, 46, 78], [98, 106, 150], [160, 172, 206], [236, 242, 252]]; // 蒸汽活塞的鐵:深灰換成亮一點的鋼藍色
const DUSTK = { piston: 1, frog: 1 }; // 蒸汽活塞、青蛙:本體留著,旁邊灰灰的煙和地上的黑線拿掉
const BOOMK = { boomS: 1, boomM: 1, boomL: 1 }, TINTK = {}; // 爆炸:火焰照原本的樣子,只把灰煙弄淡;另外換出藍色的版本
for (const t of ['vio', 'dark', 'soul', 'pink', 'green', 'purple', 'mint', 'ink', 'snow', 'tea', 'moon']) for (const s of ['boomS', 'boomM', 'boomL']) { const k = s + '_' + t; PFX.MORE[k] = PFX.LIST[s]; BOOMK[k] = 2; TINTK[k] = t; } // 其他顏色的爆炸:用到的角色、招式才算
function fireTint(d, P) { // 火的亮度換成另一組顏色(白 → 最深),形狀和層次都照原本的爆炸;灰煙不動
  const R = P.map(c => c.length < 7 ? [255, 255, 255] : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), K = R[4].map(v => v * 0.55 | 0), T = [...R, K], S = [1, 0.86, 0.66, 0.47, 0.32, 0.12];
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx < 215 && mx - mn < (mx > 62 ? 60 : 30)) continue; const h = r * 0.36 + g * 0.46 + b * 0.18; let q = 0; const v = h / 255; while (q < 4 && v < S[q + 1]) q++; const u = Math.max(0, Math.min(1, (S[q] - v) / (S[q] - S[q + 1]))), z = u < 0.5 ? q : q + 1, c = T[z]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
}
function boomTint(J) { // 紅藍對調就是藍色的火
  const d = J.u.data, f = J.fr[J.fr.length - 1]; if (!J.tb) J.tb = []; if (!f) { J.tb.push(null); return; } const x0 = f.x + J.ox, y0 = f.y + J.oy;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const r = d[i]; d[i] = d[i + 2]; d[i + 2] = r; } const p = FXA.put(f.w, f.h, (g, x, y) => g.putImageData(J.u, x - x0, y - y0, x0, y0, f.w, f.h)); J.tb.push(Object.assign({}, f, { c: p.c, sx: p.x, sy: p.y }));
}
function cleanFx(J) { // 清掉霧和灰煙、換顏色,回傳有圖的範圍
  const { w, h, oy, keep } = J, d = J.u.data; let x0 = w, y0 = h, x1 = -1, y1 = -1; const top = keep ? Math.max(0, oy - keep) : 0;
  for (let y = 0, j = 3; y < h; y++) for (let x = 0; x < w; x++, j += 4) { if (y < top) d[j] = 0; else if (keep && y < top + 30) d[j] *= Math.ceil((y - top + 1) / 6) / 5; if (d[j] < 14 || INK[J.k] && d[j - 3] + d[j - 2] + d[j - 1] < 110) { d[j] = 0; continue; } if (BOOMK[J.k]) { const mx = Math.max(d[j - 3], d[j - 2], d[j - 1]), mn = Math.min(d[j - 3], d[j - 2], d[j - 1]); if (mx < 215 && mx - mn < (mx > 62 ? 60 : 30)) { d[j] *= TINTK[J.k] === 'snow' ? 0 : 0.42; if (d[j] < 14) { d[j] = 0; continue; } for (let q = 1; q < 4; q++) d[j - q] += (238 - d[j - q]) * 0.55; } } else if (GOLDK[J.k]) { const mx = Math.max(d[j - 3], d[j - 2], d[j - 1]); if (d[j] < 116 || d[j - 3] < 150 || d[j - 1] > d[j - 3] + 6 || mx < 240 && mx - Math.min(d[j - 3], d[j - 2], d[j - 1]) < 70) { d[j] = 0; continue; } if (d[j] < 250) { d[j] = (d[j] - 104) * 1.7; if (d[j] < 14) { d[j] = 0; continue; } } } else if (J.k === 'poof') { if (d[j] < 170) { d[j] = 0; continue; } const mx = Math.max(d[j - 3], d[j - 2], d[j - 1]); if (mx - Math.min(d[j - 3], d[j - 2], d[j - 1]) < 60) { const c = PUFC[mx > 232 ? 0 : mx > 200 ? 1 : mx > 165 ? 2 : 3]; d[j - 3] = c[0]; d[j - 2] = c[1]; d[j - 1] = c[2]; } d[j] = 255; } else if (BOLTK[J.k]) { const r = d[j - 3], b = d[j - 1], mx = Math.max(r, d[j - 2], b); if (d[j] < 116 || mx < 120 || r > b + 30 && mx < 215 || mx - Math.min(r, d[j - 2], b) < 60 && mx < 200) { d[j] = 0; continue; } if (d[j] < 250) { d[j] = (d[j] - 104) * 1.7; if (d[j] < 14) { d[j] = 0; continue; } } } else if (DUSTK[J.k]) { const mx = Math.max(d[j - 3], d[j - 2], d[j - 1]), mn = Math.min(d[j - 3], d[j - 2], d[j - 1]); if (d[j] < 200 || (J.k === 'frog' ? mx - mn < 46 && mx > 66 && mx < 215 : Math.abs(x - J.ox) > 22 && y > oy - 46 && (mx < 190 || mx - mn < 60))) { d[j] = 0; continue; } d[j] = 255; if (J.k === 'piston' && mx - mn < 34) { const v = Math.min(1, (d[j - 2] * 1.25 + 26) / 255), c = v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.78 ? 2 : 3; d[j - 3] = PISC[c][0]; d[j - 2] = PISC[c][1]; d[j - 1] = PISC[c][2]; } } else if (!CLEAN_OFF) { const a = d[j], r = d[j - 3], g = d[j - 2], b = d[j - 1], mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (a < (HAZE[J.k] || 140) || (a < 246 ? mx < 175 : J.k === 'pillar' && mx < 130) && mx - mn < 74) { d[j] = 0; continue; } d[j] = Math.min(255, a * 1.4); if (J.k === 'worm' && mx < 130) { d[j - 3] = 34 + r * 0.9; d[j - 2] = 20 + g * 0.8; d[j - 1] = 92 + b * 0.9; } } if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const rc = RECOL[J.k]; if (rc) for (let y = y0; y <= y1; y++) for (let x = x0, i = (y * w + x0) * 4; x <= x1; x++, i += 4) if (d[i + 3]) rc(d, i); return [x0, y0, x1, y1];
}
function cropFx(J) { const b = cleanFx(J); if (!b) return null; const [x0, y0, x1, y1] = b, W = x1 - x0 + 1, H = y1 - y0 + 1, p = (J.at || FXA).put(W, H, (g, x, y) => g.putImageData(J.u, x - x0, y - y0, x0, y0, W, H)); return { c: p.c, sx: p.x, sy: p.y, w: W, h: H, x: x0 - J.ox, y: y0 - J.oy }; }
function fxDraw(key, x, y, t, sc = 1, fl = 0) { const F = FXC[key]; if (!F) return false; let i = Math.floor(t * F.fps); if (F.loop) i %= F.fr.length; const f = F.fr[i]; if (f && fl) { X.setTransform(-1, 0, 0, 1, Math.round(x * ART + WTX), 0); X.drawImage(f.c, f.sx, f.sy, f.w, f.h, Math.round(f.x * sc), Math.round(y * ART + WTY + f.y * sc), Math.round(f.w * sc), Math.round(f.h * sc)); wBase(); } else if (f) { wPix(); X.drawImage(f.c, f.sx, f.sy, f.w, f.h, Math.round(x * ART + WTX + f.x * sc), Math.round(y * ART + WTY + f.y * sc), Math.round(f.w * sc), Math.round(f.h * sc)); wBase(); } return true; }
function pfx(key, x, y, sc = 1, T = 0, fl = 0) { if (PFXN[key]) { PFXN[key](x, y, sc, fl); return true; } const F = FXC[key]; if (!F) { fxWant(key); return false; } if (Q === FXL[0] && !OWNA && !UC && G.fx.length > (key === 'boomS' ? 30 : 55)) return true; fxAdd({ k: 'pfx', key, x, y, sc, fl, T: Math.min(T || F.T, Q === FXL[0] ? F.T * 0.6 : F.T) }); return true; }
