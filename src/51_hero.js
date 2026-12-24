// ---------- 新的攻擊方式 ----------
const CONEC = { foam: ['#a8d8f0', '#e4f6ff', '#fff'], flash: ['#ffe27a', '#fff3b0', '#fff'], water: ['#4ac0ff', '#c4f0ff', '#fff'], fire: ['#ff7a1a', '#ffb53d', '#ffe14d'] };
function fireOwn(p, W, o, x, y, a, tx, ty, d, M, am) {
  if (W.pat === 'cone') { // 扇形潑灑
    const r = W.r * am, arc = Math.min(TAU, W.arc * (1 + M * 0.22)), C = CONEC[W.c]; fxAdd({ k: 'cone', x, y, a, r, arc, T: W.c === 'flash' ? 0.26 : 0.36, c: C, puff: W.c === 'flash' ? 0 : W.cd < 0.3 ? 7 : 12 });
    for (let i = 0, n = (Q.glow ? 22 : 9) * Math.min(1, W.cd * 3); i < n; i++) { const q = a + rand(-arc, arc) / 2, v = r * rand(2.2, 4); part(x + Math.cos(q) * 22, y + Math.sin(q) * 18, Math.cos(q) * v, Math.sin(q) * v - 30, rand(0.2, 0.34), rand(5, 10), pick(C), 0, 260); }
    eachNear(x, y, r, e => { const q = Math.atan2(e.y - e.h * 0.35 - y, e.x - x); if (Math.abs(angDiff(a, q)) < arc / 2 + 0.2 || Math.hypot(e.x - x, e.y - y) < e.r + 18) hitEnemy(e, d, p, { a: q, kb: W.kb, el: W.el, stun: W.stun }); });
    for (const q of [0.4, 0.8]) hitProps(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, r * 0.25, p); if (W.cd > 0.3 || (p.coN = (p.coN || 0) + 1) % 4 === 1) sfx(W.c === 'fire' ? 'fire' : W.c === 'flash' ? 'zap' : 'slip'); if (W.c === 'flash' && Q.glow) burst(x + Math.cos(a) * 24, y + Math.sin(a) * 18, 1, '#fff3b0', 0, 60, 0.15, 1);
  } else if (W.pat === 'stream') { // 水管
    { const u = G.t - (p.hsT || -9); p.hsA = u > 0.35 ? a : p.hsA + angDiff(p.hsA, a) * (1 - Math.exp(-u * 8)); p.hsT = G.t; }
    for (let i = 0; i <= M; i++) { const b = a + (i - M / 2) * 0.24, cs = Math.cos(b), sn = Math.sin(b); let L = 20; while (L < W.r * am && !solidPx(x + cs * L, y + sn * L + 12)) L += 20; const w = W.w * Math.sqrt(am); fxAdd({ k: 'hose', x: x + cs * 30, y: y + sn * 22, a: b, b: clamp(angDiff(a, p.hsA), -0.95, 0.95), r: L - 24, w, T: 0.085 });
      eachNear(x + cs * L / 2, y + sn * L / 2, L / 2 + 20, e => { const dx = e.x - x, dy = e.y - e.h * 0.35 - y, u = dx * cs + dy * sn; if (u > -8 && u < L + e.r && Math.abs(-dx * sn + dy * cs) < w / 2 + e.r) hitEnemy(e, d, p, { a: b, kb: W.kb, el: W.el, np: 1 }); });
      for (let k = 0; k < 2; k++) part(x + cs * L, y + sn * L, rand(-150, 150), rand(-170, 20), 0.3, rand(5, 9), pick(CONEC.water), 0, 400); hitProps(x + cs * L, y + sn * L, 16, p); hitProps(x + cs * L * 0.5, y + sn * L * 0.5, 16, p); }
    if (((p.hoseN = (p.hoseN || 0) + 1) % 5) === 1) sfx('slip');
  } else if (W.pat === 'hook') { // 釣竿:鉤住再拉過來
    const hit = []; for (let i = 0; i < (W.n2 || 1) + M; i++) { const e = nearestEnemy(x, y, W.r * am, hit); if (!e) break; hit.push(e); const q = Math.atan2(y - (e.y - e.h * 0.35), x - e.x), D = Math.hypot(e.x - x, e.y - y); fxAdd({ k: 'hook', e, o, T: 0.26 }); hitEnemy(e, d, p, { a: q, kb: e.boss ? 0 : Math.min(1100, D * 5.5), stun: 0.45 }); }
    if (!hit.length) { fxAdd({ k: 'hook', e: { x: tx, y: ty, h: 0 }, o, T: 0.26 }); hitProps(tx, ty, 14, p); } sfx('swing');
  } else if (W.pat === 'nova') { const r = W.r * am * (1 + M * 0.12); novaFx(o.x, o.y - 12, r, '#ff5ab0'); eachNear(o.x, o.y - 12, r, e => { hitEnemy(e, d, p, { a: angTo(o, e), kb: W.kb, stun: W.stun }); }); hitProps(o.x, o.y, r * 0.7, p); sfx('boom'); }
}
function novaFx(x, y, r, c) { ringFx(x, y, r, c, 0.34, 12); ringFx(x, y, r * 0.7, '#fff', 0.26, 6); }
function netFall(x, y, r, d, p) { fxAdd({ k: 'net', x, y, r, T: 0.8 }); eachNear(x, y, r, e => { hitEnemy(e, d, p, { np: 1, a: Math.atan2(y - e.y, x - e.x), kb: e.boss ? 0 : Math.hypot(e.x - x, e.y - y) * 5, stun: 1.1 }); }); hitProps(x, y, r * 0.7, p); sfx('crate'); }
function splashFx(x, y, r, nw) { if (!nw) waterRing(x, y, r * 0.15, r, clamp(r * 0.2, 16, 46), 0.55 + r / 500); burst(x, y - 10, 34, ['#2f8fe0', '#6fd0ff', '#c4f0ff', '#fff'], 520, 12, 0.8); sfx('boom'); }
function acidBurst(x, y, r, d, p) { gooFx(x, y, r / 118); eachNear(x, y, r, e => { hitEnemy(e, d, p, { np: 1, el: 'poison', a: Math.atan2(e.y - y, e.x - x), kb: 160 }); }); zone({ x, y, r, T: 2.6, k: 'poison', d: d * 0.5, p }); }
// 副武器:自己浮在旁邊,自動攻擊
function sideAttack(p, dt, on, aimed, tx, ty, man) {
  const W = p.W2, S = p.side; if (!W) return; if (S.swT > 0) S.swT -= dt; p.cd2 = (p.cd2 == null ? 0.8 : p.cd2) - dt; if (!on || p.air > 0) return;
  const melee = W.k === '近戰', R = W.r * areaMul(p) + (melee ? 24 : 0), e = aimed ? null : G.en.length ? nearestEnemy(p.x, p.y - 20, R) : null; if (!aimed && !e) return; const x = aimed ? tx : e.x, y = aimed ? ty : e.y - e.h * 0.4; S.aim = Math.atan2(y - (p.y - 22), x - p.x);
  if (p.cd2 > 0) return; p.cd2 = W.cd * 1.35 / (1 + p.s.aspd / 100); fire(p, W, S, x, y, SIDE * (1 + (p.pas && p.pas.sidek || 0) * 0.3 + (p.s.tr.sides || 0) * 0.25 + p.s.sided / 100) * (man ? 1.2 : 1) * (1 + p.s.basic / 100));
}
function drawOwnFx(f, k) { // 畫新的攻擊特效(k:剩下的時間比例)
  if (f.k === 'cone' && f.puff) { const u = 1 - k, fire = f.c === CONEC.fire; f.sd = f.sd || rand(1, 999) | 0; X.globalAlpha = Math.min(1, k * 2.6); // 一團一團噴出去,越遠越大,左上亮、右下暗
    for (let i = 0; i < f.puff; i++) { const q = f.a + (f.arc > 6 ? (i + hash(i, f.sd) * 0.6) / f.puff * TAU : ((i + hash(i, f.sd)) / f.puff - 0.5) * f.arc), s = f.r * (0.5 + hash(i, f.sd, 2) * 0.5) * Math.sqrt(u), R = (6 + u * f.r * 0.13) * (0.75 + hash(i, f.sd, 3) * 0.5) * (k < 0.35 ? k / 0.35 : 1), x = f.x + Math.cos(q) * s, y = f.y + Math.sin(q) * s; pel(x + 2, y + 3, R, R * 0.9, fire && u > 0.6 ? '#c9381a' : f.c[0]); pel(x, y, R * 0.8, R * 0.72, f.c[1]); pel(x - R * 0.25, y - R * 0.28, R * 0.42, R * 0.36, f.c[2]); } X.globalAlpha = 1; return; }
  if (f.k === 'cone') { const u = 1 - k, r1 = f.r * Math.min(1, u * 2.1), r0 = f.r * Math.max(0, u * 1.7 - 0.7); X.translate(f.x, f.y); for (let i = 0; i < 3; i++) { const h = f.arc / 2 * (1 - i * 0.24), A = r1 * (1 - i * 0.1); X.globalAlpha = 0.75 * Math.min(1, k * 2.2); X.fillStyle = f.c[i]; X.beginPath(); X.arc(0, 0, A, f.a - h, f.a + h); X.arc(0, 0, Math.min(r0 + i * 8, A), f.a + h, f.a - h, true); X.closePath(); X.fill(); } }
  else if (f.k === 'hook') { const o = f.o, x0 = o.x, y0 = o.y - 30, u = k > 0.6 ? (1 - k) / 0.4 : 1, x1 = lerp(x0, f.e.x, u), y1 = lerp(y0, f.e.y - f.e.h * 0.35, u); X.globalAlpha = 1; pline([x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + 12 * (1 - u), x1, y1], '#fff', 1); prect(x1 - 4, y1 - 4, 8, 8, '#e8323e', OUT); }
  else if (f.k === 'net') { X.globalAlpha = Math.min(1, k * 2); const s = f.r / 27 * Math.min(1, (1 - k) * 6 + 0.3); ds(bspr('netb'), f.x, f.y - 14, s, s * 0.8); }
  else if (f.k === 'holy') drawHoly(f.x, f.y, f.w, k, f.t);
  else if (f.k === 'pop') { const u = 1 - k; X.globalAlpha = Math.min(1, k * 3); ds(bspr(f.sp), f.x, f.y - Math.sin(Math.min(1, u * 1.2) * Math.PI) * f.h, f.sc, f.sc, lerp(-0.7, 0.9, u)); }
}

