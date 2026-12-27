// ---------- 打擊感:頓一下、鏡頭往前撞、四周變暗、速度線、地面裂開 ----------
function hitstop(t, z = 0) { if (!OPT.shake) return; if (z) G.cam.pz = Math.max(G.cam.pz || 0, z); if (G.hsc > 0) return; G.hs = t; G.hsc = t + 0.24; } // t 頓多久、z 鏡頭往前撞多少
function drama(p, T = p.h === 'vampire' ? 1.1 : 0.75) { G.dr = { p, t: 0, T, c: slP(HUE[p.h] || DRC[p.h]) }; hitstop(0.1, 0.05); } // 放大招:地面變暗、速度線往中間衝
const DRC = { batter: 'gold', ninja: 'purple', archer: 'green', knight: 'gold', mage: 'purple', chef: 'fire', fisher: 'blue', fireman: 'blue', scientist: 'green', bee: 'gold', painter: 'pink', miner: 'gold', boxer: 'red', samurai: 'red', reaper: 'purple', vampire: 'red', calli: 'blue', priest: 'gold', wukong: 'gold', dino: 'green', taoist: 'blue', hacker: 'mint', barber: 'pink', nurse: 'pink', firework: 'fire', cowboy: 'fire', lumber: 'red', sumo: 'fire', shepherd: 'gold' };
function dramaTick(dt) { const c = G.cam; if (c.pz) c.pz = c.pz < 0.002 ? 0 : c.pz * Math.exp(-dt * 9); if (G.hsc > 0) G.hsc -= dt; if (G.dr && (G.dr.t += dt) > G.dr.T) G.dr = null; }
const dramaK = () => { const d = G.dr; if (!d) return 0; const u = d.t / d.T; return Math.min(1, u * 9) * (1 - ease_((u - 0.45) / 0.55)); };
function dramaDark(W, H) { const k = Math.max(dramaK(), gDark / 0.62, dimK()); if (k < 0.02) return; wPix(); X.globalAlpha = Math.min(0.9, 0.62 * k); X.fillStyle = '#0d0a2e'; X.fillRect(0, 0, W, H); X.globalAlpha = 1; wBase(); }
function dramaLines(W, H) { // 漫畫的集中線:從螢幕邊緣刺向角色,尖端朝中間
  const d = G.dr; if (!d) return; const u = d.t / d.T, k = Math.min(1, u * 8) * (1 - ease_((u - 0.3) / 0.4)); if (k < 0.03) return; const cx = d.p.x * ART + WTX, cy = (d.p.y - 22) * ART + WTY, D = Math.hypot(W, H) * 0.62, f = Math.floor(d.t * 24), n = Q === FXL[0] ? 14 : 30; wPix(); X.globalAlpha = 1;
  for (let i = 0; i < n; i++) { const a = (i + hash(i, f, 3)) * TAU / n, c = Math.cos(a), s = Math.sin(a), r = H * (0.5 + hash(i, f, 5) * 0.32) + D * (1 - k), w = (2 + hash(i, f, 7) * 8) * k; ppoly([cx + c * r, cy + s * r, cx + c * D * 1.3 - s * w, cy + s * D * 1.3 + c * w, cx + c * D * 1.3 + s * w, cy + s * D * 1.3 - c * w], i % 3 ? '#fff' : d.c[1]); } wBase();
}
// 尖刺星形:n 根、長 R、根部 r;每根長短不一
function starP(cx, cy, n, R, r, rot, sd, sq = 1) { const P = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i & 1 ? r : R * (0.55 + 0.45 * hash(i, sd, 11)); P.push(cx + Math.cos(a) * q, cy + Math.sin(a) * q * sq); } return P; }
// 沿著一條路徑的帶子:P 世界座標、hw(0~1) 每一段的半寬(像素)
function ribbon(P, hw, c, dx = 0, dy = 0) {
  const n = P.length / 2 - 1, L = [], R = []; for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1) * 2, b = Math.min(n, i + 1) * 2; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1]; const l = Math.hypot(tx, ty) || 1, w = hw(i / n); tx *= w / l; ty *= w / l; const x = P[i * 2] * ART + WTX + dx, y = P[i * 2 + 1] * ART + WTY + dy; L.push(x - ty, y + tx); R.unshift(x + ty, y - tx); }
  for (let i = 0; i < R.length; i += 2) L.push(R[i], R[i + 1]); ppoly(L, c);
}
const opoly = (P, c, o) => { for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ppoly(P.map((v, i) => v + (i & 1 ? y : x)), o); ppoly(P, c); }; // 有外框的多邊形

