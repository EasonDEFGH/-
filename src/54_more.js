// ---------- 第二批內容的動作:大招、技能、怪物 AI、頭目招式、特效 ----------
const PAINT = ['#ff5a7a', '#ff9a3d', '#ffe14d', '#5ee06a', '#4ac0ff', '#7a6cff', '#ff7ae0'];
function paintAt(x, y, r, d, hit, p, c = pick(PAINT), bas) { zone({ x, y, r, T: 3.2, k: 'paint', c, d, p }); burst(x, y - 6, 9, [c, c, '#fff'], 260, 9, 0.4); eachNear(x, y, r, e => { hitEnemy(e, hit, p, { np: bas ? 0 : 1, a: Math.atan2(e.y - y, e.x - x), kb: 60 }); }); hitProps(x, y, r * 0.7, p); sfx('slip'); }
Object.assign(ULT, {
  painter(p, A, am) { pfx('rainbow', p.x, p.y + 30); spray(p, 21, 0.07, i => { const e = i % 3 ? anyFoe(p, 520) : null, a = i * 2.4, x = e ? e.x + rand(-20, 20) : p.x + Math.cos(a) * (90 + i * 13), y = e ? e.y + rand(-16, 16) : p.y + Math.sin(a) * (75 + i * 11); if (solidPx(x, y)) return; lob(p.x, p.y - 40, x, y, 0.4, 'paintb', () => paintAt(x, y, 96 * am, A * 0.5, A * 1.6, p, PAINT[i % 7]), 150, 1.3); }); },
  icecream(p, A, am) { spray(p, 3, 0.5, () => { const c = dense(p, 520), r = 185 * am; tele({ s: 'circle', x: c.x, y: c.y, r, T: 0.6, own: 1 }); G.lobs.push({ sx: SCX, x: c.x, y: c.y - 640, x0: c.x, y0: c.y - 640, x1: c.x, y1: c.y - 40, t: 0, T: 0.6, sp: 'sundae', h: 0, rot: 0.001, sc: 1.9, z: 0, fn: () => { slamFx(c.x, c.y, r, 'pink'); crysAt(c.x, c.y, r * 0.8, { ring: 1, n: 13, h: 86 }); pfx('snowf', c.x, c.y - 30); ringFx(c.x, c.y, r, '#ffb0d8', 0.4, 14); burst(c.x, c.y - 20, 26, ['#ffa8d0', '#fff4d8', '#8fe0c8', '#fff'], 480, 12, 0.6); shake(12); sfx('boom'); eachNear(c.x, c.y, r, e => { freeze(e, 2.4); hitEnemy(e, A * 9.5, p, { np: 1, el: 'ice', a: Math.atan2(e.y - c.y, e.x - c.x), kb: 200 }); }); hitProps(c.x, c.y, r * 0.7, p); } }); }); },
  calli(p, A, am) { inkPop(p.x, p.y, 130 * am); hitstop(0.12, 0.05); shake(12); sfx('roar'); spray(p, 3, 0.25, i => { const a = p.aim + (i - 1) * 1.1; shoot(p, p.x + Math.cos(a) * 40, p.y - 22 + Math.sin(a) * 34, a, 430, { d: A * 2.5, sp: 'inkd', r: 54 * Math.sqrt(am), sc: 2, home: 5, pierce: 9999, re: 0.45, life: 4.2, kb: 120, wave: 1, ink: 1, dr: drawInkDragon }); }); },
});

// ---------- 新技能。o:{T 計時、tgt 找目標、near 最近、A 傷害、l 等級、S 滿級、P 瞄準點、am 範圍、man 手動、cy} ----------
const FXSKILL = {};
const SK2 = {
  tornado(p, o) { if (!o.T('tornado', o.S ? 3.4 : 4.8)) return; const e = o.near(460, o.P); if (!e) return; const n = o.S ? 3 : o.l > 2 ? 2 : 1; for (let i = 0; i < n; i++) { const a = angTo(p, e) + (i - (n - 1) / 2) * 0.6; zone({ x: p.x + Math.cos(a) * 40, y: p.y + Math.sin(a) * 34, vx: Math.cos(a) * 165, vy: Math.sin(a) * 165, r: 78 * o.am, T: 3.4, k: 'torn', d: o.A * (1.5 + o.l * 0.35), p }); } sfx('swing'); },
  spike(p, o) { if (!o.T('spike', o.S ? 2.4 : 3.6)) return; const e = o.near(420, o.P); if (!e) return; const n = o.S ? 8 : o.l > 2 ? 3 : 1, a0 = angTo(p, e), L = 260 + o.l * 22, x0 = p.x, y0 = p.y, hit = new Set(); sfx('crate'); for (let i = 0; i < n; i++) { const a = a0 + (o.S ? i * TAU / 8 : (i - (n - 1) / 2) * 0.5); for (let q = 54; q < L; q += 44) { const x = x0 + Math.cos(a) * q, y = y0 + Math.sin(a) * q; if (solidPx(x, y)) break; later(q / 1100, () => { fxAdd({ k: 'spk', x, y, T: 0.5 }); eachNear(x, y - 8, 30 * o.am, e => { if (hit.has(e)) return; hit.add(e); hitEnemy(e, o.A * (1.5 + o.l * 0.3), p, { np: 1, a, kb: 120, stun: 0.3 }); }); hitProps(x, y, 20, p); }); } } },
  hole(p, o) { if (!o.T('hole', o.S ? 4.4 : 6)) return; const e = o.tgt(460, o.P); if (!e) return; zone({ x: e.x, y: e.y, r: (110 + o.l * 12) * o.am, T: o.S ? 3 : 2.1, k: 'hole', d: o.A * (1 + o.l * 0.25), p }); sfx(o.S ? 'holeS' : 'dash'); },
  balloon(p, o) { if (!o.T('balloon', o.S ? 2.4 : 3.6) || !o.near(480, o.P)) return; const n = 1 + Math.ceil(o.l / 2) + (o.S ? 3 : 0), a0 = o.P ? angTo(p, o.P) : rand(0, TAU), sp = o.P ? 0.35 : TAU / n; for (let i = 0; i < n; i++) shoot(p, p.x, p.y - 30, a0 + (i - (n - 1) / 2) * sp, 250, { d: o.A * (1.2 + o.l * 0.25), sp: 'balloon', r: 16, home: 5, splash: 82 * o.am, life: 3.6, up: 1, kb: 200 }); sfx('shoot'); },
  snowman(p, o) { if (!o.T('snowman', 10)) return; const n = !o.man && o.S ? 2 : 1; for (let i = 0; i < n; i++) { const a = o.P ? angTo(p, o.P) : rand(0, TAU), R = o.P ? Math.min(200, dist(p, o.P)) : 70; let x = p.x + Math.cos(a) * R + rand(-24, 24), y = p.y + Math.sin(a) * R * 0.9; if (solidPx(x, y)) { x = p.x; y = p.y; } G.allies.push({ k: 'snow', h: 'icecream', x, y, p, t: 9, cd: 0.4, walk: 0, face: 1, wid: 'snowball', mul: (0.55 + o.l * 0.16) * (o.S ? 1.25 : 1) * (1 + p.s.skd / 100) }); pfx('poof', x, y); } sfx('ice'); },
  wave(p, o) { if (!o.T('wave', o.S ? 2.6 : 3.8)) return; const e = o.near(460, o.P); if (!e) return; const n = o.S ? 4 : o.l > 2 ? 2 : 1, a = angTo(p, e); for (let i = 0; i < n; i++) shoot(p, p.x, p.y - 16, a + i * TAU / n, 430, { d: o.A * (1.3 + o.l * 0.28), sp: 'swell', dr: drawSwell, r: 46 * o.am, sc: 0.95 * o.am, pierce: 99, life: 0.95, kb: 620, el: 'ice' }); sfx('slip'); },
};
Object.assign(CAST, {
  tornado: { cd: 9, n: [1, 2], iv: 0.5, m: 1.7, d: l => '放出 ' + (l > 5 ? 6 : l > 2 ? 2 : 1) + ' 個龍捲風,把敵人捲在一起' }, spike: { cd: 6, n: [2, 3], iv: 0.3, m: 1.2, d: l => '連續 ' + (l > 5 ? 3 : 2) + ' 次從地下冒出' + (l > 5 ? '八' : l > 2 ? '三' : '一') + '排尖刺' },
  hole: { cd: 10, n: [1, 2], iv: 0.4, m: 1.6, near: 460, d: l => '放出' + (l > 5 ? '兩個' : '') + '黑洞,把敵人吸成一團' }, balloon: { cd: 7, n: [2, 3], iv: 0.35, d: l => '放出 ' + (1 + Math.ceil(l / 2) + (l > 5 ? 3 : 0)) * (l > 5 ? 3 : 2) + ' 顆氣球,碰到敵人就爆炸' },
  snowman: { cd: 12, n: [1, 2], iv: 0.2, m: 1.5, d: l => '叫出 ' + (l > 5 ? 2 : 1) + ' 個雪人,幫你丟雪球 9 秒' }, wave: { cd: 7, n: [2, 3], iv: 0.35, d: l => '連放 ' + (l > 5 ? 3 : 2) + ' 波大浪,把敵人沖走' },
});
const SHAPE2 = (k, l, S, am) => ({ tornado: { R: 420, s: 78 * am }, spike: { R: 260 + l * 22, w: 60 * am, as: S ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * TAU / 8) : l > 2 ? [-0.5, 0, 0.5] : [0] }, hole: { R: 460, s: (110 + l * 12) * am }, balloon: { R: 480 }, snowman: { R: 200, s: 40 }, wave: { R: 410, w: 92 * am, as: S ? [0, TAU / 4, TAU / 2, TAU * 0.75] : l > 2 ? [0, TAU / 2] : [0] } })[k];
const ULTC = { fireman: { c: 380, m: 1 }, painter: { c: 520 }, icecream: { R: 520, s: 185 }, tamer: { R: 620, w: 480, as: [0] }, photo: { c: 580, m: 1 }, calli: { c: 420 }, reaper: { c: 380, m: 1 } };

