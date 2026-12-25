// ---------- 第三批角色:會動的子彈、特別的攻擊、專屬技能 ----------
Object.assign(FLU, { steam: ['#9db4dc', '#dfe9fa', '#f7fbff', '#ffffff', '#ffffff'], soul: ['#0c6a5c', '#1fb894', '#7af0c4', '#e4fff4', '#ffffff'], bubw: FLU.water, bubx: FLU.water, plasg: ['#1c8a3a', '#4ae05a', '#b4ff8a', '#f4ffe4', '#ffffff'], plasp: ['#a8247a', '#ff4ab0', '#ffa8dc', '#fff0fa', '#ffffff'], hotb: ['#a82a14', '#ff6a1a', '#ffb53d', '#fff0a0', '#ffffff'] });
FLU.bskull = FLU.soul;
Object.assign(SPLC, { bskull: ['#1fb894', '#7af0c4', '#fff'], bubw: ['#4ac0ff', '#c4f0ff', '#fff'], bubx: ['#4ac0ff', '#c4f0ff', '#fff'], plasg: ['#4ae05a', '#b4ff8a', '#fff'], plasp: ['#ff4ab0', '#ffa8dc', '#fff'], hotb: ['#ff6a1a', '#ffb53d', '#fff0a0'] });
CONEC.steam = ['#dfe9fa', '#ffffff', '#fff3c0']; FLK.steam = 'steam'; FLIP.bskull = 1;
SLP.dark = ['#fff', '#ffc4f4', '#b44af4', '#5a22b0']; SLP.soul = ['#fff', '#c8ffe8', '#4ae8b0', '#148a70']; SLP.vio = ['#fff', '#c8f4ff', '#7a8cff', '#5a2ad0'];
BMP.soul = ['#fff', '#e4fff4', '#8af4cc', '#2fc89c', '#0f7a64']; BMP.dark = ['#fff', '#ffd4f8', '#e07aff', '#a03af0', '#4a1a9a']; BMP.pump = ['#fff', '#fff0a0', '#ffc23a', '#ff8a1e', '#5ea82e'];
Object.assign(TAIL, { bskull: ['#eafff6', '#1fa884', '#7af0c4'], bubw: ['#fff', '#6fd0ff'], bubx: ['#fff', '#3c96e8', '#a4e8ff'], cdisc: ['#fff', '#7a4af0', '#6fe8ff'], icesp: ['#fff', '#8fdcff'], plasg: ['#f4ffe4', '#2fc04a', '#9cf47a'], plasp: ['#fff', '#e8409c', '#ffa0dc'], hotb: ['#fff0a0', '#ff7a1e'], wic0: ['#fff3a0', '#ff9a2e'], wic1: ['#dff4ff', '#4aa8ff'], wic2: ['#fff', '#ffd23a'], wic3: ['#fff', '#a8e4ff'] });
const popX = (x, y, r, c, q) => { fxAdd({ k: 'boomx', x, y, r, T: 0.4 + Math.min(0.2, r / 900), P: BMP[c], s: rand(0, 9) }); burst(x, y, 7 + r / 16 | 0, BMP[c].slice(1), r * 3.2, 6 + r / 22, 0.5, 0, 700); if (!q) sfx('boom', x); }; // 有顏色的爆炸
const pathTk = b => { const H = b.H || (b.H = []), n = H.length; if (!n || Math.hypot(H[n - 2] - b.x, H[n - 1] - b.y) > 7) { H.push(b.x, b.y); if (n > 44) H.splice(0, 2); } }; // 自己畫的子彈:記住飛過的路
// 讓怪物離開地面:被水柱沖起來、被泡泡帶上去
const lifted = (e, T) => { if (e.boss || e.still || e.heavy || e.dead || e.under || e.z > 0 || e.bub > G.t) return false; e.bub = G.t + T + 0.05; return true; };
function lift(e, T, h) { if (!lifted(e, T)) return; zone({ x: e.x, y: e.y, r: 0, T, k: 'lift', up(z) { if (e.dead) return; e.stunT = Math.max(e.stunT || 0, 0.1); e.z = Math.max(0, Math.sin(Math.min(1, z.t / T) * Math.PI) * h); }, dr() { } }); }
function bubTrap(p, e, T, d) {
  if (!lifted(e, T)) return; const R = Math.max(26, e.r * 1.75); sfx('bub', e.x);
  zone({ x: e.x, y: e.y + 1, r: 0, T, k: 'bub', p, tall: 1, big: 160, up(z) { if (e.dead) { z.T = Math.min(z.T, z.t + 0.01); return; } const q = Math.min(1, z.t * 4, (T - z.t) * 9); e.stunT = Math.max(e.stunT || 0, 0.12); e.z = q * (36 + Math.sin(z.t * 4) * 6); z.x = e.x; z.y = e.y + 1; if (T - z.t < 0.04 && !z.end) { z.end = 1; e.z = 0; sfx('bub', z.x); splatFx(z.x, z.y - 40, 0, R * 1.5, TAU, 'water', { T: 0.32, dry: 1 }); hitEnemy(e, d, p, { np: 1 }); } },
    dr(z) { if (!e.dead) drawBub(e.x, e.y - e.z - e.h * 0.42, R * Math.min(1, z.t * 8), z.t); } });
}
function drawBub(x, y, R, t) { const u = Math.sin(t * 7) * 1.6; X.globalAlpha = 0.3; pel(x, y, R + u, R - u, '#8fe4ff'); X.globalAlpha = 1; pel(x, y, R + u, R - u, null, '#e8fbff', 1); pel(x - R * 0.42, y - R * 0.46, R * 0.2, R * 0.13, '#fff'); pel(x - R * 0.62, y - R * 0.16, 3, 5, '#fff'); pel(x + R * 0.5, y + R * 0.44, R * 0.13, R * 0.08, '#ffc8f0'); }
function drawFrog(e, sh) { X.globalAlpha = 0.8; ds(sh, e.x, e.y, 1); X.globalAlpha = 1; const u = Math.abs(Math.sin(e.t * 5 + e.x)) * 10, s = e.boss ? 1.5 : e.elite ? 1.15 : 0.85; return fxDraw('frog', e.x, e.y + 6 - u, e.t, s, e.face < 0 ? 1 : 0); } // 被變成青蛙