// ---------- 新職業的大招 ----------
function dense(p, R = 480) { let b = null, bs = -1; for (const e of G.en) if (!e.dead && dist(e, p) < R) { let c = e.boss ? 8 : 0; eachNear(e.x, e.y, 130, () => { c++; }); if (c > bs) { bs = c; b = e; } } return b ? { x: b.x, y: b.y } : { x: p.x + Math.cos(p.aim) * 160, y: p.y + Math.sin(p.aim) * 160 }; }
const anyFoe = (p, R) => { const l = G.en.filter(e => !e.dead && dist(e, p) < R); return l.length ? pick(l) : null; };
const spray = (p, n, iv, fn) => { for (let i = 0; i < n; i++) later(i * iv, () => { if (!p.down) fn(i); }); };
const ULT = {
  priest(p, A, am) { for (const q of G.players) { if (q.down) reviveP(q, 0.5); heal(q, q.s.hp * 0.35); } haloAt(p, 210); burst(p.x, p.y - 20, 18, ['#ffe27a', '#fff', '#ffc93c'], 300, 9, 0.7); spray(p, 9, 0.18, i => { const big = i === 8, e = big ? dense(p, 620) : anyFoe(p, 620) || { x: p.x + rand(-240, 240), y: p.y + rand(-180, 180) }; holySlam(p, e.x, e.y, (big ? 44 : 22) * am, (big ? 150 : 84) * am, A * (big ? 11.2 : 7), big); }); },
  pirate(p, A, am) { { const c = dense(p, 560); pfx('lock', c.x, c.y - 10); } spray(p, 28, 0.075, () => { const e = anyFoe(p, 560), x = e ? e.x + rand(-30, 30) : p.x + rand(-300, 300), y = e ? e.y + rand(-24, 24) : p.y + rand(-220, 220); lob(p.x + rand(-26, 26), p.y - 40, x, y, 0.55, 'cball', () => explode(x, y, 96 * am, A * 2.6, p, { kb: 200 }), 230, 1.1); if (chance(0.4)) sfx('fire'); }); },
  scientist(p, A, am) { const r = 230 * am; acidBurst(p.x, p.y, r, A * 7, p); shake(14); sfx('boom'); for (let i = 0; i < 3; i++) later(i * 0.25, () => { const a = i * TAU / 3 + 0.5; pfx('geyser', p.x + Math.cos(a) * 130, p.y + Math.sin(a) * 100); }); spray(p, 12, 0.08, i => { const a = i * TAU / 6 + (i > 5 ? 0.5 : 0), R = i > 5 ? 300 : 170, x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R * 0.85; if (solidPx(x, y)) return; lob(p.x, p.y - 30, x, y, 0.4, 'flask', () => acidBurst(x, y, 88 * am, A * 2.2, p), 120, 1); }); },
  fisher(p, A, am) { const c = dense(p), r = 250 * am, L = c.x < p.x ? -1 : 1; zone({ x: c.x, y: c.y, r, T: 2.3, act: 1.25, k: 'hole', wat: 1, fin: 0.72, big: r, d: A * 1.2, p }); sfx('roar'); later(0.7, () => fxAdd({ k: 'leap', sp: 'shark', x: c.x, y: c.y, L, h: 170, sc: 2.3 * Math.sqrt(am), T: 0.55 })); later(1.25, () => { splashFx(c.x, c.y, 190 * am, 1); waterRing(c.x, c.y, 30, 250 * am, 56, 1.25); later(0.24, () => waterRing(c.x, c.y, 24, 170 * am, 34, 1.15)); shake(16); sfx('roar'); eachNear(c.x, c.y, 200 * am, e => { hitEnemy(e, A * 24, p, { np: 1, a: Math.atan2(e.y - c.y, e.x - c.x), kb: 460, stun: 0.8 }); }); }); },
  astronaut(p, A, am) { // 衛星飛到頭上,三道雷射一圈圈往外燒
    p.inv = Math.max(p.inv, 1.2); const a0 = p.aim, N = 3, L = []; for (let s = 0; s < N; s++) { const f = { k: 'orbital', x: p.x, y: p.y, w: 40 * am, T: 1.95, c: s % 2 ? '#b98aff' : '#4ac8ff' }; fxAdd(f); L.push(f); }
    spray(p, 34, 0.055, i => { L.forEach((f, s) => { const a = a0 + s * TAU / N + i * 0.36, R = 80 + i * 8.5; f.x = p.x + Math.cos(a) * R; f.y = p.y + Math.sin(a) * R * 0.86; eachNear(f.x, f.y - 10, 84 * am, e => { hitEnemy(e, A * 1.15, p, { np: 1, a, kb: 70 }); }); burst(f.x, f.y, 2, ['#fff', '#8fe0ff', '#c9a0ff'], 300, 8, 0.4, 0, 600); if (i % 6 === s * 2) craterAt(f.x, f.y, 62 * am, 0.9); }); if (i % 4 === 0) { sfx('zap'); shake(6); } });
    later(1.92, () => { if (p.down) return; hitstop(0.09, 0.06); boomX(p.x, p.y - 22, 280 * am, 'blue'); slamFx(p.x, p.y, 200 * am, 'blue'); shake(17); eachNear(p.x, p.y - 22, 280 * am, e => { hitEnemy(e, A * 12, p, { np: 1, a: angTo(p, e), kb: 500 }); }); }); },
  miner(p, A, am) { for (const [x, y] of [[0, 16], [-120, 40], [120, 40]]) pfx('gold', p.x + x, p.y + y); spray(p, 20, 0.09, () => { const e = anyFoe(p, 560), x = e ? e.x + rand(-20, 20) : p.x + rand(-300, 300), y = e ? e.y + rand(-16, 16) : p.y + rand(-220, 220); tele({ s: 'circle', x, y, r: 86 * am, T: 0.4, own: 1, c: '#c8b090' }); G.lobs.push({ sx: SCX, x, y: y - 600, x0: x, y0: y - 600, x1: x, y1: y, t: 0, T: 0.4, sp: 'boulder', h: 0, sc: 1.7, z: 0, fn: () => { pfx('slam', x, y); burst(x, y, 9, ['#8d8698', '#b5aec0'], 260, 10, 0.4); shake(5); sfx('boom'); eachNear(x, y, 86 * am, q => { hitEnemy(q, A * 4, p, { np: 1, stun: 0.5, a: Math.atan2(q.y - y, q.x - x), kb: 160 }); }); hitProps(x, y, 70, p); } }); }); },
};