// ---------- 新怪物的動作,回傳移動速度 ----------
const AI2 = {
  side(e, p, dt, { d, ux, uy, S }) { if (e.cd <= 0) { e.cd = rand(1.4, 2.6); e.sd = -(e.sd || 1); } const k = d < 110 ? 1.25 : 0.5, s = d < 110 ? 0.2 : 1.05; return [ux * S * k - uy * S * s * (e.sd || 1), uy * S * k + ux * S * s * (e.sd || 1)]; },
  pulse(e, p, dt, { d, ux, uy, S }) { if (e.st > 0) { e.st -= dt; return [ux * S * 0.25, uy * S * 0.25]; } if (d < 150 && e.cd <= 0) { e.cd = rand(2.6, 3.8); e.st = 0.85; tele({ s: 'circle', x: e.x, y: e.y, r: 104, T: 0.85, d: e.dmg, src: e.def.n, follow: e, by: e, fn: o => { ringFx(o.x, o.y - 10, 104, '#c9a0ff', 0.25, 7); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + e.t; fxAdd({ k: 'zap', x: o.x, y: o.y - 20, x2: o.x + Math.cos(a) * 92, y2: o.y - 10 + Math.sin(a) * 84, T: 0.18 }); } sfx('zap'); } }); } const w = Math.sin(e.t * 2.6) * S * 0.7; return [ux * S - uy * w, uy * S + ux * w]; },
  puff(e, p, dt, { d, ux, uy, S }) { if (e.st > 0) { e.st -= dt; const k = e.st > 0 ? 1 + (0.62 - e.st) * 0.75 : 1; e.sc *= k / (e.pf || 1); e.pf = k; /* 只乘鼓起來的倍數:中途被縮小也變得回來 */ if (e.st <= 0) { for (let i = 0; i < 8; i++) eshot(e.x, e.y - 20, i * TAU / 8 + e.t, 230, e.dmg * 0.75, 'spine', 1.5, 8); burst(e.x, e.y - 20, 6, '#fff', 200, 7, 0.3); sfx('shoot'); } return [0, 0]; } if (d < 230 && e.cd <= 0) { e.cd = rand(2.6, 3.6); e.st = 0.62; } return [ux * S, uy * S]; },
  roll(e, p, dt, { d, ux, uy, S }) { if (e.st > 0) { e.st -= dt; if (e.st <= 0) { e.lp = 1.9; sfx('swing'); } return [0, 0]; } if (e.lp > 0) { e.lp -= dt; const v = 330 * (e.slowT > 0 ? 0.65 : 1) * dt, r = Math.min(e.r, 22), x = e.x, y = e.y; moveEnt(e, e.lx * v, 0, r); if (Math.abs(e.x - x) < Math.abs(e.lx * v) * 0.4) e.lx *= -1; moveEnt(e, 0, e.ly * v, r); if (Math.abs(e.y - y) < Math.abs(e.ly * v) * 0.4) e.ly *= -1; e.t += dt * 1.6; e.face = e.lx > 0 ? 1 : -1; if (chance(0.25)) part(e.x, e.y, rand(-40, 40), rand(-40, 0), 0.3, 8, '#d8ccb8'); return null; } if (d < 360 && e.cd <= 0) { e.cd = rand(2.2, 3.4); e.st = 0.6; e.lx = ux; e.ly = uy; tele({ s: 'line', x: e.x, y: e.y, a: Math.atan2(uy, ux), len: wallL(e.x, e.y, ux, uy, 540), w: 42, T: 0.6, by: e }); } return [ux * S, uy * S]; },
  laser(e, p, dt, { d, ux, uy, S }) { if (e.st > 0) { e.st -= dt; return [0, 0]; } if (d < 440 && e.cd <= 0) { e.cd = rand(3.6, 5.4); e.st = 1; const a = Math.atan2(uy, ux); let L = 40; while (L < 560 && !solidPx(e.x + ux * L, e.y + uy * L)) L += 20; tele({ s: 'line', x: e.x, y: e.y, a, len: L, w: 26, T: 0.9, d: e.dmg * 0.8, src: '機器人雷射', by: e, fn: o => { fxAdd({ k: 'beam', x: o.x + Math.cos(a) * 26, y: o.y - 10 + Math.sin(a) * 20, a, r: L - 26, w: 24, c: '#ff3d4d', T: 0.22 }); sfx('zap'); } }); return [0, 0]; } return d < 210 ? [-ux * S * 0.6, -uy * S * 0.6] : d < 320 ? [-uy * S * 0.6, ux * S * 0.6] : [ux * S, uy * S]; },
  heal(e, p, dt, { d, ux, uy, S }) { if (e.cd <= 0) { e.cd = 2.6; let n = 0; eachNear(e.x, e.y - 16, 175, q => { if (q === e || q.def.ai === 'heal' || q.hp >= q.mhp) return; q.hp = Math.min(q.mhp, q.hp + q.mhp * (q.boss || q.elite ? 0.01 : 0.22)); n++; if (n < 7) num(q.x, q.y - q.h, '+', '#6fe87a', 0); }); if (n) { ringFx(e.x, e.y - 16, 175, '#6fe87a', 0.4, 6); } } if (d < 270) return [-ux * S, -uy * S]; if (d > 400) return [ux * S, uy * S]; return [-uy * S * 0.6, ux * S * 0.6]; },
};

