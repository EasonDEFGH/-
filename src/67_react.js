// ---------- 屬性反應:火、冰、水、雷、毒,兩種碰在同一隻怪身上就起反應 ----------
// 每隻怪頭上最多記一種屬性(e.rxk),4 秒內碰到另一種就反應掉,然後要等一下才會再有。靠在一起的怪會算成同一次大反應
const RXI = { fire: 'efire', ice: 'ice', poison: 'epoi', thunder: 'ethun', water: 'wdrp' }, RXS = { fire: 0.62, ice: 0.42, poison: 0.62, thunder: 0.6, water: 0.7 };
// 水的招式(打中會變慢,所以本來是用冰的效果算):頭上記成水。寫 0 的就是沒有屬性
const RXK = { rx: 0 }; for (const k of 's_wave s_geyz s_wfall s_fount s_dchrg s_clam s_h_fireman s_h_fisher s_h_boba s_f_thwav u_fisher u_fireman u_mermaid u_boba'.split(' ')) RXK[k] = 'water';
const RXW = { priest: 1, fireman: 1, mermaid: 1, fisher: 1, boba: 1 }; // 普通攻擊就是水的角色
const rxPair = (a, b) => { const o = 'fire ice water thunder poison'.split(' '); return o.indexOf(a) < o.indexOf(b) ? a + b : b + a; };
const rxA = p => p.s.atk * (1 + p.s.skd / 100) * (1 + (p.s.fire + p.s.ice + p.s.thunder + p.s.poison) / 300);
function rxMark(e, p, o) { // 打中的時候叫一次
  if (e.still || !p || e.rxC > G.t) return; let k = o.rk || RXK[SCX]; if (k === 0) return; const s = p.s;
  if (!k && p.rl.prism && !o.np && !o.dot) k = PRSM[(p.prN || 0) % 4]; if (!k) { k = !o.np && (!SCX || SCX[0] === 'w') && RXW[p.h] ? 'water' : o.el; if (!k) { const t = s.fire + s.ice + s.thunder + s.poison; if (!t || !chance(Math.min(0.2, t / 500))) return; k = weighted(['fire', 'ice', 'thunder', 'poison'], q => s[q]); } } // 裝備和詞條給的屬性:偶爾才有
  rxPut(e, k, p);
}
function rxPut(e, k, p) {
  if (!RXI[k] || e.still || e.rxC > G.t) return; if (!(e.rxT > G.t)) { if (e.dead || e.hp <= 0) return; e.rxk = k; e.rxT = G.t + 4; e.rx0 = G.t; return; }
  if (e.rxk === k) { e.rxT = G.t + 4; return; } if (p.rxC > G.t) return; p.rxC = G.t + 0.45;
  const a = e.rxk, L = []; for (const q of G.en) if (!q.dead && !q.still && (q === e || q.rxT > G.t && !(q.rxC > G.t) && dist(q, e) < 190)) L.push(q); // 旁邊也有的一起反應
  for (const q of L) { q.rxT = 0; q.rx2 = [q.rxk || a, k, G.t]; q.rxC = G.t + (q.boss ? 2.6 : 1.5); }
  let x = e.x, y = e.y; if (L.length > 1) { x = y = 0; for (const q of L) { x += q.x / L.length; y += q.y / L.length; } } inSnd('rx', () => later(0.13, () => { if (G.players.includes(p)) RXN[rxPair(a, k)](p, x, y, rxA(p), L, areaMul(p)); }));
}
const rxHit = (x, y, r, d, p, o) => eachNear(x, y - 8, r, e => { hitEnemy(e, d, p, Object.assign({ np: 1, a: Math.atan2(e.y - y, e.x - x) }, o)); }), rxBig = n => { if (n > 2) { shake(5); hitstop(0.045, 0.04); } };
// 一團一團往外滾、往上飄、慢慢縮掉的雲
const PUFP = { steam: ['#ffffff', '#f4fcff', '#d6f0fb', '#a9d6ec', '#7fb6d4'], gas: ['#f4ffc8', '#d2f57a', '#96dd3e', '#5fb32c', '#37801f'], dark: ['#f0dcff', '#c08aff', '#8a48e0', '#5a2aa8', '#34176e'], snow: ['#ffffff', '#eefaff', '#cfeefb', '#9ed4ee', '#6fb0d8'], pink: ['#ffffff', '#ffe6f2', '#ffc0dc', '#f58ab8', '#c4588c'], sand: ['#fffbe8', '#fff0c0', '#f0d48a', '#cfa75a', '#9a7436'] };
FX3.puff6 = (f, k) => {
  const u = 1 - k, L = [], n = Math.round((f.n || 24) * (Q === FXL[0] ? 0.55 : 1)), hd = f.hd ?? 0.3, P = PUFP[f.c]; for (let i = 0; i < n; i++) { const h = hash(i, f.s), h2 = hash(i, f.s, 2), a = i * TAU / n + h, d = f.r * (0.16 + 0.62 * (1 - pw(1 - u, 2.2))) * (0.25 + 0.75 * h2), g = Math.min(1, u * 7) * Math.max(0, 1 - pw(clamp((u - hd) / (0.92 - hd), 0, 1), 1.2)); L.push([f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 - u * f.r * (f.up ?? 0.8) * h - f.r * 0.12, f.r * 0.24 * (0.6 + 0.7 * h) * g, hash(i, f.s, 3)]); }
  L.sort((a, b) => a[1] - b[1]); wbuf(1, () => { for (const [x, y, r] of L) if (r > 3) pel(x, y, r + 2.6, r * 0.94 + 2.6, P[4]); for (const [x, y, r, h] of L) if (r > 3) pel(x, y, r, r * 0.94, h > 0.5 ? P[2] : P[3]); for (const [x, y, r, h] of L) if (r > 5) pel(x - r * 0.1, y - r * 0.15, r * 0.84, r * 0.76, h > 0.5 ? P[1] : P[2]); for (const [x, y, r] of L) if (r > 8) pel(x - r * 0.22, y - r * 0.34, r * 0.48, r * 0.38, P[0]); });
};
const puff6 = (x, y, r, c, T = 1.1, o) => fxAdd(Object.assign({ k: 'puff6', x, y, r, c, T, s: randi(0, 99) }, o));
const jagP = (x, y, x2, y2) => { const P = [], n = 7; for (let i = 0; i <= n; i++) { const u = i / n, w = i && i < n ? rand(-15, 15) : 0; P.push(x + (x2 - x) * u + w, y + (y2 - y) * u + w); } return P; };
const rxOk = L => L.filter(e => !e.dead);
const RXN = {
  fireice(p, x, y, A, L, am) { rxSteam(p, x, y, A, L, am, 1); },
  firewater(p, x, y, A, L, am) { rxSteam(p, x, y, A, L, am, 0); },
  // 毒 + 火:毒氣被點著,一隻接一隻連著炸
  firepoison(p, x, y, A, L, am) {
    const V = rxOk(L).concat(G.en.filter(e => !e.dead && !e.still && !L.includes(e) && Math.hypot(e.x - x, e.y - y) < 230 * am)).slice(0, 6), P = V.map(e => [e.x, e.y]); vfx(() => puff6(x, y, 150 * am, 'gas', 0.7, { up: 0.12, hd: 0.5, n: 16 })); sfx('k_gas', x);
    P.forEach(([u, v], i) => later(0.12 + i * 0.085, () => { popX(u, v - 6, 88 * am, 'green', i % 2); rxHit(u, v, 82 * am, A * 0.8, p, { kb: 160 }); })); later(0.2 + P.length * 0.085, () => { popX(x, y, 150 * am, 'green'); rxHit(x, y, 160 * am, A * 1.7, p, { kb: 420, stun: 0.4 }); rxBig(P.length); });
  },
  // 火 + 雷:電漿爆炸
  firethunder(p, x, y, A, L, am) {
    const r = 172 * am; sfx('b_zap', x); popX(x, y, r * 0.86, 'vio'); pfx('plasx', x, y - 20, 1.7 * am); vfx(() => { shok(x, y, r * 1.2, ['#fff', '#c9a0ff', '#6a5aff'], 0.4, 20); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + rand(0, 1); fxAdd({ k: 'zap', x, y: y - 14, P: jagP(x, y - 14, x + Math.cos(a) * r, y - 14 + Math.sin(a) * r * 0.8), T: 0.24 }); } }); rxHit(x, y, r, A * 3, p, { kb: 420, stun: 0.45 }); rxBig(L.length);
  },
  // 水 + 冰:整群凍成冰塊,再一起碎掉
  icewater(p, x, y, A, L, am) {
    const V = rxOk(L).concat(G.en.filter(e => !e.dead && !e.still && !L.includes(e) && Math.hypot(e.x - x, e.y - y) < 175 * am)).slice(0, 14); sfx('k_frost', x); shok(x, y, 200 * am, ['#fff', '#c8f2ff', '#6fc8ff'], 0.42, 18);
    for (const e of V) { if (e.boss) { e.slowT = Math.max(e.slowT || 0, 1.6); continue; } e.rxi = G.t; e.rxj = G.t + 1.05; e.stunT = Math.max(e.stunT || 0, 1.05); vfx(() => spk5(e.x, e.y - e.h * 0.4, 54, 'ice')); }
    later(1.05, () => { const W = rxOk(V); sfx('t_icecof', x); W.forEach((e, i) => { e.rxj = 0; if (i < 8) vfx(() => iceBreak(e.x, e.y - 4, clamp(e.h / 60, 0.8, 1.6))); hitEnemy(e, A * 3, p, { np: 1, a: Math.atan2(e.y - y, e.x - x), kb: 300 }); }); if (W.length) { popX(x, y, 125 * am, 'snow', 1); rxBig(W.length); } });
  },
  // 冰 + 雷:冰晶往四面八方射出去
  icethunder(p, x, y, A, L, am) { rxShard(p, x, y, A, L, am, 'icesp', 'ice'); },
  icepoison(p, x, y, A, L, am) { rxShard(p, x, y, A, L, am, 'icesg', 'mint', 1); },
  // 水 + 雷:濕的怪會傳電,電到一整群
  waterthunder(p, x, y, A, L, am) {
    const R = 300 * am, V = rxOk(L).concat(G.en.filter(e => !e.dead && !e.still && !L.includes(e) && Math.hypot(e.x - x, e.y - y) < R)).slice(0, 9); sfx('b_zap', x); shake(4);
    vfx(() => { fxAdd({ k: 'gbolt', x, y, y0: G.cam.y - VH / 2 / G.cam.z - 40, lean: 50, w: 34, br: 4, P: ['#ffffff', '#f0fbff', '#9fe4ff', '#4aa8ff', '#2f5fd8'], s: randi(0, 99), T: 0.34 }); splatFx(x, y, 0, 120 * am, TAU, 'water', { T: 0.5, dry: 1 }); });
    for (let k = 0; k < 5; k++) later(k * 0.15, () => { const W = rxOk(V); if (!W.length) return; if (k % 2) sfx('zap', x); W.forEach((e, i) => { const o = W[(i + 1 + k) % W.length]; if (i < 7) vfx(() => { if (o !== e) fxAdd({ k: 'zap', x: e.x, y: e.y, P: jagP(e.x, e.y - e.h * 0.4, o.x, o.y - o.h * 0.4), T: 0.18 }); else fxAdd({ k: 'arcx', x: e.x, y: e.y, r: e.r * 1.5, T: 0.26, s: randi(0, 99) }); }); hitEnemy(e, A * 0.62, p, { np: 1, nc: 1, stun: 0.24 }); }); });
  },
  // 水 + 毒:變成一灘毒水,踩在上面一直受傷又走不快
  waterpoison(p, x, y, A, L, am) {
    const r = 138 * am, T = 3.4, s = (x * 7 + y * 3) % 9; sfx('b_goo', x); vfx(() => { splatFx(x, y - 4, 0, r * 1.15, TAU, 'goo5', { T: 0.5, dry: 1 }); }); rxHit(x, y, r, A, p, { kb: 60 });
    zone({ x, y, r, T, k: 'rxp', p, iv: 0.4, big: r * 1.4, up(z, hit) { if (hit && z.t > 0.2) eachNear(x, y - 6, r, e => { e.slowT = Math.max(e.slowT || 0, 0.6); hitEnemy(e, A * 0.36, p, { np: 1, nc: 1 }); }); if (c60(0.16)) part(x + rand(-r, r) * 0.7, y + rand(-r, r) * 0.45, 0, -46, 0.6, 7, pick(['#d2f57a', '#8ff0c0'])); }, dr(z) {
      const g = ease_(Math.min(1, z.t * 5)) * (1 - pw(clamp((z.t - T + 0.7) / 0.7, 0, 1), 2)), R = r * g, t = z.t * 1.4; if (R < 8) return; const n = flN(R); wbuf(0.9, () => { flBand(x, y, flE(n, R + 5, 0.09, t, s), null, '#e4ffc4'); flBand(x, y, flE(n, R, 0.09, t, s), null, '#1f8a78'); flBand(x, y, flE(n, R * 0.82, 0.12, t * 1.2, s + 2), null, '#34b08c'); flBand(x, y, flE(n, R * 0.5, 0.16, t * 1.4, s + 5), null, '#7ee08a'); flLine(x, y, flE(n, R * 0.68, 0.12, t, s + 3), '#d8ffa8', 1, s + t, 0.2);
        for (let i = 0; i < 6; i++) { const q = (z.t * 0.9 + hash(i, 3)) % 1, a = hash(i, 7) * TAU, d = R * 0.7 * hash(i, 9), b = 3 + 5 * Math.sin(q * Math.PI) * (0.6 + 0.6 * hash(i, 11)); if (q < 0.9) pel(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, b, b * 0.8, '#c4f58a', '#2f7a44', 1); } }); } });
  },
  // 雷 + 毒:電流把毒帶到旁邊每一隻身上
  thunderpoison(p, x, y, A, L, am) {
    const V = rxOk(L).concat(G.en.filter(e => !e.dead && !e.still && !L.includes(e) && Math.hypot(e.x - x, e.y - y) < 330 * am)).slice(0, 12); sfx('zap', x); vfx(() => { spk5(x, y - 20, 110, 'green'); shok(x, y, 170 * am, ['#fff', '#d2f57a', '#5fb32c'], 0.36, 16); });
    V.forEach((e, i) => later(i * 0.035, () => { if (e.dead) return; const o = i ? V[i - 1] : { x, y, h: 40 }; vfx(() => { fxAdd({ k: 'zap', x: o.x, y: o.y, P: jagP(o.x, o.y - o.h * 0.4, e.x, e.y - e.h * 0.4), T: 0.26, C: ['#5fb32c', '#d2f57a', '#fff'] }); if (i < 8) puff6(e.x, e.y - e.h * 0.3, 44, 'gas', 0.6, { n: 8 }); }); hitEnemy(e, A * 1.1, p, { np: 1, nc: 1, stun: 0.2 }); e.poi = Math.max(e.poi || 0, A * 0.5); e.poiT = 4; e.dotP = p; }));
  },
};
function rxSteam(p, x, y, A, L, am, ice) { // 火 + 冰、火 + 水:一大團熱蒸氣炸開,把整群彈飛
  const r = (ice ? 185 : 165) * am; sfx('k_geyz', x); sfx('b_bomb', x); if (ice) vfx(() => { for (const e of rxOk(L).slice(0, 5)) iceBreak(e.x, e.y - 4, 0.7); }); vfx(() => { puff6(x, y, r, 'steam', 1.05, { hd: 0.32 }); fxAdd({ k: 'spike', x, y: y - 20, r: r * 0.8, T: 0.18, s: randi(0, 9), P: slP('snow') }); shok(x, y, r * 1.05, ['#fff', '#cdefff', '#8fd8ff'], 0.45, 22); if (nCr() < 6) craterAt(x, y + 6, 66 * am, 1); }); rxHit(x, y, r, A * 2.7, p, { kb: 780, stun: 0.6 }); rxBig(L.length);
}
function rxShard(p, x, y, A, L, am, sp, c, po) { // 冰 + 雷、冰 + 毒:炸成一圈冰晶
  const n = 12; sfx('t_icecof', x); vfx(() => { iceBreak(x, y - 6, 1.2); spk5(x, y - 20, 120 * am, c === 'mint' ? 'green' : 'ice'); shok(x, y, 130 * am, po ? ['#fff', '#c4ffb0', '#4ac85a'] : ['#fff', '#c8f2ff', '#6fc8ff'], 0.34, 14); if (po) puff6(x, y, 80 * am, 'gas', 0.7, { n: 12 }); }); rxHit(x, y, 105 * am, A * 1.5, p, { kb: 160, stun: 0.3 });
  for (let i = 0; i < n; i++) shoot(p, x, y - 18, (i + 0.5) * TAU / n, 640, { d: A * 0.85, sp, r: 13, pierce: 3, life: 0.55 * am, kb: 80, sc: 1, on: po ? e => { e.poi = Math.max(e.poi || 0, A * 0.4); e.poiT = 4; e.dotP = p; } : null });
}
// 頭上的屬性圖示:剛出現時彈一下。要反應的那一瞬間兩個圖示撞在一起。凍住的怪外面包一層冰
function rxDraw(e) {
  const fl = e.fly && !e.boss ? 14 : 0, y0 = e.y - (e.z || 0) - e.h - fl - (e.boss ? 26 : e.elite ? 78 : 44), I = (k, x, s) => ds(k === 'ice' ? icon('ice') : bspr(RXI[k]), x, y0 - Math.sin(G.t * 5 + e.x) * 2, RXS[k] * s);
  if (e.rxj > G.t) { const g = Math.min(1, (G.t - e.rxi) * 9), s = Math.max(e.h / 78, 0.62); X.globalAlpha = 0.82; ds(bspr('icebk'), e.x, e.y - (e.z || 0) - e.h * 0.46, s, s * g); X.globalAlpha = 1; }
  if (e.rx2) { const u = (G.t - e.rx2[2]) / 0.13; if (u < 1) { const o = 17 * (1 - u) + 3; I(e.rx2[0], e.x - o, 1.15); I(e.rx2[1], e.x + o, 1.15); return; } }
  if (e.rxT > G.t) { const u = clamp((G.t - e.rx0) * 6, 0, 1), l = e.rxT - G.t; if (l < 0.6 && Math.sin(G.t * 26) > 0.2) return; I(e.rxk, e.x, Math.max(0.1, u + 0.7 * Math.sin(u * Math.PI))); }
}
