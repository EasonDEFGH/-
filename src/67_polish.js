'use strict';
// ---------- 重畫:尾巴、火、水、漁網、閃光燈、煙火 ----------
// 丟出去的東西,尾巴用它自己的顏色(從圖上算出來),不再全部都是白的
const SPTC = {}; function sprTail(id) {
  if (SPTC[id] !== undefined) return SPTC[id]; let r = 0, g = 0, b = 0, n = 0; try {
    const A = ART_B[id], w = A ? Math.ceil(A[0]) : 60, h = A ? Math.ceil(A[1]) : 60, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.translate(w / 2, h / 2); if (A) A[2](x); else { x.translate(-ART_W[id][0] / 2, 0); ART_W[id][1](x); }
    const d = x.getImageData(0, 0, w, h).data; for (let i = 0; i < d.length; i += 16) { if (d[i + 3] < 200) continue; const M = Math.max(d[i], d[i + 1], d[i + 2]), m = Math.min(d[i], d[i + 1], d[i + 2]); if (M < 90) continue; const q = (M - m) / M + 0.04; r += d[i] * q; g += d[i + 1] * q; b += d[i + 2] * q; n += q; }
  } catch (e) { n = 0; }
  if (n < 1) return SPTC[id] = null; r /= n; g /= n; b /= n; const M = Math.max(r, g, b), m = Math.min(r, g, b); if ((M - m) / M < 0.2) return SPTC[id] = null; const k = 235 / M, H = v => Math.round(Math.min(255, v)).toString(16).padStart(2, '0'), c = '#' + H(r * k) + H(g * k) + H(b * k); return SPTC[id] = [mixH(c, 0.72), mixH(c, 0.18)];
}
function speedLines(b, L, C, k = 1) { // 大的東西:後面三條細細的速度線,不是一大片三角形
  const v = Math.hypot(b.vx, b.vy), nx = -b.vy / v, ny = b.vx / v, H = b.tp || b.H; for (const [o, l, w] of [[-0.62, 0.62, 0.13], [0.62, 0.74, 0.13], [0.04, 1, 0.19]]) { const x = nx * b.r * o, y = ny * b.r * o, P = new Array(H.length); for (let i = 0; i < H.length; i += 2) { P[i] = H[i] + x; P[i + 1] = H[i + 1] + y; } trailDraw(P, b.x + x, b.y + y, L * l * k, clamp(b.r * w, 3, 8) * k ** 0.6, C); }
}
// 火環:一整圈真的火往外推,推到哪裡就打到哪裡
FX3.fireo = (f, k) => {
  const t = f.T - f.t, q = f.r * Math.min(1, t / 0.42), e = t < 0.42 ? 1 : 1 - (t - 0.42) / (f.T - 0.42), n = clamp(Math.round(q / 5.5), 9, Q === FXL[0] ? 20 : 42), S = []; if (e < 0.05) return;
  for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) { const h = hash(i, f.s + l), fl = 0.72 + 0.28 * Math.sin(t * 26 + i * 2.4 + l), a = (i + h * 0.7 + l * 0.5) * TAU / n, d = q * (l ? 0.8 + 0.08 * h : 0.97 + 0.05 * h), r = (l ? 3.4 : 5.2) * (0.75 + 0.5 * h) * e * Math.min(1, t * 14), H = (l ? 9 : 19) * fl * (0.7 + 0.6 * hash(i, f.s, 7)) * e; S.push((f.x + Math.cos(a) * d) * ART + WTX, (f.y + Math.sin(a) * d * 0.88) * ART + WTY - r * 0.5, r, l ? 0.7 : 1, -Math.cos(a) * 4, -H); }
  if (q > 30 && t < 0.44) { const E = flE(flN(q), q * 1.02, 0.05, t * 4, f.s), w = 40 * (1 - t / 0.5); flBand(f.x, f.y, E, E.map(v => Math.max(0, v - w)), '#ee5420'); flBand(f.x, f.y, E.map(v => v - w * 0.2), E.map(v => Math.max(0, v - w * 0.75)), '#ffa834'); } tongues(S, FLU.fire);
};
// 從天上砸下來的東西:後面拖著會飄的火(冰的是冰光)
const skyC = {}; function skyTail(l) {
  const ice = /ic|gsword|lcross/.test(l.sp), w = (ice ? 9 : 19) * l.sc * ART, key = l.tc ? l.tc.join() : ice ? 'i' : 'f', C = skyC[key] || (skyC[key] = l.tc ? [l.tc[0], l.tc[0], l.tc[1], l.tc[2] || '#fff', '#fff'] : ice ? ['#3f93d8', '#6fc8ff', '#c8f2ff', '#fff', '#fff'] : FLU.fire), dx = l.x0 - l.x1, dy = l.y0 - l.y1, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, S = [], n = Q === FXL[0] ? 7 : 12, L = (ice ? 210 : 185) * Math.min(1.4, l.sc) * ART, X0 = l.x * ART + WTX, Y0 = (l.y - l.z - 20 * l.sc) * ART + WTY;
  for (let i = 0; i < n; i++) { const u = i / n, h = hash(i, 5), s = Math.sin(l.t * 34 - i * 1.7 + h * 3), o = (ice ? 0.25 : 0.62) * w * s * (0.25 + u), d = L * u * 0.82, r = w * (1 - u) ** 0.85 * (0.82 + 0.2 * h); S.push(X0 + ux * d - uy * o, Y0 + uy * d + ux * o, r, 1 - u * 0.75, ux * L * 0.3, uy * L * 0.3); }
  tongues(S, C); if (!ice && chance(0.4)) part(l.x + rand(-14, 14) * l.sc, l.y - l.z - 60 * l.sc, ux * 160 + rand(-50, 50), uy * 160, 0.4, rand(5, 9), pick(['#ffa834', '#ffe88a', '#ee5420']));
}
// 大浪:浪頭捲著白色的泡沫往前推,後面是融在一起、會流動的水
function drawSwell(b) {
  b.T0 = b.T0 || b.life; const t = b.T0 - b.life, u = t / b.T0, a = Math.atan2(b.vy, b.vx), c = Math.cos(a), s = Math.sin(a), g = Math.min(1, u * 7), e = 1 - ease_((u - 0.62) / 0.38), W = b.r * 1.95 * (0.5 + 0.5 * g) * (1 + u * 0.4), n = Q === FXL[0] ? 11 : 17, F = [], M = [], D = b.sd || (b.sd = 1 + randi(0, 90)); if (e < 0.04) return;
  const at = (q, d, z) => [(b.x + c * d - s * W * q) * ART + WTX, (b.y + 16 + (s * d + c * W * q) * 0.85 - z) * ART + WTY];
  for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 - 1, v = 1 - q * q, h = hash(i, D), p = Math.sin(t * 9 + i * 1.3), d = 40 * v - 30 + 4 * p, H = (12 + 24 * v ** 0.7) * b.sc * g * e * (0.88 + 0.14 * Math.sin(t * 7 + i * 0.9)), [x1, y1] = at(q, d - 2, H * 0.5), [x2, y2] = at(q, d + 6 + 2 * p, H); M.push(x1, y1, (5 + 3.6 * v) * b.sc * e ** 0.5, 0.75, -c * 9, H * ART * 0.6); if (i % 2 === 0 || h > 0.35) F.push(x2, y2, (2.6 + 2.3 * v) * b.sc * (0.75 + 0.5 * h) * e ** 0.5, 1, c * 3 * b.sc, 2.4 * b.sc); }
  const m = 34, bk = (q, o) => (56 + 70 * (1 - q * q) ** 0.7) * g * (0.3 + 0.7 * e) * (0.8 + 0.12 * Math.sin(q * 5.3 + D + t * 3) + 0.07 * Math.sin(q * 10.1 - D * 2 - t * 4.5)) * o;
  wbuf(e > 0.55 ? 1 : 0.3 + e, () => { wPix(); for (const [o, k, ex, col] of [[1, 1, 5, '#e8faff'], [1, 1, 0, '#8fdcff'], [0.72, 0.97, 0, '#58baf4'], [0.42, 0.93, 0, '#3a9fe6']]) { const P = []; for (let i = 0; i <= m; i++) { const q = (i / m * 2 - 1) * k, v = 1 - q * q; P.push(...at(q * (1 + ex / W), 40 * v - 26, 0)); } for (let i = m; i >= 0; i--) { const q = (i / m * 2 - 1) * k; P.push(...at(q * (1 + ex / W), 40 * (1 - q * q) - 30 - bk(q, o) * (1 - Math.abs(q) ** 5 * 0.75) - ex, 0)); } ppoly(P, col); }
    for (let i = 0; i < 9; i++) { const q = (i + hash(i, D)) / 9 * 1.7 - 0.85, z = (hash(i, D, 6) + t * 1.7) % 1, l = 12 + 20 * hash(i, D, 9), f0 = 40 * (1 - q * q) - 34 - bk(q, 0.86) * z, A = at(q, f0, 0), Z = at(q, f0 - l * Math.sin(z * Math.PI), 0); ppoly([A[0] - s * 1.2, A[1] + c * 1.2, Z[0], Z[1], A[0] + s * 1.2, A[1] - c * 1.2], i % 3 ? '#c4f0ff' : '#fff'); } wBase(); tongues(M, FLU.water); tongues(F, FLU.foam); });
  if (chance(0.6)) { const q = rand(-0.8, 0.8); part(b.x + c * 20 - s * W * q, b.y + c * W * q * 0.85 - rand(8, 34), b.vx * 0.45 + rand(-70, 70), b.vy * 0.45 - rand(70, 200), 0.42, rand(5, 9), pick(['#fff', '#c4f0ff', '#6fd0ff']), 0, 640); } if (e > 0.7 && !(b.wn > t)) { b.wn = t + 0.11; const q = rand(-0.6, 0.6); wetAt([[b.x - c * 50 - s * W * q, b.y + 16 + (-s * 50 + c * W * q) * 0.85, rand(12, 20)]], FLU.water, 0.6); }
}
// 漁網:張開罩下來,繩子邊緣掛著鉛塊,最後往中間收緊
const drawNet = (f, k) => {
  const t = f.T - f.t, o = ease_(Math.min(1, t / 0.16)), z = 78 * (1 - o), c = t > f.T - 0.2 ? (f.T - t) / 0.2 : 1, R = f.r * (0.4 + 0.6 * o) * (0.45 + 0.55 * ease_(c)), D = 20 * o, y0 = f.y + 6 - z, P = (x, y) => [f.x + x * R, y0 + y * R * 0.8 - D * Math.max(0, 1 - x * x - y * y)]; if (R < 8) return;
  for (const [col, d] of [['#5a78a8', 2.5], ['#ffffff', 0]]) for (const m of [1, -1]) for (let j = -4; j <= 4; j++) { const w = j * 0.235, e = Math.sqrt(Math.max(0, 1 - w * w)) * 0.97, L = []; for (let i = 0; i <= 8; i++) { const v = -e + 2 * e * i / 8, x = (v + m * w) * 0.707, y = (m * v - w) * 0.707, p = P(x, y); L.push(p[0], p[1] + d); } pline(L, col, 1); }
  const n = 28, E = []; for (let i = 0; i <= n; i++) { const a = i * TAU / n; E.push(...P(Math.cos(a) * (1 + 0.025 * Math.sin(a * 7 + t * 9)), Math.sin(a) * (1 + 0.025 * Math.sin(a * 7 + t * 9)))); } pline(E, '#6b4526', 4); pline(E, '#e8c07a', 2); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2, [x, y] = P(Math.cos(a), Math.sin(a)); pel(x, y + 2, 8, 8, '#34405e'); pel(x, y + 1, 5.5, 5.5, '#8fa2c8'); pel(x - 2, y - 1, 1.8, 1.8, '#fff'); }
};
// 閃光燈:取景框對準 → 鏡頭一顆亮星 → 一道道白光射出去,前面一排閃亮的光點
function drawFlash(f, k) {
  const u = 1 - k, g = 1 - (1 - Math.min(1, u * 4)) ** 2, e = u < 0.3 ? 1 : 1 - ease_((u - 0.3) / 0.7), cx = f.x * ART + WTX, cy = f.y * ART + WTY, R = f.r * ART; wPix(); X.globalAlpha = 1; if (e < 0.05) { wBase(); return; }
  const n = Math.max(7, Math.round(f.arc * 9)) | 1, S = (f.x * 7 + f.y * 3 | 0) % 97; for (const [m, l, c] of [[1, 1, '#8fd4ff'], [0.62, 0.96, '#dff4ff'], [0.3, 0.9, '#fff']]) for (let i = 0; i < n; i++) { const h = hash(i, S), q = f.a + ((i + 0.5) / n - 0.5) * f.arc, r0 = R * (0.1 + (1 - e) * 0.75), r1 = R * g * l * (0.72 + 0.28 * h) * (i % 2 ? 0.8 : 1.02), w = f.arc / n * 0.4 * m * e * (0.6 + 0.6 * h), rm = r0 + (r1 - r0) * 0.72; if (r1 < r0 + 2) continue; ppoly([cx + Math.cos(q) * r0, cy + Math.sin(q) * r0, cx + Math.cos(q - w) * rm, cy + Math.sin(q - w) * rm, cx + Math.cos(q) * r1, cy + Math.sin(q) * r1, cx + Math.cos(q + w) * rm, cy + Math.sin(q + w) * rm], c); }
  for (let i = 0; i < n; i++) { const h = hash(i, S, 4), q = f.a + ((i + h) / n - 0.5) * f.arc, d = R * g * (0.5 + 0.55 * h); if ((h * 9 + u * 7) % 1 > 0.35) twk(cx + Math.cos(q) * d, cy + Math.sin(q) * d, h > 0.6 ? 3 : 2, '#9fe4ff'); }
  const s = 19 * Math.min(1, u * 9) * e; if (s > 1) { ppoly(starP(cx, cy, 4, s, s * 0.22, 0.78, 3), '#8fd4ff'); ppoly(starP(cx, cy, 4, s * 1.25, s * 0.2, 0, 3), '#fff'); disc(cx, cy, s * 0.3); }
  if (u < 0.75) { const m = R * 0.5, x = cx + Math.cos(f.a) * m, y = cy + Math.sin(f.a) * m, w = Math.round(R * 0.27 * (1.5 - 0.5 * Math.min(1, u * 6))), h = Math.round(w * 0.74), L = Math.max(3, Math.round(w * 0.34)); for (const [d, c] of [[1, '#2c3a5e'], [0, '#fff']]) { X.fillStyle = c; for (const i of [-1, 1]) for (const j of [-1, 1]) { const a = Math.round(x + i * w) + d, b = Math.round(y + j * h) + d; X.fillRect(i < 0 ? a : a - L + 1, b, L, 2); X.fillRect(a - (i > 0 ? 1 : 0), j < 0 ? b : b - L + 1, 2, L); } } } wBase();
}
// 煙火:一條條有顏色的光往外炸開,再彎彎地掉下來
FX3.fwk = (f, k) => {
  const u = 1 - k, R = f.r, low = Q === FXL[0], go = v => 1 - (1 - clamp(v, 0, 1)) ** 3.2; if (u < 0.16) { const q = R * ART * (0.5 - u * 1.6); wPix(); ppoly(starP(f.x * ART + WTX, f.y * ART + WTY, 8, q * 1.5, q * 0.5, f.s, 3), f.c[0]); ppoly(starP(f.x * ART + WTX, f.y * ART + WTY, 8, q, q * 0.4, f.s, 3), '#fff'); wBase(); }
  for (const [n, m, c, d, w0] of low ? [[11, 1, f.c[0], f.c[1], 2]] : [[17, 1.06, f.c[0], f.c[1], 2.1], [10, 0.58, f.c[2], '#fff', 1.7]]) for (let i = 0; i < n; i++) { const h = hash(i, f.s, m * 10 | 0), a = (i + h * 0.45) * TAU / n + f.s, r = R * m * (0.86 + 0.2 * h), a1 = go(u * 1.15), a0 = go(u * 1.15 - 0.2 - 0.12 * h), w = w0 * (1 - u) ** 0.55, P = []; if (a1 - a0 < 0.03 && u > 0.5 && w < 0.7) continue; for (let j = 0; j <= 5; j++) { const v = a0 + (a1 - a0) * j / 5, q = u - (1 - j / 5) * 0.2; P.push(f.x + Math.cos(a) * r * v, f.y + Math.sin(a) * r * v * 0.95 + 62 * Math.max(0, q) ** 2.2); } ribbon(P, q => Math.max(0.35, w * q), c); if (u < 0.6) ribbon(P.slice(-6), q => Math.max(0.3, w * 0.55 * q), d); else if ((h * 7 + u * 11) % 1 > 0.4) { wPix(); twk(P[10] * ART + WTX, P[11] * ART + WTY, h > 0.5 ? 2 : 1, c); wBase(); } }
};
Object.assign(VEC2, { fireo: FX3.fireo, net: drawNet, cone: drawFlash, fwk: FX3.fwk });