// ---------- 新頭目的招式。MV2:開始;BS2:持續中的狀態 ----------
const inBeam = (x, y, a, L, w, p) => { const dx = p.x - x, dy = p.y - 8 - y, u = dx * Math.cos(a) + dy * Math.sin(a); return u > 0 && u < L && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < w / 2 + 9; };
const near2 = (e, x) => { const r = G.room; return { x: clamp(x.x, r.x + 50, r.x + r.pw - 50), y: clamp(x.y, r.y + 60, r.y + r.ph - 40) }; };
const MV2 = {
  tents(e, p, fast, d, dm) { const n = e.ph === 2 ? 12 : 8; e.tm = n * 0.2 * fast + 1.1; for (let i = 0; i < n; i++) later(i * 0.2 * fast, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; const s = i % 3 ? 130 : 0, c = near2(e, { x: q.x + q.mx * 70 + rand(-s, s), y: q.y + q.my * 60 + rand(-s, s) }); tele({ s: 'circle', x: c.x, y: c.y, r: 78, T: 0.85, d: dm, src: '章魚腳', by: e, fn: () => { pfx('tent', c.x, c.y + 14) || burst(c.x, c.y, 12, ['#a82e54', '#ff9ab0'], 260, 10, 0.4); sfx('crate'); } }); }); },
  inks(e, p, fast, d, dm) { const n = e.ph === 2 ? 5 : 3; e.tm = 1.7; for (let i = 0; i < n; i++) later(0.2 + i * 0.22, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; const c = near2(e, { x: q.x + (i ? rand(-170, 170) : 0), y: q.y + (i ? rand(-140, 140) : 0) }); tele({ s: 'circle', x: c.x, y: c.y, r: 92, T: 0.85, d: dm * 0.7, src: '墨汁', by: e }); lob(e.x, e.y - 80, c.x, c.y, 0.85, 'inkball', () => { if (e.dead) return; zone({ x: c.x, y: c.y, r: 92, T: 4, k: 'ink', foe: 1, d: dm * 0.3 }); if (i === 0) pfx('inkc', c.x, c.y + 10); burst(c.x, c.y, 10, ['#2c2450', '#5a4a9a'], 280, 11, 0.5); sfx('slip'); }, 170, 1.3); }); },
  whirl(e, p, fast, d, dm) { e.tm = 2.4; pfx('whirl', e.x, e.y + 4, 1.5, 2.5); tele({ s: 'circle', x: e.x, y: e.y, r: 215, T: 2.2, d: dm * 1.35, src: '大漩渦', by: e, fn: o => { splashFx(o.x, o.y, 215); shake(14); if (e.ph === 2) for (let i = 0; i < 16; i++) eshot(o.x, o.y - 20, i * TAU / 16, 230, dm * 0.6, 'bubs', 2.6); } }); num(e.x, e.y - 190, '被吸過去了,快跑!', '#8fe0ff', 1); },
  candy(e, p, fast, d, dm) { const n = e.ph === 2 ? 9 : 7, D = chance(0.5) ? 1 : -1, r = G.room; e.tm = n * 0.26 * fast + 1.2; const cx = clamp(p.x, r.x + 420, r.x + r.pw - 420), cy = p.y; for (let i = 0; i < n; i++) later(i * 0.26 * fast, () => { if (e.dead) return; const g = randi(-2, 2), x = cx + D * (i - (n - 1) / 2) * 128; for (let j = -2; j <= 2; j++) { if (j === g) continue; const y = cy + j * 128 + (i % 2) * 34; if (solidPx(x, y) || y < r.y + 40 || y > r.y + r.ph) continue; tele({ s: 'circle', x, y, r: 60, T: 0.9, d: dm * 0.9, src: '糖果雨', by: e }); G.lobs.push({ sx: SCX, x, y: y - 620, x0: x, y0: y - 620, x1: x, y1: y - 8, t: 0, T: 0.9, sp: pick(['candyb', 'cupcake']), h: 0, rot: 0.6, sc: 1.6, z: 0, fn: () => { burst(x, y, 6, ['#ff4d88', '#fff', '#ffe14d'], 240, 8, 0.35); if (j === 0) sfx('crate'); } }); } }); },
  donuts(e, p, fast, d, dm) { const n = e.ph === 2 ? 4 : 3; e.tm = 1.9; for (let w = 0; w < n; w++) later(0.35 + w * 0.36, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; eshot(e.x, e.y - 20, angTo(e, q) + (w ? rand(-0.5, 0.5) : 0), 330, dm * 0.95, 'donutb', 4.2, 30, { big: 1, spin: 8, bn: e.ph === 2 ? 3 : 2 }); sfx('bounce'); }); },
  cross(e, p, fast, d, dm) { const a0 = angTo(e, p), T = 0.95 * fast, n = e.ph === 2 ? 3 : 2; e.tm = n * T + 0.6; for (let w = 0; w < n; w++) later(w * T, () => { if (e.dead) return; sfx('warn'); for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4 + w * TAU / 8; tele({ s: 'line', x: e.x, y: e.y - 10, a, len: 760, w: 56, T, d: dm * 1.1, src: '十字雷射', by: e, fn: o => { fxAdd({ k: 'beam', x: o.x, y: o.y, a, r: 760, w: 52, c: '#ff3d4d', T: 0.28 }); if (!i) { sfx('zap'); shake(8); } } }); } }); },
  missiles(e, p, fast, d, dm) { const n = e.ph === 2 ? 13 : 8; e.tm = n * 0.17 + 1.1; for (let i = 0; i < n; i++) later(i * 0.17, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; const s = i % 3 ? 190 : 10, c = near2(e, { x: q.x + q.mx * 50 + rand(-s, s), y: q.y + q.my * 40 + rand(-s, s) * 0.8 }); if (i % 3 === 0) pfx('lock', c.x, c.y - 6); burst(e.x + (i % 2 ? 62 : -62), e.y - 140, 3, '#fff', 120, 9, 0.3); tele({ s: 'circle', x: c.x, y: c.y, r: 72, T: 0.95, d: dm, src: '飛彈', by: e }); G.lobs.push({ sx: SCX, x: c.x, y: c.y - 680, x0: c.x, y0: c.y - 680, x1: c.x, y1: c.y - 16, t: 0, T: 0.95, sp: 'missile', h: 0, rot: 0.001, sc: 1.3, z: 0, fn: () => { boomFx(c.x, c.y, 72); if (e.ph === 2 && !e.dead && i % 3 === 0) zone({ x: c.x, y: c.y, r: 46, T: 2.5, k: 'fire', foe: 1, d: dm * 0.35 }); } }); }); },
  sweep(e, p, fast, d, dm) { const a = angTo(e, p), D = chance(0.5) ? 1 : -1; e.st = 'wait'; e.tm = 9; for (let i = 0; i < (e.ph === 2 ? 2 : 1); i++) tele({ s: 'line', x: e.x, y: e.y - 20, a: a - D * 0.7 + i * Math.PI, len: 640, w: 40, T: 0.9 * fast, by: e, fn: () => { if (e.dead || i) return; e.st = 'sweep'; e.sa = a - D * 0.7; e.sD = D; e.sT = 0; e.tm = 2.6; e.bT = 0; } }); },
};
const BS2 = {
  whirl(e, dt) { for (const p of G.players) if (!p.down && p.air <= 0 && p.dashT <= 0) { const d = dist(e, p); if (d > 60 && d < 620) { const a = angTo(p, e); moveEnt(p, Math.cos(a) * 112 * dt, Math.sin(a) * 112 * dt, p.r); } } },
  sweep(e, dt, dm) { e.sa += e.sD * dt * 0.95; const n = e.ph === 2 ? 2 : 1, y = e.y - 20; e.bT -= dt; for (let i = 0; i < n; i++) { const a = e.sa + i * Math.PI; let L = 40; while (L < 900 && !solidPx(e.x + Math.cos(a) * L, y + Math.sin(a) * L)) L += 24; if (e.bT <= 0) fxAdd({ k: 'beam', x: e.x, y, a, r: L, w: 46, c: '#ff3d4d', T: 0.09 }); for (const p of G.players) if (!p.down && p.air <= 0 && inBeam(e.x, y, a, L, 38, p)) hurt(p, dm * 0.95, '旋轉光束'); if (chance(0.5)) part(e.x + Math.cos(a) * L, y + Math.sin(a) * L, rand(-140, 140), rand(-140, 60), 0.3, 9, pick(['#ff8a2a', '#ffe14d', '#fff'])); } if (e.bT <= 0) e.bT = 0.03; if ((e.sT -= dt) <= 0) { e.sT = 0.22; sfx('zap'); } },
};
const BOSSEND = { kraken: 'tent', cake: 'confetti', mecha: 'emp' };