// ---------- 大家共用的:爆炸、重擊、落雷、光束、白煙 ----------
const BMP = { fire: ['#fff', '#fff3a0', '#ffc93c', '#ff8a2a', '#f0481c'], green: ['#fff', '#ecffb0', '#b4f04a', '#6ed03a', '#2f9a3a'], blue: ['#fff', '#dff6ff', '#8fe0ff', '#4aa8ff', '#2f6be0'], purple: ['#fff', '#f0dcff', '#cf9aff', '#9a5aff', '#5a2ac0'], pink: ['#fff', '#ffe0ee', '#ffb0d0', '#ff7ab0', '#e0457e'] };
const bmP = c => BMP[c] || (c && (c[0] === '#7be03a' || c[0] === '#8ee02a') ? BMP.green : c && /^#(7ad4|6fd6|bfea)/.test(c[0]) ? BMP.blue : BMP.fire);
function boomX(x, y, r, c) { // 爆炸:用原版的像素爆炸;毒液噴開和還沒算好的時候用畫的
  const C = bmP(c), v = C === BMP.blue ? '_b' : '', goo = C === BMP.green; sfx('boom', x); if (!goo) ringFx(x, y, r * 1.1, C[1], 0.3, 5); if (goo || !pfx((r < 85 ? 'boomS' : r < 160 ? 'boomM' : 'boomL') + v, x, y, r > 230 ? 1.4 : 1)) fxAdd({ k: 'boomx', x, y, r, T: 0.4 + Math.min(0.2, r / 900), P: C, s: rand(0, 9) });
  for (let i = Math.min(16, 4 + r / 14) * (Q === FXL[0] ? 0.4 : 1) | 0; i--;) { const a = rand(0, TAU), q = rand(1.6, 4) * r; part(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.25, Math.cos(a) * q, Math.sin(a) * q * 0.7 - rand(60, 220), rand(0.3, 0.6), rand(5, 6 + r / 18), C[1 + i % 4], 0, 700); }
  if (r >= 88 && nCr() < (Q === FXL[0] ? 3 : 9)) craterAt(x, y + 8, r * 0.72, 1);
}
function drawBoom(f, k) {
  const u = 1 - k, r = f.r, C = f.P, y = f.y - r * 0.1, out = r * (0.42 + 0.66 * (1 - pw((1 - Math.min(1, u * 2.8)), 3))), hole = u < 0.26 ? 0 : r * 1.04 * pw((u - 0.26) / 0.74, 0.5), t = u * 1.4, s = f.s; X.globalAlpha = 1; wbuf(1, () => {
    const cx = f.x * ART + WTX, cy = y * ART + WTY, R = r * ART; if (u < 0.3) { const g = Math.min(1, u * 9) * (1 - Math.max(0, u - 0.16) / 0.14 * 0.9); ppoly(starP(cx, cy, 11, R * 1.75 * g, R * 0.6 * g, s, s * 9 | 0, 0.86), C[3]); ppoly(starP(cx, cy, 11, R * 1.5 * g, R * 0.5 * g, s, s * 9 | 0, 0.86), C[1]); }
    const m = 0.13 + 0.22 * u, n = flN(out), A = flE(n, out, m, t * 3, s), B = hole > 3 ? flE(n, hole, m * 1.5, t * 3 + 1, s + 3) : new Float32Array(n); let a = A; for (const [q, c] of [[r > 170 ? 0.13 : 0.22, C[4]], [r > 170 ? 0.4 : 0.5, C[3]], [r > 170 ? 0.72 : 0.8, C[2]], [1, C[1]]]) { const b = q === 1 ? B : flMix(A, B, q, 0.06, t * 3, s + q * 5); flBand(f.x, y, a, q === 1 && !(hole > 3) ? null : b, c); a = b; }
    if (!(hole > 3)) pel(f.x, y, out * 0.36, out * 0.3, '#fff');
    if (r > 120 && u < 0.75) for (let i = 0, N = 9 + r / 26 | 0; i < N; i++) { const q = (i + hash(i, 13) * 0.8) * TAU / N + s, a = Math.max(hole, r * 0.25) * ART, b = out * ART * (0.72 + hash(i, 17) * 0.3), w = R * 0.045 * (1 - u), c = Math.cos(q), n = Math.sin(q) * 0.85; ppoly([cx + c * a, cy + n * a, cx + c * b * 0.8 - n * w, cy + n * b * 0.8 + c * w, cx + c * b, cy + n * b, cx + c * b * 0.8 + n * w, cy + n * b * 0.8 - c * w], C[i % 3]); }
    if (u > 0.12) for (let i = 0; i < 10; i++) { const q = i * TAU / 10 + s + hash(i, 3) * 0.5, d = R * (0.75 + u * 1.05 * (0.6 + hash(i, 5) * 0.6)), l = R * 0.55 * (1 - u), w = Math.max(0.6, R * 0.055 * (1 - u) + 0.5), cs = Math.cos(q), sn = Math.sin(q) * 0.85; ppoly([cx + cs * d - sn * w, cy + sn * d + cs * w, cx + cs * (d + w * 1.6), cy + sn * (d + w * 1.6), cx + cs * d + sn * w, cy + sn * d - cs * w, cx + cs * (d - l), cy + sn * (d - l)], C[1 + i % 3]); }
  });
}
const STQ = []; // 這一格要一起畫的石板
const nCr = () => { let n = 0; for (const z of G.zones) if (z.k === 'crater') n++; return n; };
function craterAt(x, y, r, T = 1.3, gl) { // 地面被砸裂:坑洞 + 翹起來的石板,之後慢慢填平
  const R = clamp(Math.round(r * ART * 0.44), 5, 30), v = randi(0, 3), S = []; for (let i = 0, n = R > 11 ? 9 : 6; i < n; i++) { const a = (i + rand(0, 0.7)) * TAU / n; S.push([a, rand(0.35, 0.72), rand(0.24, 0.4)]); }
  zone({ x, y, r: 0, T, k: 'crater', big: R * 4 / ART, up() { }, dr(z) {
    const h = Math.round(R * Math.min(1, 0.5 + z.t * 10) * (1 - ease_((z.t / z.T - 0.55) / 0.45)) / 3) * 3; if (h < 3) return; const c = craterSpr(h, v), a = Math.round(z.x * ART + WTX), b = Math.round(z.y * ART + WTY); wPix(); X.globalAlpha = 1; X.drawImage(c, a - (c.width >> 1), b - (c.height >> 1));
    const g = Math.min(1, z.t * 16) * (1 - ease_((z.t - 0.28) / (T * 0.5 - 0.1))); if (g > 0.05) STQ.push(() => { for (const [q, l, w] of S) { const bx = a + Math.cos(q) * R * 1.02, by = b + Math.sin(q) * R * 0.62, tx = bx + Math.cos(q) * R * l * 0.75 * g, ty = by + Math.sin(q) * R * 0.3 * g - R * l * 0.95 * g, nx = R * w, m = (bx - nx * 0.2); opoly([bx - nx, by, tx, ty, bx + nx, by + 1], '#7a5234', '#2a180e'); ppoly([bx - nx, by, tx, ty, m, by + 1], '#d8a86c'); } }); wBase();
    if (gl && z.t < 0.45) { const q = 1 - z.t / 0.45; pel(z.x, z.y, R / ART * 0.72 * q, R / ART * 0.42 * q, '#ffb62e'); pel(z.x, z.y, R / ART * 0.45 * q, R / ART * 0.26 * q, '#fff6cf'); } } });
}
function slamFx(x, y, r, c = 'gold', o = {}) { // 重重砸地。普通的:金光 + 光圈 + 噴石頭 + 小裂痕;大招和頭目:再加上大坑洞、翹起來的石板和一圈塵土
  const C = slP(c), big = o.hv || o.big || r >= 170, low = Q === FXL[0], key = big ? 'slamL' : c === 'gold' ? 'slam' : c === 'ice' || c === 'blue' ? 'slam_b' : '', bk = FXC[key] && (!big || c === 'gold');
  if (bk) fxAdd({ k: 'boltp', key, x, y: y + 2, fl: chance(0.5) ? 1 : 0, sc: big ? clamp(r / 190, 0.85, 1.3) : clamp(r / 110, 0.7, 1.25), T: FXC[key].T }); if (big || !bk) fxAdd({ k: 'spike', x, y, r: r * (bk ? 0.8 : 1.05), T: 0.2 + r / 1200, s: randi(0, 9), P: C });
  if (big) { craterAt(x, y, r, 1 + Math.min(0.8, r / 300)); later(0.05, () => fxAdd({ k: 'dust', x, y, r: r * 1.1, T: 0.42, s: randi(0, 99) })); } else if (nCr() < (low ? 3 : 9)) craterAt(x, y, r * 0.55, 0.9); if (o.hv) { shake(Math.min(18, 4 + r / 14)); hitstop(r > 170 ? 0.07 : 0.045, r > 170 ? 0.05 : 0.03); }
  for (let i = Math.min(24, 8 + r / 12) * (low ? 0.4 : 1) | 0; i--;) { const a = rand(0, TAU), q = rand(0.4, 1.7) * r, m = rand(0.12, 0.5) * r; part(x + Math.cos(a) * m, y + Math.sin(a) * m * 0.6 - rand(0, r * 0.3), Math.cos(a) * q, Math.sin(a) * q * 0.5 - rand(240, 380 + r), rand(0.5, 0.85), rand(6, 9 + r / 18), pick(c === 'ice' ? ['#fff', '#c8f2ff', '#6fc8ff', '#3f93d8'] : (c === 'soul' || c === 'dark' || c === 'vio' || c === 'pink') && ROCKC[c] || ['#6b4526', '#8a5c34', '#c2925a', '#4a2e1a']), 0, 1250); }
}
function boltFx(x, y, sc = 1, B) { // 落雷:原版的粗閃電和電花 + 砸裂的地面 + 沿著地面竄出去的電
  const k0 = chance(0.5) ? 'strike' : 'strike2', key = B && FXC[k0 + B.k] ? k0 + B.k : k0, BP = B ? B.P : BLP, BB = B ? B.P.slice(0, 3) : ['#fff', '#bfeaff', '#ffe98a'], hole = () => { if (nCr() < (Q === FXL[0] ? 3 : 9)) craterAt(x, y, 58 * sc, 1, 1); };
  if (FXC[key]) { fxAdd({ k: 'boltp', key, x, y: y + 4, fl: chance(0.5) ? 1 : 0, T: FXC[key].T }); fxAdd({ k: 'spike', x, y, r: 74 * sc, T: 0.2, s: randi(0, 9), P: BP }); fxAdd({ k: 'arcx', x, y: y + 2, r: 92 * sc, T: 0.72, s: randi(0, 99), C: B && B.Z }); burst(x, y - 6, 7, BB, 340, 7, 0.4, 0, 500); return hole(); }
  const mk = (x0, y0, x1, y1, n, j) => { const P = [x0, y0]; for (let i = 1; i < n; i++) P.push(lerp(x0, x1, i / n) + rand(-j, j) * (i % 2 ? 1 : -0.7), lerp(y0, y1, i / n)); P.push(x1, y1); return P; }, M = mk(x + rand(-70, 70), y - 600, x, y, 13, 30), BR = [4, 7, 9].map(i => { const a = M[i * 2], b = M[i * 2 + 1], d = chance(0.5) ? 1 : -1; return mk(a, b, a + d * rand(50, 110), b + rand(60, 130), 4, 14); });
  fxAdd({ k: 'boltx', x, y, M, B: BR, sc, T: 0.32, C: B && B.Z }); fxAdd({ k: 'spike', x, y, r: 74 * sc, T: 0.2, s: randi(0, 9), P: BP }); burst(x, y - 6, 7, BB, 340, 7, 0.35, 0, 500); hole();
}
const BLP = ['#fff', '#d8f4ff', '#7fd0ff', '#3f7bff'];
function puffFx(x, y, sc = 1) { fxAdd({ k: 'puff', x, y, sc, T: 0.45, s: randi(0, 99) }); burst(x, y - 20, 6, ['#fff', '#ffe98a', '#bfeaff'], 220 * sc, 6, 0.4); }
function poofFx(x, y, sc = 1) { // 白煙:白光一閃 → 蓬蓬的大朵雲 → 散成一圈小雲
  if (!FXC.poof) return puffFx(x, y, sc); fxAdd({ k: 'boltp', key: 'poof', x, y, sc, T: FXC.poof.T }); later(FXC.poof.T - 0.05, () => { puffFx(x, y - 22, sc * 1.35); for (const f of G.fx) if (f.k === 'puff' && f.t === f.T) f.t *= 0.8; });
}
const mixC = {}, mixH = (c, q) => mixC[c + q] || (mixC[c + q] = '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(v + (255 - v) * q).toString(16).padStart(2, '0'); }).join(''));
function drawBeam(f, k) { // 光束:瞬間最粗,之後收成一條線;頭尾都尖
  const u = 1 - k, e = u < 0.25 ? 0.6 + u * 1.8 : 1.05 * (1 - ease_((u - 0.25) / 0.75)), c = Math.cos(f.a), s = Math.sin(f.a), L = f.r * ART, cx = f.x * ART + WTX, cy = f.y * ART + WTY, col = f.c.length === 7 ? f.c : '#ffd84d'; if (e < 0.03) return;
  const sp = (w, col) => { const P = [], W = Math.max(0.7, f.w * ART * w * e), n = Math.max(4, Math.min(16, L / 14 | 0)), h = i => { const q = i / n, m = q < 0.12 ? pw(q / 0.12, 0.6) : q > 0.93 ? pw((1 - q) / 0.07, 0.6) : 1; return W * m * (1 + 0.12 * Math.sin(i * 2.1 + f.t * 70)); }; for (let i = 0; i <= n; i++) { const d = L * i / n, v = h(i); P.push(cx + c * d - s * v, cy + s * d + c * v); } for (let i = n; i >= 0; i--) { const d = L * i / n, v = h(i); P.push(cx + c * d + s * v, cy + s * d - c * v); } ppoly(P, col); };
  wPix(); X.globalAlpha = 1; sp(0.72, col); sp(0.5, mixH(col, 0.5)); sp(0.28, '#fff'); if (u < 0.6) { const q = f.w * ART * (0.9 - u); ppoly(starP(cx + c * L, cy + s * L, 8, q * 1.6, q * 0.5, f.a, f.r | 0), mixH(col, 0.5)); ppoly(starP(cx + c * L, cy + s * L, 8, q, q * 0.36, f.a, f.r | 0), '#fff'); } wBase();
}
Object.assign(FX3, {
  boomx: drawBoom,
  dust(f, k) { const u = 1 - k, n = f.r > 120 ? 13 : 9, d = f.r * (0.3 + 0.72 * (1 - pw(1 - u, 2.4))); X.globalAlpha = 1; for (const [o, c] of [[2, '#dcc79c'], [0, '#fff6e0']]) for (let i = 0; i < n; i++) { const a = (i + hash(i, f.s) * 0.7) * TAU / n, q = (0.55 + hash(i, f.s, 2) * 0.6) * f.r * 0.17 * pw(1 - u, 0.7), m = d * (0.85 + hash(i, f.s, 3) * 0.25); if (q > 1.5) pel(f.x + Math.cos(a) * m, f.y + Math.sin(a) * m * 0.62 - u * 12 + o, q, q * 0.8, c); } },
  puff(f, k) { const u = 1 - k, d = 44 * f.sc * (1 - pw(1 - u, 2.6)); X.globalAlpha = 1; for (const [o, m, c] of [[3, 1, '#b8cdf0'], [0, 0.92, '#fff']]) for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + f.s, q = 19 * f.sc * (0.7 + hash(i, f.s) * 0.5) * pw(1 - u, 0.65) * m; if (q > 1.5) pel(f.x + Math.cos(a) * d, f.y - 20 + Math.sin(a) * d * 0.8 + o, q, q, c); } },
  boltp(f) { X.globalAlpha = f.key === 'poof' ? 1 : Math.min(1, f.t * 16); fxDraw(f.key, f.x, f.y, f.T - f.t, f.sc || 1, f.fl); X.globalAlpha = 1; },
  arcx(f, k) { // 電沿著地面往外竄,一直在抖,尾巴尖尖的
    const u = 1 - k, a = f.r * ease_(u * 3.6), b = f.r * ease_((u - 0.32) / 0.68) * 0.96, j = f.s + (u * 15 | 0); if (a - b < 3) return;
    for (let i = 0; i < 7; i++) { const g = (i + hash(i, f.s) * 0.7) * TAU / 7, L = 0.7 + hash(i, f.s + 3) * 0.5, P = []; for (let n = 0; n < 6; n++) { const d = lerp(b, a, n / 5) * L, z = (hash(i * 7 + n, j) - 0.5) * (n ? 20 : 8); P.push(f.x + Math.cos(g) * d - Math.sin(g) * z, f.y + (Math.sin(g) * d + Math.cos(g) * z) * 0.55); } const Z = f.C || ZPC; for (const [m, c] of [[2.1, Z[1]], [1.3, Z[2]], [0.7, Z[0]]]) ribbon(P, q => Math.max(0.3, m * Math.sin(Math.PI * (0.12 + q * 0.88)) * (0.4 + 0.6 * k)), c); }
  },
  boltx(f, k) { const u = 1 - k, e = u < 0.3 ? 1 : 1 - ease_((u - 0.3) / 0.7), w = f.sc * e; if (w < 0.04) return; X.globalAlpha = 1; wbuf(1, () => { const Z = f.C || ZPC; for (const [m, c] of [[5.2, Z[1]], [3.4, Z[2]], [1.7, Z[0]]]) { ribbon(f.M, q => Math.max(0.5, m * w * (0.55 + 0.45 * q)), c); if (u < 0.6) for (const b of f.B) ribbon(b, q => Math.max(0.3, m * 0.5 * w * (1 - q)), c); } }); },
  hitx(f, k) { const u = 1 - k, g = u < 0.35 ? 0.5 + u * 1.45 : 1 - ease_((u - 0.35) / 0.65), cx = f.x * ART + WTX, cy = f.y * ART + WTY, c = Math.cos(f.a), s = Math.sin(f.a), A = f.r * ART * (0.75 + u * 0.5), w = Math.max(0.6, f.r * ART * 0.14 * g); if (g < 0.05) return; wPix(); X.globalAlpha = 1; const ln = (a, L, w, col) => { const c = Math.cos(a), s = Math.sin(a); ppoly([cx - c * L, cy - s * L, cx - s * w, cy + c * w, cx + c * L, cy + s * L, cx + s * w, cy - c * w], col); }; for (const [m, col] of [[1, f.c], [0.62, '#fff']]) { ln(f.a, A * 1.25, w * 1.3 * m, col); ln(f.a + 1.57, A * 0.8, w * m, col); if (f.big) { ln(f.a + 0.75, A, w * m, col); ln(f.a - 0.75, A, w * m, col); } } wBase(); } });
function hitFx(e, a, cr, c) { if (G.fx.length > 62 || !cr && Q === FXL[0]) return; const top = cr && (e.boss || e.elite) && Q !== FXL[0] && !(e.crT > G.t); if (top) { e.crT = G.t + 0.24; if (FXC.crit) fxAdd({ k: 'boltp', key: 'crit', x: e.x, y: e.y - e.h * 0.45 + 69, fl: Math.cos(a) < 0 ? 1 : 0, T: FXC.crit.T }); } fxAdd({ k: 'hitx', x: e.x + rand(-6, 6), y: e.y - e.h * 0.45 + rand(-6, 6), a: a + rand(-0.4, 0.4), r: top ? 62 + e.r * 0.5 : cr ? 42 + e.r * 0.3 : 34, big: cr, c: c || (cr ? '#ffb62e' : '#ffe98a'), T: cr ? 0.22 : 0.13 }); }
const PFXN = { slam: (x, y, sc) => slamFx(x, y, 105 * sc), slamL: (x, y, sc) => slamFx(x, y, 190 * sc, 'gold', { hv: 1 }), poof: (x, y, sc) => poofFx(x, y, sc), strike: (x, y, sc) => boltFx(x, y, sc), crit: () => { }, potion: (x, y, sc) => gooFx(x, y, sc), geyser: (x, y, sc) => geyserAt(x, y, sc) }; // 舊的烘焙特效改用新畫法