// ---------- 復活動畫:倒下 → 靈魂飄起、光圈聚集 → 長出翅膀站起來 ----------
const RZ = 2.3, RZQ = 1.05, RZUP = 1.25, RZBOOM = 1.85; // 全長、被隊友救的長度、開始站起來、爆發的時間點
const rzSlow = () => G.players.length === 1 && G.players[0].rz > RZ - RZBOOM; // 一個人玩時,復活過程其他東西變慢動作
function startRevive(p, f, quick) { p.down = false; p.rev = 0; p.rz = quick ? RZQ : RZ; p.rzF = Math.min(1, f + treeLv('rhp') * 0.08); p.rzB = 0; p.rzQ = quick ? 1 : 0; p.hp = Math.max(1, p.s.hp * 0.01); p.hold = null; p.mx = p.my = 0; p.walk = 0; p.dashT = 0; p.air = 0; p.inv = 1; sfx(quick ? 'heal' : 'lose'); }
function reviveAnim(p, dt) {
  const u0 = RZ - p.rz; p.rz -= dt; const u = RZ - p.rz; p.inv = 1;
  if (!p.rzQ && u0 < 0.45 && u >= 0.45) { sfx('heal'); burst(p.x, p.y - 16, 14, ['#bfe8ff', '#fff'], 160, 8, 0.7); }
  if (u > 0.45 && u < RZBOOM && chance(0.8)) { const a = rand(0, TAU), r = rand(70, 120); part(p.x + Math.cos(a) * r, p.y - 24 + Math.sin(a) * r * 0.8, -Math.cos(a) * r * 2.2, -Math.sin(a) * r * 1.8, 0.42, rand(4, 8), pick(['#ffe27a', '#fff', '#6fe87a'])); }
  if (u0 < RZUP && u >= RZUP) sfx('ult');
  if (u >= RZBOOM && !p.rzB) { p.rzB = 1; p.hp = p.s.hp * p.rzF; p.wg = 1.6; pfx('rise', p.x, p.y); sfx('win'); ringFx(p.x, p.y, 280, '#6fe87a', 0.6, 14); ringFx(p.x, p.y, 190, '#ffe27a', 0.45, 8); burst(p.x, p.y - 30, 26, ['#ffe27a', '#fff', '#6fe87a'], 340, 8, 0.8); if (p.rzQ) pfx('hearts', p.x, p.y + 10); num(p.x, p.y - 96, p.rzQ ? '救回來了!' : '復活!', '#6fe87a', 1); eachNear(p.x, p.y, 260, e => { hitEnemy(e, p.s.atk * (p.rzQ ? 1.5 : 3), p, { a: angTo(p, e), kb: 520, np: 1 }); }); if (!p.rzQ) banner('復活!', '這一關的復活機會用掉了,小心!', '#6fe87a'); }
  if (p.rz <= 0) { p.rz = 0; p.inv = p.rzQ ? 2.5 : 3; }
}
function drawWings(x, y, s, al, t) { X.globalAlpha = al; const r = Math.sin(t * 9) * 0.16 - 0.1; ds(wingSpr(), x + 7, y - 24, s, s, r || 0.001); ds(wingSpr(), x - 7, y - 24, -s, s, -r || 0.001); X.globalAlpha = 1; }
function drawRevive(p, sh) {
  const u = RZ - p.rz, up = clamp((u - RZUP) / (RZBOOM - RZUP), 0, 1), cx = clamp((u - 0.45) / 0.5, 0, 1); ds(sh, p.x, p.y, 1);
  if (cx > 0) { const f = clamp(p.rz * 3, 0, 1); X.globalAlpha = 0.28 * f; pel(p.x, p.y, 74 * cx, 40 * cx, '#ffe27a'); X.globalAlpha = 0.95 * f; pel(p.x, p.y, 74 * cx, 40 * cx, null, '#ffd84d', 1); pel(p.x, p.y, 54 * cx, 29 * cx, null, '#fff', 1); for (let i = 0; i < 6; i++) { const a = u * 3 + i * TAU / 6; prect(p.x + Math.cos(a) * 64 * cx - 4, p.y + Math.sin(a) * 34 * cx - 4, 8, 8, i % 2 ? '#6fe87a' : '#fff'); } X.globalAlpha = 1; }
  if (up <= 0) { // 躺著,靈魂飄在上面
    const k = p.rzQ ? 1 : clamp(u / 0.4, 0, 1), b = heroSpr(p.h, 0, 2); ds(cx > 0 ? tinted('rz' + p.h, b, '#6a6488', 0.45) : b, p.x, p.y - 10 * k, 1, 1, 1.45 * k * k || 0.001);
    if (cx > 0) { const q = (u - 0.45) / (RZUP - 0.45), y = p.y - 12 - Math.sin(q * Math.PI) * 62; drawWings(p.x, y, 0.55, 0.75, u); X.globalAlpha = 0.75 * Math.min(1, cx * 2); ds(tinted('so' + p.h, heroSpr(p.h, 0), '#bfe8ff', 0.75), p.x, y, 0.8); pel(p.x, y - 62, 15, 5, null, '#ffe14d', 1); X.globalAlpha = 1; }
    return;
  }
  const q = clamp(p.rz * 3, 0, 1) * Math.min(1, up * 5); X.globalAlpha = 0.35 * q; prect(p.x - 46, p.y - 640, 92, 640, '#ffe27a'); X.globalAlpha = 0.6 * q; prect(p.x - 24, p.y - 640, 48, 640, '#fffbe6'); X.globalAlpha = 1;
  const y = p.y - Math.sin(up * Math.PI) * 58, s = Math.min(1.15, up * 1.6); drawWings(p.x, y, s, clamp(up * 3, 0, 1), u); let h = heroSpr(p.h, 0); if (up < 1) h = tinted('rw' + p.h, h, '#fffbe6', 0.7); ds(h, p.x, y, p.face, 1, up < 0.6 ? 1.45 * (1 - up / 0.6) : 0);
}