// ---------- 畫新的特效 ----------
function drawFx2(f, k) {
  if (f.k === 'spk') { X.globalAlpha = 1; const h = Math.min(1, (1 - k) * 7, k * 4); ds(gspike(), f.x, f.y + 6, 1, Math.max(0.12, h)); }
  else { const u = 1 - k, cs = Math.cos(f.a), sn = Math.sin(f.a), n = 12, P = [], L = f.r * Math.min(1, u * 2.4), b = Math.sin(Math.min(1, u * 1.5) * Math.PI) * 46 * f.s; for (let i = 0; i <= n; i++) { const q = i / n, w = Math.sin(q * Math.PI * (1 + u)) * b * (1 - q * 0.3); P.push(f.x + cs * L * q - sn * w, f.y + sn * L * q + cs * w); } X.globalAlpha = Math.min(1, k * 3); pline(P, OUT, 4); pline(P, '#e8a04a', 2); if (u > 0.35 && u < 0.75) { const x = f.x + cs * L, y = f.y + sn * L; pel(x, y, 16, 16, '#fff', '#ffe14d', 2); } }
}
const gspike = () => spr('gspike', 56, 66, g => { po(g, [-21, 0, -14, -26, -6, 0], '#c8b890'); po(g, [6, 0, 15, -30, 22, 0], '#c8b890'); po(g, [-11, 2, 1, -52, 12, 2], '#f0e6c8'); po(g, [2, -2, 1, -40, 8, -2], '#c8b890', 0); }, 0.5, 0.88);
// ---------- 揮砍:刀尖又亮又粗,尾巴越來越尖,最後散成幾條細絲往刀尖收掉 ----------
const SLP = { // [白, 淡, 中, 深]
  blue: ['#fff', '#c4f0ff', '#62b4ff', '#2f6be0'], fire: ['#fff6cf', '#ffe27a', '#ff9a2e', '#e0481c'], ice: ['#fff', '#dcfaff', '#8fe6ff', '#36b0e0'], green: ['#fff', '#d8ff9a', '#86e04a', '#2f9a3a'], gold: ['#fff', '#fff3a0', '#ffd23a', '#f08c1a'],
  purple: ['#fff', '#ead2ff', '#b070ff', '#6a35c8'], pink: ['#fff', '#ffd6e8', '#ff8ab8', '#e0457e'], red: ['#fff', '#ffc4b8', '#ff5a5a', '#c01c3a'], mint: ['#fff', '#d0fff0', '#4ae8c0', '#1a9a90'], steel: ['#fff', '#e4eefc', '#9cb8e0', '#5474b0'] };
const SLW = { bat: 'gold', pan: 'fire', hammer: 'gold', spear: 'steel', pencil: 'gold', chainsaw: 'red', saber: 'mint', popsicle: 'ice', torch: 'fire', nunchuck: 'gold', fish: 'mint', axe: 'red', glove: 'red', trident: 'gold', umbrella: 'purple', candycane: 'pink', mop: 'ice', broom: 'gold', cactus: 'green', flail: 'steel', tclaw: 'fire', racket: 'green', lance: 'steel', pickaxe: 'gold', scythe: 'purple', palm: 'fire', wrench: 'gold', scis: 'pink', dhand: 'green', vclaw: 'red', staff: 'gold' };
for (const k in WPN) WPN[k].sl = WPN[k].sl || SLW[WPN[k].art || k] || 'blue';
const PLS = 64; let PLC = new Uint8Array(400), PLX = new Float64Array(400 * PLS); function ppoly(P, c) { // 硬邊的多邊形(低解析度像素座標),一列一列填
  let a = 1e9, b = -1e9; for (let i = 1; i < P.length; i += 2) { if (P[i] < a) a = P[i]; if (P[i] > b) b = P[i]; } a = Math.max(0, Math.ceil(a - 0.5)); b = Math.min(X.canvas.height - 1, Math.floor(b - 0.5)); if (b < a) return;
  if (P.length === 8) { const v = EQ(P[0], P[2]) && EQ(P[4], P[6]) && EQ(P[3], P[5]) && EQ(P[7], P[1]), h = EQ(P[1], P[3]) && EQ(P[5], P[7]) && EQ(P[2], P[4]) && EQ(P[6], P[0]); if (v || h) { const l = Math.round(Math.min(P[0], P[4])), r = Math.round(Math.max(P[0], P[4])); X.fillStyle = c; X.fillRect(l, a, Math.max(1, r - l), b - a + 1); return; } } // 正的長方形:一次畫完
  const N = b - a + 1; if (N > PLC.length) { PLC = new Uint8Array(N + 64); PLX = new Float64Array((N + 64) * PLS); } PLC.fill(0, 0, N);
  for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { let x0 = P[j], y0 = P[j + 1], x1 = P[i], y1 = P[i + 1]; if (y0 > y1) { const q = x0, w = y0; x0 = x1; y0 = y1; x1 = q; y1 = w; } const m = (x1 - x0) / (y1 - y0 || 1); for (let y = Math.max(a, Math.ceil(y0 - 0.5)), e = Math.min(b + 1, Math.ceil(y1 - 0.5)); y < e; y++) { const k = y - a, q = PLC[k]; if (q < PLS) { PLX[k * PLS + q] = x0 + (y + 0.5 - y0) * m; PLC[k] = q + 1; } } }
  X.fillStyle = c; const wb = X === WB, W = wb ? WB.w : 0, u = WB.u, col = WB.col < 0 ? 0 : WB.col, at = WB.atop; let lo = 1e9, hi = -1, rx = 0, rw = 0, ry = 0, rh = 0; // wb:直接寫進記憶體。畫布:上下一樣寬的幾列合成一次畫
  for (let y = a; y <= b; y++) {
    const o = (y - a) * PLS, n = PLC[y - a]; if (n > 2) for (let i = o + 1; i < o + n; i++) { const v = PLX[i]; let q = i - 1; while (q >= o && PLX[q] > v) { PLX[q + 1] = PLX[q]; q--; } PLX[q + 1] = v; } else if (n === 2 && PLX[o] > PLX[o + 1]) { const q = PLX[o]; PLX[o] = PLX[o + 1]; PLX[o + 1] = q; }
    for (let i = o + 1; i < o + n; i += 2) {
      const x = Math.round(PLX[i - 1]), w = Math.max(1, Math.round(PLX[i]) - x);
      if (!wb) { if (rh && x === rx && w === rw && y === ry + rh) { rh++; continue; } if (rh) X.fillRect(rx, ry, rw, rh); rx = x; rw = w; ry = y; rh = 1; continue; }
      const l = x < 0 ? 0 : x, r = x + w > W ? W : x + w; if (l >= r) continue; if (l < lo) lo = l; if (r > hi) hi = r; const p = y * W; if (at) { for (let q = p + l; q < p + r; q++) if (u[q]) u[q] = col; } else if (r - l > 40) u.fill(col, p + l, p + r); else for (let q = p + l; q < p + r; q++) u[q] = col;
    }
  }
  if (rh) X.fillRect(rx, ry, rw, rh); if (hi >= 0) { if (lo < WB.x0) WB.x0 = lo; if (hi > WB.x1) WB.x1 = hi; if (a < WB.y0) WB.y0 = a; if (b + 1 > WB.y1) WB.y1 = b + 1; }
}
// 一條細絲:c 離外緣多深(0~1)、w 多寬、st 從尾巴的哪裡開始;pt=1 兩頭都尖
function strand(cx, cy, R, Th, h, s, L, st, c, w, col, pt) {
  if (st > 0.96) return; const n = clamp(Math.ceil(L * (1 - st) * R / 6), 4, 24), P = [], at = (i, q) => { const g = i / n, u = st + (1 - st) * g, d = c * (0.45 + 0.55 * u) + q * w * (pt ? Math.sin(Math.PI * Math.min(1, pw(g, 1.4) * 0.97 + 0.03)) : pw(g, 0.8)), a = h - s * (L * (1 - u) + 0.2 * d * g), r = R * (0.93 + 0.07 * u) - Th * d; P.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r); };
  for (let i = 0; i <= n; i++) at(i, -1); for (let i = n; i >= 0; i--) at(i, 1); ppoly(P, col);
}
const SLB = [[0.86, 0.16, 0.6, 3], [0.62, 0.17, 0.42, 3], [0.36, 0.2, 0.2, 2], [0.12, 0.15, 0, 1], [0.6, 0.06, 0.62, 2], [0.42, 0.05, 0.46, 1], [0.13, 0.08, 0.12, 0], [0.3, 0.22, 0.86, 0]], SLL = [[0.6, 0.36, 0.4, 3], [0.3, 0.24, 0.16, 2], [0.12, 0.14, 0, 1], [0.13, 0.08, 0.12, 0]],
  SLC = [0.1, 0.48, 0.88].flatMap((c, i) => [[c, 0.15, i * 0.1, 3], [c, 0.1, i * 0.1 + 0.06, 2], [c, 0.045, i * 0.1 + 0.2, 0]]);