// 子彈的特別畫法和打中時的效果
const SHD = { inkd: { dr: b => drawInkDragon(b) }, sheepb: { dr: b => drawSheep(b) }, ramb: { dr: b => drawSheep(b) }, dwave: { dr: drawWave6 }, icedr: { dr: drawIceDr, tk: pathTk }, snkh: { dr: drawSnk, tk: pathTk }, snkhg: { dr: drawSnk, tk: pathTk }, fballb: { dr: drawFball, tk: pathTk, on: (e, b) => 0 },
  bubx: { nd: 1, on(e, b) { let n = 3; bubTrap(b.p, e, 1.5, b.d * 0.35); eachNear(b.x, b.y, b.splash || 70, q => { if (q !== e && n-- > 0) bubTrap(b.p, q, 1.5, b.d * 0.35); }); } }, bubw: { nd: 1 }, bskull: { nd: 1 }, cdisc: { nd: 1 }, plasg: { nd: 1 }, plasp: { nd: 1 }, wic0: { nd: 1, on: wicOn }, wic1: { nd: 1, on: wicOn }, wic2: { nd: 1, on: wicOn }, wic3: { nd: 1, on: wicOn } };
function moonP(cx, cy, a, R, A, th, o) { const P = []; for (let i = 0; i <= 14; i++) { const q = (i / 7 - 1) * A; P.push(cx + Math.cos(a + q) * R, cy + Math.sin(a + q) * R); } for (let i = 14; i >= 0; i--) { const q = (i / 7 - 1) * A, r = R - th * Math.cos(q / A * Math.PI / 2) - (o || 0); P.push(cx + Math.cos(a + q) * r, cy + Math.sin(a + q) * r); } return P; } // 兩頭尖尖的月牙
function drawWave6(b) { // 月牙劍氣:後面跟著兩道越來越淡的殘影
  const g = Math.min(1, (b.L0 - b.life) * 11 + 0.35, b.life * 9), R = b.r * 1.06 * ART * g, c = Math.cos(b.a), s = Math.sin(b.a), x = b.x * ART + WTX, y = b.y * ART + WTY, M = (k, th, off, col) => ppoly(moonP(x - c * (R * 0.6 + off), y - s * (R * 0.6 + off), b.a, R * k, 1.2, th * R, 0), col);
  wbuf(1, () => { M(0.86, 0.16, R * 0.75, '#6a35c8'); M(0.94, 0.24, R * 0.36, '#8a3ae0'); M(1, 0.6, 0, '#5a22b0'); M(1, 0.46, 0, '#b44af4'); M(1, 0.3, 0, '#ff8ae8'); M(1, 0.15, 0, '#fff'); });
  if (chance(0.4)) { const q = b.a + rand(-1, 1); part(b.x + Math.cos(q) * b.r * 0.6, b.y + Math.sin(q) * b.r * 0.6, -c * 60, -s * 60 - 30, 0.35, 7, pick(['#ff8ae8', '#b44af4', '#fff'])); }
}
function drawIceDr(b) { // 冰龍槍:兩條寒氣繞著飛過的路線打轉
  const H = b.H; if (H && H.length > 5) wbuf(1, () => { for (const s of [-1, 1]) { const P = [b.x, b.y]; for (let i = H.length - 2, j = 0; i >= 0 && j < 15; i -= 2, j++) { const w = s * Math.sin(j * 0.62 - G.t * 17) * Math.min(20, 5 + j * 2.6); P.push(H[i] - Math.sin(b.rot) * w, H[i + 1] + Math.cos(b.rot) * w); } for (const [m, c] of [[3.4, '#2f7fe0'], [2.3, '#8fe6ff'], [1, '#fff']]) ribbon(P, u => Math.max(0.3, m * (1 - u) ** 0.7), c); } trailDraw(H, b.x, b.y, 130, 9, ['#fff', '#5ab4ff', '#c8f2ff']); });
  ds(bspr('icesp'), b.x, b.y, b.sc, b.sc, b.rot); if (chance(0.5)) part(b.x - b.vx * 0.05 + rand(-12, 12), b.y - b.vy * 0.05 + rand(-12, 12), rand(-40, 40), rand(-20, 60), 0.4, 6, pick(['#fff', '#c8f2ff', '#8fe6ff']), 0, 200);
}
const SNKC = { snkh: ['#c8ff8a', '#2f9a4a', '#6fd86a'], snkhg: ['#fff3a0', '#d8861a', '#ffcf3a'] };
function drawSnk(b) { // 蛇:身體沿著飛過的路扭來扭去
  const H = b.H, big = b.sp === 'snkhg', C = SNKC[b.sp], w = big ? 13 : 7.5, L = big ? 190 : 96, a = Math.atan2(b.vy, b.vx), l = Math.cos(a) < 0; if (!H || H.length < 4) return; const P = []; for (let i = 0, n = H.length; i < n; i += 2) { const j = (n - i) / 2, q = Math.sin(j * 0.75 + G.t * 19) * Math.min(big ? 13 : 8, j * 1.3), x = i + 2 < n ? H[i + 2] : b.x, y = i + 2 < n ? H[i + 3] : b.y, d = Math.hypot(x - H[i], y - H[i + 1]) || 1; P.push(H[i] - (y - H[i + 1]) / d * q, H[i + 1] + (x - H[i]) / d * q); }
  wbuf(1, () => { trailDraw(P, b.x, b.y, L + 6, w + 3, [OUT, OUT]); trailDraw(P, b.x, b.y, L, w, C); }); ds(bspr(b.sp), b.x + Math.cos(a) * 5, b.y + Math.sin(a) * 5, l ? -b.sc : b.sc, b.sc, (l ? a - Math.PI : a) || 0.001);
}
function drawFball(b) { // 大火球:火焰沿著路線往後拖,頭上的火舌一直跳
  const H = b.H || [], R = b.r * ART, x = b.x * ART + WTX, y = b.y * ART + WTY, t = Math.floor(G.t * 16); wbuf(1, () => { if (H.length > 3) trailDraw(H, b.x, b.y, 150, b.r * 0.95, ['#fff0a0', '#f0481c', '#ff9a2e']); ppoly(starP(x, y, 9, R * 1.75, R * 0.95, t * 0.7, t % 7, 1), '#f0481c'); X.fillStyle = '#ff9a2e'; disc(x, y, R * 1.05); X.fillStyle = '#ffd84a'; disc(x + Math.cos(b.a) * R * 0.16, y + Math.sin(b.a) * R * 0.16, R * 0.74); X.fillStyle = '#fffbe0'; disc(x + Math.cos(b.a) * R * 0.3, y + Math.sin(b.a) * R * 0.3, R * 0.42); });
  if (chance(0.6)) part(b.x - b.vx * 0.05 + rand(-8, 8), b.y - b.vy * 0.05 + rand(-8, 8), rand(-50, 50), rand(-120, -20), 0.4, 8, pick(['#ff9a2e', '#ffe27a', '#f0481c']));
}
function wicOn(e, b) { // 天氣預報:太陽燒、下雨推、閃電跳、下雪凍
  const i = +b.sp[3], p = b.p, x = b.x, y = b.y + 10, am = areaMul(p);
  if (i === 0) { fxAdd({ k: 'spike', x, y: y - 14, r: 74 * am, T: 0.3, s: randi(0, 9), P: slP('fire') }); popX(x, y - 14, 50 * am, 'fire'); hitC(x, y, 62 * am, b.d * 0.6, p, { el: 'fire', kb: 120 }); }
  else if (i === 1) { splatFx(x, y - 14, 0, 74 * am, TAU, 'water', { T: 0.42 }); wetAt([[x, y + 6, 26], [x + 26, y + 14, 15], [x - 28, y + 10, 13]], FLU.water, 0.9); hitC(x, y, 66 * am, b.d * 0.5, p, { kb: 420 }); eachNear(x, y, 66 * am, q => { q.slowT = 1.6; }); sfx('slip', x); }
  else if (i === 2) { chainZap(x, y - 16, p, b.d * 0.62, 3, [e], 230 * am); }
  else { freeze(e, 0.9); shok(x, y - 6, 62 * am, ['#5ab4ff', '#c8f2ff', '#fff'], 0.28, 14); burst(x, y - 14, 12, ['#fff', '#c8f2ff', '#8fe6ff'], 280, 9, 0.5, 0, 200); hitC(x, y, 56 * am, b.d * 0.5, p, { el: 'ice' }); sfx('ice', x); }
}