const slP = c => SLP[c] || { '#ffe14d': SLP.gold, '#c99aff': SLP.purple, '#ffd0e4': SLP.pink, '#ff4a5a': SLP.red }[c] || SLP.blue;
const swEase = p => 1 - pw((1 - Math.min(1, p * 2)), 2.2); // 前半段揮完,後半段收尾。武器也用同一條曲線
function drawSlash(f, k) {
  const x = f.o ? f.o.x : f.x, y = f.o ? f.o.y - 22 : f.y, p = 1 - k, u = swEase(p), e = p < 0.42 ? 0 : ease_((p - 0.42) / 0.58), h = f.a + f.s * (f.arc * (u - 0.5) + e * 0.16), L = Math.min(f.arc * u, 4.2) + 0.12, R = f.r * ART, Th = f.m ? R * 0.62 : Math.min(R * 0.58, 22 + R * 0.16), C = slP(f.c), cx = x * ART + WTX, cy = y * ART + WTY;
  wPix(); X.globalAlpha = 1; for (const [c, w, st, q] of f.m ? SLC : Q === FXL[0] ? SLL : SLB) { const z = Math.min(1, e * (0.9 + c * 0.35)); strand(cx, cy, R, Th, h, f.s, L, st + (1 - st) * z, c, w * (1 - 0.6 * z), C[q], f.m); }
  if (p < 0.62 && !f.m) { const r = R * 0.99 - Th * 0.12, a = Math.round(cx + Math.cos(h) * r), b = Math.round(cy + Math.sin(h) * r), q = Math.round(clamp(R * 0.17, 4, 12) * (1 - Math.abs(p - 0.3) * 1.8)); if (q > 1) { X.fillStyle = C[1]; X.fillRect(a - q, b, q * 2 + 1, 1); X.fillRect(a, b - q, 1, q * 2 + 1); X.fillStyle = '#fff'; const j = q >> 1; X.fillRect(a - j, b, j * 2 + 1, 1); X.fillRect(a, b - j, 1, j * 2 + 1); X.fillRect(a - 1, b - 1, 3, 3); } } wBase();
}
function slashFx(o) { // 揮砍加上沿著刀路飛出去的小亮點
  o.T = o.T || 0.26; fxAdd(Object.assign({ k: 'slash' }, o)); const C = slP(o.c), x = o.o ? o.o.x : o.x, y = o.o ? o.o.y - 22 : o.y; for (let i = Q === FXL[0] ? 1 : 4; i--;) { const g = rand(-0.1, 0.5), a = o.a + o.s * o.arc * g, r = o.r * rand(0.75, 1), v = rand(130, 300) * o.s; part(x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.sin(a) * v + Math.cos(a) * 60, Math.cos(a) * v + Math.sin(a) * 60, rand(0.18, 0.34), rand(4, 7), pick(C), 0, 0); }
}
const clawAt = (x, y, sc, fl, c) => slashFx({ x: x - (fl ? -1 : 1) * 40 * sc, y: y - 26 * sc, a: fl ? Math.PI : 0, r: 74 * sc, arc: 1.9, s: chance(0.5) ? 1 : -1, c, m: 1 });
function drawStab(f, k) { // 刺擊:尖端又亮又粗,後面拖著越來越細的尾巴,最後往尖端收
  const p = 1 - k, go = Math.min(1, p * 3.2), e = p < 0.3 ? 0 : ease_((p - 0.3) / 0.7), C = slP(f.c), c = Math.cos(f.a), s = Math.sin(f.a), cx = f.x * ART + WTX, cy = f.y * ART + WTY, L = f.r * ART * (0.55 + 0.45 * go), H = clamp(f.w * ART * 0.4, 3, 16);
  const sp = (o, w, a, b, col) => { a += (b - a) * e; if (b - a < 0.03) return; const P = [], n = 8, q = [0, 0.16, 0.34, 0.5, 0.62, 0.72, 0.82, 0.92, 1], W = [0, 0.12, 0.34, 0.68, 0.98, 1, 0.68, 0.3, 0]; for (let i = 0; i <= n; i++) { const d = (a + (b - a) * q[i]) * L, v = o * H - W[i] * w * H * (1 - e * 0.5); P.push(cx + c * d - s * v, cy + s * d + c * v); } for (let i = n - 1; i > 0; i--) { const d = (a + (b - a) * q[i]) * L, v = o * H + W[i] * w * H * (1 - e * 0.5); P.push(cx + c * d - s * v, cy + s * d + c * v); } ppoly(P, col); };
  wPix(); X.globalAlpha = 1; sp(-1.25, 0.16, 0.25, 0.72, C[2]); sp(1.3, 0.16, 0.38, 0.82, C[2]); sp(0, 1, 0.12, 1, C[3]); sp(-0.08, 0.72, 0.2, 0.985, C[2]); sp(-0.05, 0.46, 0.3, 0.97, C[1]); sp(0, 0.24, 0.42, 0.96, C[0]); wBase();
}
// ---------- 水和聖光(都直接一點一點畫,不用半透明,顏色才乾淨) ----------
// 大片的水:先在記憶體裡一點一點塗好,再一次貼到畫面上(比畫幾千個小方塊快很多)
const WB = { c: null, g: null, im: null, u: null, w: 0, h: 0, x0: 0, y0: 0, x1: 0, y1: 0, col: 0, atop: 0, globalAlpha: 1, canvas: null, setTransform() { }, set fillStyle(v) { this.col = WBC[v] || (WBC[v] = wbHex(v)); },
  fillRect(x, y, w, h) { let a = x, b = y, c = x + w, d = y + h; const W = this.w, u = this.u, q = this.col < 0 ? 0 : this.col; if (a < 0) a = 0; if (b < 0) b = 0; if (c > W) c = W; if (d > this.h) d = this.h; if (a >= c || b >= d) return; if (a < this.x0) this.x0 = a; if (b < this.y0) this.y0 = b; if (c > this.x1) this.x1 = c; if (d > this.y1) this.y1 = d;
    if (this.atop) { for (let j = b; j < d; j++) for (let i = j * W + a, e = j * W + c; i < e; i++) if (u[i]) u[i] = q; } else if (c - a > 12) for (let j = b; j < d; j++) u.fill(q, j * W + a, j * W + c); else for (let j = b; j < d; j++) for (let i = j * W + a, e = j * W + c; i < e; i++) u[i] = q; } };
const WBC = { clear: -1 }, wbHex = v => { if (v.length === 4) v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3]; const n = parseInt(v.slice(1), 16); return (0xff000000 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0; };
// 只把有畫到的那一小塊交給顯示卡:用大小剛好的小畫布輪流貼,不必每次都重傳整張
const WBP = new Map(), wbUp = v => v <= 32 ? 32 : v <= 64 ? 64 : v <= 96 ? 96 : v <= 128 ? 128 : v <= 192 ? 192 : Math.ceil(v / 128) * 128;
let WBE = 0, WBC1 = 0, WOB = null, WOI = 0, WOP = 0; // WBE:畫面很擠(每個流動特效兩格算一次);WOB:現在在畫哪一個東西
function wbCan(w, h) { // 找一張沒在用的小畫布
  const a = wbUp(w), b = wbUp(h), k = a * 8192 + b; let L = WBP.get(k); if (!L) { if (WBP.size > 40) { for (const o of WBP.values()) for (const q of o) { q.c.width = q.c.height = 0; q.v++; } WBP.clear(); } WBP.set(k, L = []); L.i = 0; }
  const mx = a * b > 40000 ? 5 : 12; for (let n = 0; n < L.length; n++) { L.i = (L.i + 1) % L.length; if (L[L.i].f < FRN) { L[L.i].f = FRN; return L[L.i]; } } if (L.length >= mx) { L.i = (L.i + 1) % L.length; L[L.i].f = FRN; L[L.i].v++; return L[L.i]; }
  const c = document.createElement('canvas'); c.width = a; c.height = b; const B = { c, g: c.getContext('2d', { willReadFrequently: true }), f: FRN, v: 0 }; L.push(B); return B;
}
const wbFor = (f, o, a) => { WOB = o; WOI = 0; try { f(o, a); } finally { WOB = null; } }; // 畫 o 的時候,裡面的 wbuf 都記在 o 身上
function wbFrame() { WOB = null; const n = WBC1; WBC1 = 0; const lag = lock30() ? fpsShow < 27 : Q === FXL[0] || fpsShow < 50; WBE = n > (lag ? 3 : 6) ? 1 : n < (lag ? 2 : 4) ? 0 : WBE; }
function wbuf(al, fn) { // fn 裡的 pel、pline、ppoly 都會塗在記憶體裡,最後用透明度 al 貼上
  if (al <= 0.01) return; if (X === WB) { fn(); return; } const o = WOB, n = WOI++, ec = o && WBE; WBC1++;
  const ax = ec ? Math.round((o.x || 0) * ART + WTX) : 0, ay = ec ? Math.round((o.y || 0) * ART + WTY) : 0;
  if (ec) { if (o.wp === undefined) o.wp = WOP++ & 1; const C = o.wbs && o.wbs.o === o && o.wbs[n]; const cx = C ? C.x + ax : 0, cy = C ? C.y + ay : 0, cut = C && (C.e & 1 && cx > 0 || C.e & 2 && cy > 0 || C.e & 4 && cx + C.w < X.canvas.width || C.e & 8 && cy + C.h < X.canvas.height); // cut:上次被畫面邊緣切掉的地方,這次會看得到
    if (C && !cut && C.f === FRN - 1 && C.B.v === C.v) { C.f = 0; wPix(); X.globalAlpha = Math.min(1, al); X.drawImage(C.B.c, 0, 0, C.w, C.h, cx, cy, C.w, C.h); X.globalAlpha = 1; wBase(); return; } }
  const sx = X, W = sx.canvas.width, H = sx.canvas.height; if (WB.w !== W || WB.h !== H) { WB.w = W; WB.h = H; WB.canvas = { width: W, height: H }; WB.im = new ImageData(W, H); WB.u = new Uint32Array(WB.im.data.buffer); }
  WB.x0 = W; WB.y0 = H; WB.x1 = WB.y1 = 0; WB.atop = 0; X = WB; try { fn(); } finally { X = sx; } const x = WB.x0, y = WB.y0, w = WB.x1 - x, h = WB.y1 - y; if (w <= 0 || h <= 0) return;
  const B = wbCan(w, h); B.g.putImageData(WB.im, -x, -y, x, y, w, h); wPix(); X.globalAlpha = Math.min(1, al); X.drawImage(B.c, 0, 0, w, h, x, y, w, h); X.globalAlpha = 1; wBase(); for (let j = y; j < y + h; j++) WB.u.fill(0, j * W + x, j * W + x + w);
  if (ec && (FRN & 1) === o.wp) { B.f = FRN + 1; if (!o.wbs || o.wbs.o !== o) { o.wbs = []; o.wbs.o = o; } o.wbs[n] = { B, v: B.v, f: FRN, x: x - ax, y: y - ay, w, h, e: (x <= 0 ? 1 : 0) | (y <= 0 ? 2 : 0) | (x + w >= W ? 4 : 0) | (y + h >= H ? 8 : 0) }; }
}
function washed(x, y, hole, al, t, fn) { // fn 畫的水中間挖空 hole 那麼大,再淡淡貼上去:水往外流走的樣子
  wbuf(al, () => { fn(); if (hole < 6) return; const E = flE(flN(hole), hole, 0.2, t * 1.8, 3); WB.atop = 1; flBand(x, y, E.map(v => v * 1.12 + 4), null, '#8fdcff'); flBand(x, y, E.map(v => v + 8), null, '#e8faff'); WB.atop = 0; flBand(x, y, E, null, 'clear'); });
}
// 水的邊緣:每個角度的遠近都不一樣,會跟著時間流動,一瓣一瓣像真的浪
const flo = (a, t, s) => { const b = a + 0.24 * Math.sin(2 * a + s + t * 0.9) + 0.12 * Math.sin(5 * a - s * 1.7 - t * 1.4); return 0.4 * Math.sin(3 * b + s * 2.1 + t) + 0.22 * Math.sin(5 * b - s - t * 1.7) + 0.8 * (Math.sqrt(pw(Math.sin(3.5 * b + s * 0.7 + t * 0.6), 2) + 0.05) - 0.67) + 0.5 * (Math.sqrt(pw(Math.sin(5.5 * b - s * 1.3 - t * 0.8), 2) + 0.08) - 0.69); };
const flN = q => clamp(Math.round(q * ART * (Q === FXL[0] ? 0.6 : 0.95)), 36, Q === FXL[0] ? 80 : 150), flE = (n, q, m, t, s) => { const E = new Float32Array(n); for (let i = 0; i < n; i++) E[i] = Math.max(0, q * (1 + m * flo(i * TAU / n, t, s))); return E; }; // 一圈邊緣:n 個點、平均半徑 q、起伏 m
function flBand(x, y, A, B, c) { // 填滿外緣 A 和內緣 B 之間(B=0 就是整片)
  const n = A.length, P = [], cx = x * ART + WTX, cy = y * ART + WTY, at = (i, r) => { const a = i % n * TAU / n; P.push(cx + Math.cos(a) * r * ART, cy + Math.sin(a) * r * 0.8 * ART); }; for (let i = 0; i <= n; i++) at(i, A[i % n]); if (B) for (let i = n; i >= 0; i--) at(i, Math.min(B[i % n], A[i % n])); wPix(); ppoly(P, c); wBase();
}
const flMix = (A, B, f, m, t, s) => A.map((a, i) => a + (Math.min(B[i], a) - a) * clamp(f + (m ? m * Math.sin(i / A.length * TAU * 4 + s + t * 2) + m * 0.7 * Math.sin(i / A.length * TAU * 9 - s - t * 3) : 0), 0, 1)); // 兩條邊緣中間的一條線
function flLine(x, y, E, c, w, s, gap) { // 斷斷續續的水紋
  const n = E.length, p = i => { const a = i * TAU / n, r = E[i % n]; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8]; }; for (let i = 0; i < n; i++) if (Math.sin(i / n * TAU * 5 + s) + 0.6 * Math.sin(i / n * TAU * 11 + s * 2) > gap) pline([...p(i), ...p(i + 1)], c, w);
}
// 一整圈水牆:後半圈畫在角色後面,前半圈畫在角色前面。E 每個角度的半徑、h 高度
function waterWall(x, y, E, h, t, front, lt) { // lt:快消失了,只剩淺色的泡沫
  const m = E.length; let q = 0; for (let i = 0; i < m; i++) q += E[i] / m; const R = q * ART, H = h * ART, cx = Math.round(x * ART + WTX), cy = Math.round(y * ART + WTY), st = Q === FXL[0] ? 3 : 2, n = Math.ceil(Math.PI * R * 1.15 / st), P = []; if (R < 2 || H < 1.5) return;
  for (let i = 0; i <= n; i++) { const a = front ? Math.PI * i / n : -Math.PI * i / n, g = ((a / TAU + 1) % 1) * m, j = g | 0, r = (E[j % m] + (E[(j + 1) % m] - E[j % m]) * (g - j)) * ART, v = H * clamp(0.72 + 0.34 * Math.sin(a * 4 + t * 3) + 0.2 * Math.sin(a * 11 + t * 9) + 0.12 * Math.sin(a * 23 - t * 13), 0.12, 1.3); P.push(cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r * 0.8), Math.max(2, Math.round(v)), (i * 7 + (t * 14 | 0) * 3) % 5); }
  wPix(); const w = st + 1;
  if (!lt) { X.fillStyle = '#1c5fb8'; for (let i = 0; i < P.length; i += 4) X.fillRect(P[i], P[i + 1] - P[i + 2], w, P[i + 2] + 1); }
  X.fillStyle = lt ? '#8fdcff' : '#2f8fe0'; for (let i = 0; i < P.length; i += 4) X.fillRect(P[i], P[i + 1] - P[i + 2], w, Math.ceil(P[i + 2] * 0.68));
  X.fillStyle = '#6fd0ff'; for (let i = 0; i < P.length; i += 4) { X.fillRect(P[i], P[i + 1] - P[i + 2], w, Math.ceil(P[i + 2] * 0.34)); if (!P[i + 3]) X.fillRect(P[i], P[i + 1] - Math.round(P[i + 2] * 0.5), 1, Math.ceil(P[i + 2] * 0.3)); }
  X.fillStyle = '#fff'; for (let i = 0; i < P.length; i += 4) { const o = P[i + 3] > 2 ? 1 : 0; X.fillRect(P[i], P[i + 1] - P[i + 2] - 1 - o, w, 2 + o); if (P[i + 3] === 1) X.fillRect(P[i], P[i + 1], 1, 1); } wBase();
}
// 海浪:從 r0 往四周推到 r1,越遠越矮越淡,後面拖著的水也往外流走,留下幾灘小水,最後慢慢消失
const WVE = 3, wvEnd = r1 => r1 * 1.12, wvAt = (r0, r1, d) => 1 - pw((1 - clamp((d - r0) / (wvEnd(r1) - r0), 0, 0.97)), 1 / WVE); // 浪推到距離 d 是全程的幾成
function waterRing(x, y, r0, r1, h, L) {
  let lt = -1, lv = null; const s = rand(0, 9), at = t => { if (t === lt) return lv; lt = t; const u = Math.min(1, t / L), q = lerp(r0, wvEnd(r1), 1 - pw(1 - u, WVE)); return lv = [q, h * Math.min(1, u * 9) * pw(1 - u, 0.9), q * pw(Math.max(0, (u - 0.1) / 0.9), 0.5), u < 0.6 ? 1 : 1 - pw((u - 0.6) / 0.4, 1.7), flE(flN(q), q, 0.08 + 0.07 * u, t * 1.6, s)]; };
  const pud = []; for (let i = 0; i < 11; i++) { const a = (i + rand(0, 0.8)) * TAU / 11, r = r1 * rand(0.22, 0.86); pud.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, r, rand(12, 26) * clamp(r1 / 220, 0.5, 1.2), rand(-9, 9), rand(-5, 5)]); }
  zone({ x, y, r: 0, T: L, k: 'wring', big: wvEnd(r1) * 1.25 + 40, up(z) { if (lv) vfx(() => { const [q, v, , a] = lv; if (chance(a)) { const a = rand(0, TAU); part(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8 - v * 0.7, Math.cos(a) * rand(60, 200), Math.sin(a) * rand(40, 140) - rand(40, 150), rand(0.3, 0.55), rand(5, 9), pick(['#6fd0ff', '#c4f0ff', '#fff']), 0, 520); } }); }, dr(z) { // 水花只有看得到的那台會噴,不能動到兩邊共用的亂數
    const [q, v, n, al, A] = at(z.t); if (al <= 0.02) return; const t = z.t * 1.6, m = A.length; wbuf(1, () => {
    for (const [px, py, r, w, ox, oy] of pud) { const k = (n - r * 0.94) / (r1 * 0.34); if (k <= 0 || k >= 1) continue; const g = w * pw(1 - k, 0.8); for (const [e, c] of [[2.6, '#e8faff'], [0, '#8fdcff']]) { pel(px, py, g + e, g * 0.62 + e, c); pel(px + ox * (1 - k), py + oy * (1 - k), g * 0.7 + e, g * 0.5 + e, c); } } });
    wbuf(al, () => { if (q - n > 2) { const B = n < 4 ? null : flE(m, n, 0.24, t, s + 4), I = B || new Float32Array(m), e = [A, flMix(A, I, 0.3, 0.05, t, s), flMix(A, I, 0.62, 0.06, t, s + 2), flMix(A, I, 0.9, 0.05, t, s + 5)]; const K = al > 0.97 ? ['#3a9fe6', '#58baf4', '#8fdcff', '#e8faff'] : al > 0.75 ? ['#58baf4', '#7fd2fb', '#a8e6ff', '#fff'] : ['#8fdcff', '#a8e6ff', '#c8f1ff', '#fff']; flBand(x, y, e[0], e[1], K[0]); flBand(x, y, e[1], e[2], K[1]); flBand(x, y, e[2], B ? e[3] : null, K[2]); if (B) flBand(x, y, e[3], B, K[3]);
      if (q > 40) { flLine(x, y, flMix(A, I, 0.2, 0.06, t, s + 1), '#8fdcff', 1, s + t, 0.1); flLine(x, y, flMix(A, I, 0.46, 0.08, t, s + 3), '#c4f0ff', 1, s - t, 0.2); } }
    waterWall(x, y, A, v, z.t, 0, al < 0.8); }); } });
  fxAdd({ k: 'wring', x, y, T: L, at });
}
function drawWhirl(z) { const v = z.act && z.t > z.act ? (z.t - z.act) / (z.T - z.act) : 0; washed(z.x, z.y, v ? z.r * 1.55 * pw(v, 0.62) : 0, 1 - pw(Math.max(0, (v - 0.5) / 0.4), 1.4), z.t, () => drawWhirl_(z, 1 + 0.3 * (1 - pw(1 - v, 2.5)))); const R = z.r * ease_(z.t / 0.24);
  if (z.fin && z.t > 0.12 && z.t < z.fin) { const a = z.t * 8.5 - 0.6, x = z.x + Math.cos(a) * R * 0.66, y = z.y + Math.sin(a) * R * 0.52, s = Math.min(1, (z.t - 0.12) * 8, (z.fin - z.t) * 8); pel(x, y + 2, 26, 8, '#e8faff'); ds(bspr('sfin'), x, y, -Math.sign(Math.sin(a) || 1) * 1.1, s * 1.1, 0.001); }
} // 咬完以後,水從中間往外流走
function drawWhirl_(z, gr) { // 漩渦:一圈圈往中間轉,鯊魚鰭繞著游
  const ac = z.act || 9, tr = z.t < ac ? z.t : ac + (1 - Math.exp(-(z.t - ac) * 2.2)) / 2.2, R = z.r * gr * ease_(z.t / 0.24); if (R < 6) return; const cx = z.x * ART + WTX, cy = z.y * ART + WTY, q = R * ART, n0 = flN(R), t = z.t * 1.8, s = z.x % 7;
  const O = flE(n0, R, 0.085, t, s); flBand(z.x, z.y, O.map(v => v + 5), null, '#e8faff'); flBand(z.x, z.y, O, null, '#2f8fe0'); flBand(z.x, z.y, flE(n0, R * 0.7, 0.12, t * 1.3, s + 2), null, '#2478cc'); flBand(z.x, z.y, flE(n0, R * 0.42, 0.15, t * 1.7, s + 4), null, '#1a5aa8'); flBand(z.x, z.y, flE(30, R * 0.17, 0.16, t * 2, s + 6), null, '#0e2f68');
  wPix(); const n = Q === FXL[0] ? 50 : 105; for (const [o, c, w0] of [[0, '#6fd0ff', 3], [0.16, '#e8faff', 2]]) { X.fillStyle = c; for (let i = 0; i < 5; i++) for (let j = 0; j < n; j++) { const v = 0.92 - j / n * 0.8, a = i * TAU / 5 + tr * 5.5 + (1 - v) * 4.2 + o + 0.09 * Math.sin(j * 0.17 + i * 2 + t * 3), w = Math.max(1, Math.round(w0 * v)); if (o && (j + i * 5) % 23 > 15) continue; X.fillRect(Math.round(cx + Math.cos(a) * q * v), Math.round(cy + Math.sin(a) * q * v * 0.8), w, w); } } wBase();
}
ART_B.sfin = [60, 60, g => { po(g, [-20, 0, -12, -16, 4, -27, 9, -28, 8, -14, 14, 0], '#7f9fc0'); po(g, [-10, -3, -4, -13, 3, -18, 0, -3], '#a8c4e0', 0); }];
// 聖光柱:白色的心、金色的邊,底下張開;最後收成一條細線
function drawHoly(x, y, w, k, t) {
  const u = 1 - k, e = u < 0.18 ? 0.25 + u * 5 : u < 0.55 ? 1.12 - (u - 0.18) * 0.3 : Math.max(0.06, 1 - ease_((u - 0.5) / 0.5)), W = Math.max(1, Math.round(w * ART * e)), cx = Math.round(x * ART + WTX), cy = Math.round(y * ART + WTY), H = Math.round(640 * ART), up = t < 0.07 ? Math.round((1 - t / 0.07) * 560 * ART) : 0; X.globalAlpha = 1;
  if (!up) { const q = w * (0.9 + 2.2 * ease_(u / 0.6)); if (u < 0.62) { pel(x, y, q, q * 0.62, null, '#ffb62e', 2); pel(x, y, q * 0.72, q * 0.45, null, '#fff', 1); } if (u < 0.5) for (const [s, c] of [[1, '#ffc93c'], [0.72, '#fff']]) { const d = w * 3 * s * Math.sin(Math.min(1, u * 2.2) * Math.PI); pline([x - d, y, x + d, y], c, 1); pline([x - d * 0.55, y - d * 0.36, x + d * 0.55, y + d * 0.36], c, 1); pline([x - d * 0.55, y + d * 0.36, x + d * 0.55, y - d * 0.36], c, 1); } } wPix();
  for (const [c, d] of [['#ffb62e', 0], ['#ffe27a', 1], ['#fff6cf', Math.max(2, Math.round(W * 0.34))], ['#fff', Math.max(3, Math.round(W * 0.6))]]) { const h = W - d; if (h < 0) continue; X.fillStyle = c; X.fillRect(cx - h, cy - H, h * 2 + 1, H + 1 - up - (d > 1 ? 2 : 0)); if (W > 3 && !up) for (let i = 0; i < 6; i++) { const f = Math.round(pw(6 - i, 1.6) * 0.3 * W / 11); X.fillRect(cx - h - f, cy - i, (h + f) * 2 + 1, 1); } }
  if (W > 4 && !up) { X.fillStyle = '#ffd050'; for (let i = 0; i < 7; i++) { const s = (i * 5 % 7) / 7 * 1.7 - 0.85, v = (t * -520 + i * 61) % 240; X.fillRect(cx + Math.round(s * W), cy - 14 - Math.round(Math.abs(v)), 1, 9); } } wBase();
}
const crC = new Map();
function craterSpr(R, v) { // 被砸出來的坑:不規則的洞、翻起來的土塊、往外裂的縫
  const key = R * 8 + v; let c = crC.get(key); if (c) return c; const N = R * 4 + 4, o = N >> 1, rn = i => hash(i, v + 2, 17); c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), rad = a => 1 + 0.13 * Math.sin(a * 3 + v * 2) + 0.1 * Math.sin(a * 7 + v) + 0.06 * Math.sin(a * 13);
  g.fillStyle = '#3a2416'; for (let i = 0; i < 9; i++) { let a = i * TAU / 9 + rn(i) * 0.5, x = Math.cos(a) * R * 0.9, y = Math.sin(a) * R * 0.9; const L = R * (0.45 + rn(i + 20) * 0.6); for (let j = 0; j < L; j++) { if (j % 4 === 0) a += (rn(i * 31 + j) - 0.5) * 1.3; x += Math.cos(a); y += Math.sin(a); const w = j < L * 0.4 ? 2 : 1; g.fillRect(Math.round(o + x), Math.round(o + y * 0.62), w, w); } }
  for (let y = -R * 0.9 | 0; y <= R * 0.9; y++) for (let x = -R * 1.35 | 0; x <= R * 1.35; x++) { const a = Math.atan2(y / 0.62, x), q = Math.hypot(x, y / 0.62) / R / rad(a), dy = (y / 0.62) / R; if (q > 1.16) continue; const seg = (a / TAU * 13 + 13 | 0) % 13, up = rn(seg + 40); if (q > 1) { if (up < 0.35 && q > 1.06) continue; g.fillStyle = q > 1.1 ? '#4a2e1a' : dy < 0 ? '#8a5c34' : '#c2925a'; } else g.fillStyle = q > 0.84 ? dy < 0 ? '#5e3b20' : '#8a5c34' : q > 0.62 ? dy < -0.1 ? '#33200f' : '#4a2e1a' : '#1c100a'; g.fillRect(o + x, o + y, 1, 1); }
  if (crC.size > 90) crC.clear(); crC.set(key, c); return c;
}
function holySlam(p, x, y, w, r, d, big) { // 一道聖光砸到地上
  fxAdd({ k: 'holy', x, y, w, T: big ? 0.6 : 0.42 }); later(0.07, () => {
    const v = randi(0, 3); shake(big ? 16 : 8); sfx(big ? 'holyb' : 'boom', x); if (big) G.flash = Math.max(G.flash, 0.16);
    craterAt(x, y, big ? 176 : 108, big ? 2.4 : 1.6, 1); if (big) hitstop(0.09, 0.06);
    fxAdd({ k: 'spike', x, y, r: r * (big ? 1.15 : 1), T: big ? 0.34 : 0.24, s: v }); ringFx(x, y, r * 1.15, '#ffc93c', 0.28, 10);
    for (let i = big ? 26 : 13; i--;) { const a = rand(0, TAU), q = rand(90, big ? 420 : 300), s = rand(8, big ? 20 : 15); part(x + Math.cos(a) * w * 0.7, y + Math.sin(a) * w * 0.4, Math.cos(a) * q, Math.sin(a) * q * 0.5 - rand(230, big ? 620 : 470), rand(0.5, 0.85), s, pick(['#6b4526', '#8a5c34', '#c2925a', '#4a2e1a']), 0, 1250); }
    for (let i = big ? 22 : 10; i--;) { const a = rand(0, TAU), q = rand(200, 560); part(x, y - 6, Math.cos(a) * q, Math.sin(a) * q * 0.6 - rand(40, 240), rand(0.25, 0.5), rand(5, 9), pick(['#fff', '#ffe27a', '#ffc93c']), 0, 500); }
    eachNear(x, y - 10, r, q => { hitEnemy(q, d, p, { np: 1, stun: 0.5, a: Math.atan2(q.y - y, q.x - x), kb: big ? 420 : 160 }); }); hitProps(x, y, r * 0.6, p);
  });
}
function holyX(x, y, s) { // 小十字架:金邊白心,下面比較長
  const a = Math.round(x * ART + WTX), b = Math.round(y * ART + WTY), h = 3 + s * 2, w = 1 + s; wPix(); X.fillStyle = '#ff9a2e'; X.fillRect(a - 1, b - h * 2 - 1, 4, h * 2 + 2); X.fillRect(a - w - 1, b - h * 1.4 - 1 | 0, w * 2 + 4, 4); X.fillStyle = '#fff'; X.fillRect(a, b - h * 2, 2, h * 2); X.fillRect(a - w, b - h * 1.4 | 0, w * 2 + 2, 2); wBase();
}
function haloAt(p, r) { // 牧師腳下的金色光環,跟著人走
  zone({ x: p.x, y: p.y, r: 0, T: 1.9, k: 'halo', big: r + 700, up(z) { z.x = p.x; z.y = p.y; }, dr(z) {
    const g = ease_(z.t / 0.25) * (1 - ease_((z.t - 1.6) / 0.3)), R = r * g, a0 = z.t * 0.9, P = (a, m) => [z.x + Math.cos(a) * R * m, z.y + Math.sin(a) * R * m * 0.8]; if (R < 4) return; X.globalAlpha = 1;
    if (z.t < 0.75) drawHoly(z.x, z.y, 48, 1 - z.t / 0.75, z.t);
    pel(z.x, z.y, R, R * 0.8, null, '#ffc93c', 3); pel(z.x, z.y, R * 0.93, R * 0.744, null, '#fff6cf', 1); pel(z.x, z.y, R * 0.6, R * 0.48, null, '#ffc93c', 1);
    for (let i = 0; i < 8; i++) pline([...P(a0 + i * TAU / 8, 0.6), ...P(a0 + (i + 0.5) * TAU / 8, 0.92), ...P(a0 + (i + 1) * TAU / 8, 0.6)], '#ffe27a', 1);
    for (let i = 0; i < 4; i++) { const [x, y] = P(-a0 * 0.8 + i * TAU / 4, 1); holyX(x, y + 8, 2); } for (let i = 0; i < 7; i++) { const v = (z.t * 0.8 + i * 0.37) % 1, a = i * 2.4; if (v < 0.85) holyX(z.x + Math.cos(a) * R * 0.66, z.y + Math.sin(a) * R * 0.5 - v * 70, v < 0.7 ? 1 : 0); }
  } });
}