// 特別的攻擊方式
const PATN = {
  dwave(p, W, x, y, a, tx, ty, d, M, am) { const q = Math.sqrt(am); for (let i = 0; i <= M; i++) { const b = a + (i - M / 2) * 0.34; shoot(p, x + Math.cos(b) * 60, y + Math.sin(b) * 48, b, W.spd, { d, sp: 'dwave', r: 60 * q, pierce: 99, life: W.r / W.spd, L0: W.r / W.spd, kb: 80, main: 1 }); } },
  twin(p, W, x, y, a, tx, ty, d, M, am) { const n = 2 + M, q = Math.sqrt(am), c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 26, b = a + (M ? (i - (n - 1) / 2) * 0.09 : 0); shoot(p, x + c * 24 - s * o, y + s * 20 + c * o, b, W.spd, { d, sp: i % 2 ? 'plasp' : 'plasg', r: W.sz * q, sc: 0.9 * q, life: W.r * 1.2 / W.spd, splash: W.splash * am, kb: W.kb, pierce: p.s.pierce, bounce: p.s.ric || 0, main: 1 }); } sfx('shoot'); fxAdd({ k: 'spike', x: x + c * 34, y: y + s * 28, r: 30, T: 0.12, s: randi(0, 9), P: slP('mint') }); },
  pumpk(p, W, x, y, a, tx, ty, d, M, am) {
    const r = W.splash * am, sc = 0.95 * Math.sqrt(am), hop = (x0, y0, x1, y1, k, L) => lob(x0, y0, x1, y1, k ? 0.34 : 0.42, W.spr, () => {
      popX(x1, y1 - 8, r, 'pump', 1); sfx('b_bomb', x1); hitC(x1, y1, r, d * (k ? 0.65 : 1), p, { np: k ? 1 : 0, kb: W.kb, el: W.el }); if (W.el) for (let i = 0; i < 5; i++) part(x1 + rand(-r, r) * 0.6, y1 + rand(-r, r) * 0.4, 0, -rand(60, 130), 0.5, 9, pick(['#ff8a2a', '#ffe14d']));
      eachNear(x1, y1, r, e => { if (!L.includes(e)) L.push(e); }); const e = k < W.hop && (nearestEnemy(x1, y1, 250, L) || (L.length < 2 && nearestEnemy(x1, y1, 120, []))); if (e) hop(x1, y1 - 12, e.x, e.y, k + 1, L); }, k ? 80 : 110, k ? sc * 0.8 : sc);
    for (let i = 0; i < (W.n2 || 1) + M; i++) hop(x, y, tx + (i ? rand(-100, 100) : 0), ty + 16 + (i ? rand(-80, 80) : 0), 0, []); sfx('shoot');
  },
  wicon(p, W, x, y, a, tx, ty, d, M, am) { const n = (W.n2 || 1) + M, q = Math.sqrt(am); for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * 0.24; p.wiN = ((p.wiN || 0) + 1) % 4; shoot(p, x + Math.cos(b) * 24, y + Math.sin(b) * 18, b, W.spd, { d, sp: 'wic' + p.wiN, r: 15 * q, sc: 0.95 * q, up: 1, life: W.r * 1.2 / W.spd, kb: W.kb, pierce: p.s.pierce, main: 1 }); } sfx('shoot'); },
}, AFT = {
  puff(x, y, a, L) { const c = Math.cos(a), s = Math.sin(a), X1 = x + c * L * 0.92, Y1 = y + s * L * 0.92; fxAdd({ k: 'spike', x: X1, y: Y1, r: 46, T: 0.18, s: randi(0, 9), P: slP('gold') }); for (let i = 0; i < 8; i++) { const q = a + Math.PI + rand(-0.9, 0.9); part(x + c * 10, y + s * 8, Math.cos(q) * rand(60, 240), Math.sin(q) * rand(40, 160) - 60, rand(0.3, 0.5), rand(8, 14), pick(['#fff', '#eef4ff', '#dfe9fa']), 0, -160); } },
  spark(x, y, a, r) { for (let i = 0, n = Q.glow ? 13 : 5; i < n; i++) { const q = a + rand(-1, 1), v = rand(160, 460); part(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.6 + 8, Math.cos(q) * v, Math.sin(q) * v * 0.6 - rand(120, 340), rand(0.3, 0.55), rand(5, 9), pick(['#fff3a0', '#ffb53d', '#ff6a1a', '#fff']), 0, 1100); } fxAdd({ k: 'spike', x: x + Math.cos(a) * r * 0.78, y: y + Math.sin(a) * r * 0.62 + 6, r: 40, T: 0.16, s: randi(0, 9), P: slP('fire') }); },
};
ART_B.bubx = ART_B.bubw;
// ---------- 共用的新特效 ----------
BMP.vio = ['#fff', '#e4f4ff', '#9ad8ff', '#8a6af4', '#4a2ab8'];
const shok = (x, y, r, C, T = 0.42, w = 26) => fxAdd({ k: 'shok', x, y, r, C, T, w, s: rand(0, 9) });
FX3.shok = (f, k) => { // 往外推的震波:邊緣不規則,有厚有薄,快散掉時斷成一段一段尖尖的弧
  const u = 1 - k, q = f.r * (0.12 + 0.88 * (1 - (1 - u) ** 2.4)), n = flN(q), t = f.T - f.t, E = flE(n, q, 0.05 + 0.06 * u, t * 2, f.s), th = f.w * k ** 0.7, H = E.map((v, i) => { const z = i / n * TAU; return Math.min(v, Math.max(0, th * (0.7 + 0.42 * Math.sin(z * 3 + f.s) + 0.3 * Math.sin(z * 7 - f.s * 2) - Math.max(0, u - 0.45) * 1.7))); }), i0 = H.findIndex(v => v < 0.6), cx = f.x * ART + WTX, cy = f.y * ART + WTY;
  wbuf(1, () => { [[0, 1], [0.12, 0.62], [0.24, 0.26]].forEach(([o, m], l) => { if (i0 < 0) { const A = E.map((v, i) => v - o * H[i]); flBand(f.x, f.y, A, A.map((v, i) => v - m * H[i]), f.C[l]); return; } wPix(); const at = (i, d) => { const a = i % n * TAU / n, r = (E[i % n] - d * H[i % n]) * ART; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8]; }; for (let i = i0; i < i0 + n; i++) { if (H[i % n] < 0.6) continue; let e = i; while (e < i0 + n && H[e % n] >= 0.6) e++; const P = []; for (let c = i - 1; c <= e; c++) P.push(...at(c, o)); for (let c = e; c >= i - 1; c--) P.push(...at(c, o + m)); ppoly(P, f.C[l]); i = e; } wBase(); }); });
};
const skyY = (y, h, m) => Math.min(y - h * 0.55, Math.max(y - h, G.cam.y - VH / 2 / G.cam.z + m)); // 掛在天上的東西不要超出畫面,但一定要在敵人上面
const RUNE6 = [[-2, -3, 1, 7, 1, -3, 1, 7, -1, 0, 2, 1], [0, -3, 1, 7, -2, -1, 5, 1, -1, 2, 3, 1], [-2, -3, 5, 1, -2, 3, 5, 1, 0, -2, 1, 5], [-2, -2, 1, 5, -1, -3, 3, 1, 2, -2, 1, 2, -1, 0, 3, 1]]; // 看不懂的符文(小方塊拼的)
function sigil(x, y, R, t, g, C, N, spin = 1) { // 法陣:粗的雙層外圈、中間夾符文、星形、節點
  const S = 0.8, P = (a, r) => [x + Math.cos(a) * r, y + Math.sin(a) * r * S], low = Q === FXL[0], m = low ? 32 : 56, ring = (r, w, c, rot, k = g) => { const L = []; for (let i = 0; i <= m * k; i++) L.push(...P(i / m * TAU + rot, r)); if (L.length > 4) pline(L, c, w); }, F = r => new Float32Array(36).fill(r), a0 = -1.57 + t * 0.32 * spin, a1 = -1.57 - t * 0.5 * spin, ri = R * 0.8;
  wbuf((C.k || 0.34) * g, () => flBand(x, y, F(R * g), F(ri * g), C.f)); wbuf(0.3 * g, () => flBand(x, y, F(ri * g), null, C.g));
  wbuf(1, () => { ring(R, 6, C.d, a0); ring(R, 3, C.a, a0); ring(ri, 4, C.d, -a0); ring(ri, 2, C.a, -a0); ring(R * 0.3, 4, C.d, a0); ring(R * 0.3, 2, C.b, a0);
    const L = N === 5 ? [[0, 2, 4, 1, 3, 0]] : [[0, 2, 4, 0], [1, 3, 5, 1]], V = i => P(a1 + i * TAU / N, ri); for (const [w, c] of [[5, C.d], [2, C.b]]) for (const q of L) { const n = (q.length - 1) * g, O = V(q[0]); for (let i = 0; i < n; i++) { const A = V(q[i]), B = V(q[i + 1]), k = Math.min(1, n - i); O.push(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k); } pline(O, c, w); }
    for (let i = 0; i < N; i++) if (g > 0.6) { const [a, b] = V(i), k = 12 * Math.min(1, (g - 0.6) * 4); pel(a, b, k + 3, k * 0.86 + 3, C.d); pel(a, b, k, k * 0.86, C.b); pel(a, b, k * 0.45, k * 0.4, '#fff'); }
    wPix(); X.fillStyle = C.c; X.globalAlpha = 1; for (let i = 0; i < 14; i++) { if (i / 14 > g) break; const [a, b] = P(a0 + (i + 0.5) * TAU / 14, R * 0.9), u = Math.round(a * ART + WTX), v = Math.round(b * ART + WTY), r = RUNE6[i % 4]; for (let j = 0; j < r.length; j += 4) X.fillRect(u + r[j], v + r[j + 1], r[j + 2], r[j + 3]); } wBase(); });
}
function iceBreak(x, y, s) { fxAdd({ k: 'icebr', x, y, sc: s, T: 0.62, s: randi(0, 99) }); fxAdd({ k: 'spike', x, y: y - 26 * s, r: 64 * s, T: 0.16, s: randi(0, 9), P: slP('ice') }); }
FX3.icebr = (f, k) => { // 冰塊碎成一片一片往外噴
  const t = f.T - f.t, n = Q === FXL[0] ? 6 : 11; wPix(); X.globalAlpha = 1; for (let i = 0; i < n; i++) { const h = hash(f.s, i), a = -0.4 - 2.4 * (i + 0.5) / n + (h - 0.5) * 0.5, v = (190 + 260 * hash(f.s, i, 2)) * f.sc, x = (f.x + Math.cos(a) * v * t) * ART + WTX, y = (f.y - 22 * f.sc + Math.sin(a) * v * t + 900 * t * t * 0.62) * ART + WTY, R = (4 + 4.5 * hash(f.s, i, 3)) * Math.min(1, k * 3) * f.sc ** 0.5, r = h * 9 + t * (h - 0.5) * 22, c = Math.cos(r), q = Math.sin(r), P = (z, l) => [x + c * z - q * l, y + q * z + c * l]; if (R < 1.2) continue; ppoly([...P(-R - 1, 0), ...P(-R * 0.2, -R * 0.6 - 1), ...P(R + 1.4, -R * 0.1), ...P(R * 0.1, R * 0.62 + 1)], '#2f7fe0'); ppoly([...P(-R, 0), ...P(-R * 0.2, -R * 0.6), ...P(R, -R * 0.1), ...P(R * 0.1, R * 0.62)], '#8fe0ff'); ppoly([...P(-R, 0), ...P(-R * 0.2, -R * 0.6), ...P(R, -R * 0.1)], '#e4faff'); } wBase();
};
const JELC = [['#6a2a9a', '#e07af0', '#ffb8f4'], ['#1f6ab0', '#4ac8f0', '#b8f6ff'], ['#4a35b0', '#8f7af8', '#d8ccff'], ['#a83a7a', '#ff8ac0', '#ffd8ec']];
function drawJelly(x, y, t, s, i, zp) { // 水母:傘一縮一放,觸手飄來飄去
  const C = JELC[i % 4], pu = Math.sin(t * 5), W = 36 * s * (1 + 0.12 * pu), H = 34 * s * (1 - 0.12 * pu), X0 = x * ART + WTX, Y0 = y * ART + WTY, w = W * ART, h = H * ART, dome = (k, o) => { const P = []; for (let j = 0; j <= 12; j++) { const a = Math.PI + j / 12 * Math.PI; P.push(X0 + Math.cos(a) * w * k, Y0 + o + Math.sin(a) * h * k); } for (let j = 4; j >= 0; j--) P.push(X0 + (j / 4 * 2 - 1) * w * k * 0.92, Y0 + o + (j % 2 ? 1 : 3.4) * k); return P; };
  wbuf(1, () => { for (let j = 0; j < 6; j++) { const q = (j / 5 * 2 - 1) * 0.76, L = (58 + 22 * hash(i, j)) * s, P = []; for (let m = 0; m <= 6; m++) { const v = m / 6; P.push(x + q * W * (1 - v * 0.2) + Math.sin(t * 4 - m * 0.9 + j * 1.3 + i) * 9 * v * s, y + v * L); } ribbon(P, u => Math.max(0.5, 2 * (1 - u * 0.7)), C[0]); ribbon(P, u => Math.max(0.3, 1.1 * (1 - u * 0.8)), zp > 0 ? '#fff' : j % 2 ? C[2] : C[1]); } });
  wPix(); X.globalAlpha = 1; ppoly(dome(1.1, 0.8), C[0]); ppoly(dome(0.96, 0), C[1]); ppoly(dome(0.62, -h * 0.12), zp > 0 ? '#fff' : C[2]); X.fillStyle = '#fff'; X.fillRect(Math.round(X0 - w * 0.5), Math.round(Y0 - h * 0.62), 3, 2); X.fillRect(Math.round(X0 - w * 0.58), Math.round(Y0 - h * 0.4), 1, 2); X.fillStyle = C[0]; for (const q of [-0.3, 0.3]) X.fillRect(Math.round(X0 + q * w) - 1, Math.round(Y0 - h * 0.34), 2, 3); wBase();
}
Object.assign(LTC, { potb: ['#e0ff9a', '#6fcf3a'], potb2: ['#f0d8ff', '#a45cf4'], potb3: ['#ffe27a', '#ff8a2a'], wpump: ['#ffe27a', '#ff8a2a'] });
FX3.yarn = (f, k) => { // 毛線球炸開:一條一條捲捲的毛線飛出去
  const u = 1 - k, R = f.r * (1 - (1 - u) ** 2.2), L = R * (0.75 - 0.5 * u), P = [], c = Math.cos(f.a), s = Math.sin(f.a); for (let i = 0; i <= 14; i++) { const v = i / 14, d = R - L * v, w = Math.sin(v * 9 + f.s) * 11 * (0.4 + u), h = Math.sin(Math.min(1, d / f.r) * Math.PI) * 46; P.push(f.x + c * d - s * w, f.y + (s * d + c * w) * 0.8 - h); } const g = Math.min(1, k * 3); ribbon(P, v => Math.max(0.6, 2.1 * g * (1 - v * 0.6)), YARN[2]); ribbon(P, v => Math.max(0.4, 1.2 * g * (1 - v * 0.7)), YARN[Math.round(f.s) % 2]);
};
