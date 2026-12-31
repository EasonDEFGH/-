// ---------- 事件房:以前固定是祭壇,現在每次隨機一種 ----------
const EVN = { altar: '神祕祭壇', curse: '詛咒寶箱', wheel: '命運輪盤', shade: '影子對決', blood: '血之祭壇', solo: '一招挑戰', grow: '會長大的寶箱', lost: '迷路的夥伴' };
const FXEV = { curse: ['sflam', 'ghosty'], shade: ['sbirth'], blood: ['beam4'], grow: ['collect'] };
Object.assign(ART_P, {
  evmir: [150, 200, g => { po(g, [-58, 0, -50, -16, 50, -16, 58, 0], '#5a4a8a'); rr(g, -46, -168, 92, 156, 30, '#e0a83a'); rr(g, -37, -159, 74, 140, 24, '#a06a1a'); rr(g, -33, -155, 66, 132, 21, '#2a1a4a'); po(g, [-24, -60, -6, -150, 6, -150, -12, -60], 'rgba(190,150,255,.28)', 0); po(g, [0, -40, 16, -128, 22, -128, 8, -40], 'rgba(190,150,255,.2)', 0); po(g, [-16, -166, 0, -190, 16, -166, 0, -156], '#c08aff'); po(g, [-6, -168, 0, -181, 4, -168], '#f0dcff', 0); for (const s of [-1, 1]) { el(g, s * 46, -128, 7, 7, '#ffe14d'); el(g, s * 46, -52, 7, 7, '#ffe14d'); } }],
  evbowl: [150, 120, g => { rr(g, -34, -14, 68, 14, 3, '#6b5f80'); po(g, [-14, -14, -10, -40, 10, -40, 14, -14], '#857d9e'); po(g, [-52, -70, -40, -40, 40, -40, 52, -70], '#a49cc0'); el(g, 0, -70, 52, 15, '#c4bcdc'); el(g, 0, -70, 43, 11, '#ff3a5a'); el(g, -12, -73, 14, 3, '#ff9aa8', 0); for (const [x, h] of [[-32, 14], [6, 20], [30, 10]]) { rr(g, x - 3, -60, 6, h, 3, '#ff3a5a'); } po(g, [-8, -48, 0, -60, 8, -48, 0, -40], '#ffe14d'); }],
  evstel: [130, 130, g => { rr(g, -42, -14, 84, 14, 3, '#4a5a7a'); po(g, [-30, -14, -34, -84, -20, -104, 20, -104, 34, -84, 30, -14], '#7a8cb0'); po(g, [-24, -20, -27, -82, -16, -97, 16, -97, 27, -82, 24, -20], '#9fb2d4', 0); rr(g, -21, -84, 42, 42, 8, '#2a3450'); for (const [x, y] of [[-14, -30], [0, -26], [14, -30]]) el(g, x, y, 4, 4, '#ffe14d'); }],
  evbox: [96, 84, g => { rr(g, -32, -44, 64, 44, 4, '#c98a4a'); po(g, [-32, -44, -44, -58, -8, -56, 0, -44], '#e0a868'); po(g, [32, -44, 44, -58, 8, -56, 0, -44], '#d89a58'); rr(g, -4, -44, 8, 44, 0, '#f0d08a', 0); rr(g, -22, -28, 13, 9, 3, '#4a2c14'); rr(g, 9, -28, 13, 9, 3, '#4a2c14'); }],
  evwheel: [150, 60, g => { po(g, [-52, 0, -20, -40, 20, -40, 52, 0], '#6b4526'); po(g, [-34, -4, -13, -36, 0, -36, -8, -4], '#8a5c34', 0); rr(g, -58, -8, 116, 9, 3, '#8a5c34'); }]
});
Object.assign(ART_I, { evq: g => { po(g, [0, -30, 26, -15, 26, 15, 0, 30, -26, 15, -26, -15], '#6a3ab8'); po(g, [0, -24, 20, -12, 20, 11, 0, 23, -20, 11, -20, -12], '#8a5ae0', 0); gt(g, '?', 0, 1, 40, '#ffe14d'); } });
Object.assign(EN, { shade: { n: '影子', d: '長得跟你一樣,會用你的招式', art: 'ghost', c: ['#5a3a9a', '#c08aff'], hp: 640, dmg: 9, spd: 128, r: 18, xp: 26, ai: 'shade', heavy: 1, hid: 1 } });

// ---- 房間裡放什麼 ----
function evRoom(r) {
  const m = G.map; if (!m.evL || !m.evL.length) m.evL = shuffle(Object.keys(EVN)); const k = r.ev = G.evF || m.evL.pop(), x = r.cx, y = r.cy - 30; // evF:指定一種
  if (k === 'altar') addProp('altar', x, y); else if (k === 'lost') { const n = 6, w = randi(0, n - 1); for (let i = 0; i < n; i++) addProp('ev_box', x + (i % 3 - 1) * 190 + (i > 2 ? 46 : -46), r.cy + (i > 2 ? 96 : -76), { me: i === w ? 1 : 0, bad: i === w ? 0 : i % 2, wt: rand(0, 2) }); } else addProp('ev_' + k, x, k === 'wheel' ? y + 40 : y);
}
const evR = o => G.map.rooms.find(r => inRoom(r, o)) || G.room; // 東西在哪一間(轉輪盤的時候人可能已經走掉了)
function evGo(r, g, o) { // 關門開打
  const R = G.run; if (r.state === 'active' || G.room.state === 'active') return false; bagAll(); r.state = 'active'; G.room = r; r.goal = g; R.elK = 0; r.order = Math.min(6, Math.max(1, R.cl || 1)); R.hpMul = (1 + r.order * 0.07) * coopHp() * (R.hpA || 1); r.n = r.total = 0; r.sp = 0.5; r.bad = r.gOn = 0; r.mbT = 0; o.used = 1; setDoors(r, true);
  for (const p of G.players) if (!inRoom(r, p, 30)) { p.x = o.x + rand(-60, 60); p.y = o.y + 80; } for (const a of G.allies) if (!inRoom(r, a, 10)) { a.x = G.players[0].x; a.y = G.players[0].y; }
  const D = GOAL[g]; banner(D.n, D.s, '#ffe14d', 2.6); D.start(r, o); r.gOn = 1; return true;
}
function evEnd(r) { const o = r.evo; r.evo = null; for (const p of G.players) p.only = null; if (o && GOAL[r.goal] && GOAL[r.goal].end) GOAL[r.goal].end(r, o); }
const evN = (a, b) => Math.round((a + G.room.order * b + G.run.diff * 6) * coopMul() * hard().cnt), evAll = e => { for (const p of G.players) if (!p.down) e(p); };
const evWave = (r, L, n, x, y, R0) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + rand(-0.2, 0.2), u = clamp(x + Math.cos(a) * R0, r.x + 50, r.x + r.pw - 50), v = clamp(y + Math.sin(a) * R0 * 0.66, r.y + 56, r.y + r.ph - 36); queueSpawn(pick(L), u, v); vfx(() => pfx('ghosty', u, v, 1)); } r.n += n; };
const evLeft = r => Math.max(0, r.total - r.n) + G.en.length + G.spawns.length;

// ---- 要打的四種 ----
Object.assign(GOAL, {
  evc: { ev: 1, n: '詛咒寶箱', s: '把鬼全部打倒,寶箱才會打開', start(r, o) { r.evo = o; r.total = evN(14, 3); sfx('k_spok', o.x); vfx(() => { shok(o.x, o.y, 260, ['#f0dcff', '#a45cff', '#5a2ac0'], 0.5, 24); }); shake(5); },
    tick(r, dt) { const o = r.evo; if (r.n < r.total && r.sp <= 0 && G.en.length + G.spawns.length < 9) { r.sp = 1; evWave(r, ['ghost', 'ghost', 'skeleton', pick(G.map.th.en)], Math.min(9, r.total - r.n), o.x, o.y, 230); } return r.n >= r.total && !G.en.length && !G.spawns.length; },
    hud: r => '打倒所有的鬼!剩 ' + evLeft(r) + ' 隻', end(r, o) { sfx('k_chest', o.x); sfx('legend', o.x); o.open = 1; o.art = 'chestopen'; goldPop(o.x, o.y - 34, 180); for (let i = 0; i < 14; i++) drop('coin', o.x + rand(-60, 60), o.y + 30 + rand(-10, 40)); dropItem(o.x, o.y + 60, 1); relicNear(r, o); } },
  evs: { ev: 1, n: '影子對決', s: '打贏你的影子', start(r, o) { r.evo = o; r.total = r.n = 1; const L = alive(), n = L.length; sfx('k_shad', o.x); sfx('t_mirror', o.x); vfx(() => { for (let i = 0; i < 16; i++) part(o.x + rand(-34, 34), o.y - rand(20, 150), rand(-260, 260), rand(-260, 40), rand(0.5, 0.9), rand(6, 12), pick(['#e8d8ff', '#b06aff', '#fff', '#ffd66a']), 0, 700); }); rmProp(o); L.forEach((p, i) => { const x = r.cx + (i - (n - 1) / 2) * 130, y = r.cy + 10; vfx(() => { puff6(x, y - 20, 90, 'dark', 0.8); }); const e = spawnEnemy('shade', x, y); e.sh = p.h; e.own = p.i; e.wid = p.wid; e.L = Object.keys(p.sk); e.cd = 1 + i * 0.4; e.elite = null; e.hp = e.mhp = e.mhp * (n > 1 ? 0.8 : 1); }); for (const p of L) if (p.y < r.cy + 40) { p.y = Math.min(r.y + r.ph - 60, r.cy + 150); } },
    tick: r => !G.en.some(e => e.kind === 'shade' && !e.dead) && !G.spawns.some(s => s.kind === 'shade'), hud: () => '打贏你的影子!', end(r, o) { relicNear(r, o); } },
  evo: { ev: 1, n: '一招挑戰', s: '技能只剩抽到的那一招,但是冷卻快很多', start(r, o) { r.evo = o; r.total = evN(20, 5); evAll(p => { const L = Object.keys(p.sk); if (L.length) { p.only = pick(L); p.onT = G.t; p.scd[p.only] = 0; p.tm[p.only] = 1.4; } }); sfx('x_tick', o.x); later(1.1, () => sfx('x_tada', o.x)); r.sp = 1.6; },
    tick(r, dt) { if (r.n < r.total && r.sp <= 0 && G.en.length + G.spawns.length < 22) { const k = Math.min(r.total - r.n, randi(5, 8)); r.n += k; r.sp = 0.9; spawnGroup(r, k); } return r.n >= r.total && !G.en.length && !G.spawns.length; },
    hud: r => '只能用一招!剩 ' + evLeft(r) + ' 隻', end(r, o) { rmPropFx(o); addPend(2); toast('挑戰成功!多升 2 級', '#ffe14d', 4); addProp('chest', o.x, o.y + 10, { n: 2, min: 1 }); } },
  evg: { ev: 1, n: '會長大的寶箱', s: '等越久東西越好,但是怪也越多。想拿就去打開', start(r, o) { r.evo = o; o.used = 0; o.gw = 0; o.gt = 0; o.on = 1; o.verb = '打開'; r.total = r.n = 1; r.sp = 1.2; },
    tick(r, dt) { const o = r.evo; if (!o.opn) { if (o.gw < 4) { o.gt += dt; if (o.gt >= 6) { o.gt = 0; o.gw++; o.gT = G.t; sfx('h_pop', o.x); vfx(() => { spk5(o.x, o.y - 30, 90 + o.gw * 16, 'gold'); shok(o.x, o.y, 110 + o.gw * 24, ['#fff', '#b8ff8a', '#4ac85a'], 0.35, 14); }); } } if (r.sp <= 0 && G.en.length + G.spawns.length < 8 + o.gw * 4 && (o.sn || 0) < evN(44, 6)) { const n = 3 + o.gw + G.run.diff; r.sp = 2.4 - o.gw * 0.25; o.sn = (o.sn || 0) + n; spawnGroup(r, n); /* 有上限:不能一直不開,賴著刷經驗 */ } return false; } return !G.en.length && !G.spawns.length; },
    hud: r => { const o = r.evo; return !o ? '' : o.opn ? '打倒剩下的 ' + evLeft(r) + ' 隻!' : o.gw > 3 ? '寶箱長到最大了,快打開!' : '寶箱正在長大…去打開,或是再等等'; }, end(r, o) { rmPropFx(o); } }
});
const rmPropFx = o => { vfx(() => { puff6(o.x, o.y - 30, 70, 'pur', 0.6); }); rmProp(o); };
PUFP.pur = ['#fdf4ff', '#e4c4ff', '#b88af0', '#7a4ac8', '#4a2a8a'];
function relicNear(r, o) { if (!rlOk()) { dropItem(o.x, o.y + 80, 2); return; } let x = r.cx, y = o.y + 128; if (solidPx(x, y) || dist({ x, y }, o) < 80) { const q = freeSpot(r, 150); x = q.x; y = q.y; } G.run.rlW = 0; later(0.5, () => relicAt(x, y)); }
function evOpenGrow(p, o) { // 打開長大的寶箱:長越大,裡面的東西越好
  const g = o.gw, r = G.room; o.opn = 1; o.used = 1; o.art = 'chestopen'; sfx('k_chest', o.x); if (g > 1) sfx('legend', o.x); goldPop(o.x, o.y - 34, 110 + g * 34); shake(3 + g); for (let i = 0; i < 6 + g * 7; i++) drop('coin', o.x + rand(-70, 70), o.y + 30 + rand(-10, 50)); for (let i = 0; i < 1 + (g > 0) + (g > 2); i++) dropItem(o.x + rand(-40, 40), o.y + 56, g > 3 && !i ? 3 : g > 1 ? 1 : 0); if (g > 1) { addPend(1); toast('寶箱裡有升級!', '#ffe14d', 3); } if (g > 2) relicNear(r, o); r.sp = 99;
}

// ---- 互動 ----
Object.assign(PROPS, {
  ev_curse: { art: 'chest', solid: 1, r: 34, h: 74, lab: '詛咒寶箱', verb: '打開', can: o => !o.used && G.room.state !== 'active', use(p, o) { evGo(G.room, 'evc', o); } },
  ev_shade: { art: 'evmir', solid: 1, r: 42, h: 176, lab: '影子鏡', verb: '挑戰影子', can: o => !o.used && G.room.state !== 'active', use(p, o) { evGo(G.room, 'evs', o); } },
  ev_solo: { art: 'evstel', solid: 1, r: 36, h: 150, lab: '一招挑戰', verb: '開始挑戰', can: o => !o.used && G.room.state !== 'active', use(p, o) { evGo(G.room, 'evo', o); } },
  ev_grow: { art: 'chest', solid: 1, r: 34, h: 74, lab: '小小的寶箱', verb: '叫醒它', can: o => !o.used && !o.opn && (o.on || G.room.state !== 'active'), use(p, o) { if (o.on) evOpenGrow(p, o); else evGo(G.room, 'evg', o); } },
  ev_blood: { art: 'evbowl', solid: 1, r: 38, h: 116, lab: '血之祭壇', verb: '用四成的血換寶物', can: o => !o.used, use(p, o) { evBlood(p, o); } },
  ev_wheel: { art: 'evwheel', solid: 1, r: 40, h: 250, lab: '命運輪盤', verb: '轉一次', can: (o, p) => !(o.spT > G.t) && !(o.sp && p && o.sp[p.i]), use(p, o) { evSpin(p, o); } },
  ev_box: { art: 'evbox', solid: 1, r: 26, h: 62, lab: '', verb: '找找看', can: o => !o.used, use(p, o) { evBox(p, o); } }
});
function evBlood(p, o) {
  if (p.hp < p.s.hp * 0.42 || !rlOk()) { sfx('no'); if (!NET || p.i === NET.me) toast(rlOk() ? '血不夠,補滿一點再來' : '寶物已經拿滿了', '#ff8a8a'); return; } p.hp -= p.s.hp * 0.4; num(p.x, p.y - 80, '-' + fmt(p.s.hp * 0.4), '#ff5a62', 1); o.used = 1; o.lab = '血之祭壇(用過了)'; sfx('k_bite', o.x); sfx('ult', o.x); p.hurtT = 0.3;
  vfx(() => { for (let i = 0; i < 16; i++) fxAdd({ k: 'evdrop', x: p.x + rand(-14, 14), y: p.y - rand(14, 50), x2: o.x + rand(-20, 20), y2: o.y - 70, s: rand(-60, 60), d: i * 0.025, T: 0.42 + i * 0.025 }); }); later(0.75, () => { vfx(() => { burst(o.x, o.y - 70, 22, ['#ff3a5a', '#ff8a9a', '#ff2a4a', '#fff'], 330, 9, 0.7, 0, 500); spk5(o.x, o.y - 74, 90, 'gold'); shok(o.x, o.y, 170, ['#fff', '#ff8a9a', '#ff2a4a'], 0.4, 16); }); relicNear(evR(o), o); });
}
FX3.evdrop = (f, k) => { const t = f.T - f.t - f.d; if (t < 0) return; const u = Math.min(1, t / 0.42), v = u * u, x = lerp(f.x, f.x2, v), y = lerp(f.y, f.y2, v) - Math.sin(u * Math.PI) * 84, w = 7.5 * (1 - u * 0.35); pel(x, y, w + 2, w + 2, '#a01030'); pel(x, y, w, w, '#ff3a5a'); pel(x - 1.5, y - 1.5, 1.6, 1.6, '#ffc0cc'); };
function evBox(p, o) { // 夥伴躲在其中一個箱子
  o.used = 1; sfx('crate', o.x); vfx(() => burst(o.x, o.y - 20, 12, ['#c98a4a', '#e0a868', '#f0d08a'], 260, 9, 0.5, 0, 300)); rmProp(o); if (o.me) { sfx('win', o.x); popX(o.x, o.y - 10, 90, 'conf'); const h = pick(HEROK.filter(h => !G.players.some(p => p.h === h))); G.allies.push({ k: 'comp', h, x: o.x, y: o.y, p, cd: 0, walk: 0, face: 1, wid: ownId(h), mul: 0.45 }); statUp('rescue'); toast('找到' + HEROES[h].n + '了!會跟著你打到過關,還送你謝禮', '#6fe87a', 5); dropItem(o.x, o.y + 40, 2); drop('heal', o.x + 30, o.y + 30); for (let i = 0; i < 8; i++) drop('coin', o.x, o.y + 20); for (const q of G.props) if (q.k === 'ev_box' && !q.gone) later(rand(0.2, 0.7), () => { vfx(() => burst(q.x, q.y - 20, 8, ['#c98a4a', '#e0a868'], 200, 8, 0.4)); rmProp(q); }); return; }
  if (o.bad) { toast('不是這個…是怪物!', '#ff8a8a'); for (let i = 0; i < 3; i++) queueSpawn(pick(G.map.th.en), o.x + rand(-50, 50), o.y + rand(-40, 40)); } else { toast('不是這個,不過有金幣', '#ffe14d'); for (let i = 0; i < 6; i++) drop('coin', o.x, o.y + 10); }
}

// ---- 輪盤 ----
const WHI = ['gold', 'heal', 'skull', 'gift', 'bomb', 'chest', 'star', 'skull'], WHC = ['#ffd12e', '#e8465a', '#5a3a9a', '#3a9ad8', '#e8743b', '#c98a3a', '#4caf50', '#5a3a9a'], WHR = 92;
function evSpin(p, o) { const i = randi(0, 7); (o.sp = o.sp || {})[p.i] = 1; o.a0 = (o.a1 || 0) % TAU; o.a1 = 5 * TAU + TAU * 0.75 - TAU * (i + 0.5) / 8; o.t0 = G.t; o.spT = G.t + 3.9; o.win = -1; sfx('w_fan', o.x); for (let j = 0; j < 14; j++) later(0.1 + pw(j / 14, 1.8) * 2.8, () => sfx('x_tick', o.x)); later(3.1, () => { o.win = i; o.wT = G.t; evPrize(p, o, i); if (G.players.every(q => o.sp[q.i])) o.used = 1; }); }
const whAng = o => { if (o.t0 == null) return (o.t || 0) * 0.12; const u = clamp((G.t - o.t0) / 3, 0, 1); return o.a0 + (o.a1 - o.a0) * (1 - pw(1 - u, 3)); };
function evPrize(p, o, i) { // 轉到什麼
  const r = evR(o), x = o.x, y = o.y, k = WHI[i], good = k !== 'skull' && k !== 'bomb'; sfx(good ? 'x_tada' : 'k_spok', x); if (good) vfx(() => { spk5(x, y - 138 - WHR, 100, 'gold'); popX(x, y - 138, 90, 'conf', 1); });
  if (k === 'gold') { toast('金幣雨!', '#ffe14d', 4); for (let j = 0; j < 30; j++) later(j * 0.05, () => { const q = { x: clamp(x + rand(-330, 330), r.x + 50, r.x + r.pw - 50), y: clamp(y + rand(-60, 190), r.y + 60, r.y + r.ph - 30) }; vfx(() => fxAdd({ k: 'evcoin', x: q.x, y: q.y, T: 0.36 })); later(0.34, () => { drop('coin', q.x, q.y); if (j % 3 < 1) sfx('coin', q.x); }); }); }
  else if (k === 'heal') { toast('大家都補滿血了!', '#6fe87a', 4); evAll(q => { heal(q, q.s.hp); vfx(() => popX(q.x, q.y - 20, 90, 'green', 1)); }); }
  else if (k === 'gift') { toast('轉到寶物了!', '#ffe14d', 4); relicNear(r, { x, y: y - 10 }); }
  else if (k === 'chest') { toast('掉出好裝備!', '#ffe14d', 4); for (let j = 0; j < 3; j++) dropItem(x + (j - 1) * 60, y + 70, j ? 1 : 3); }
  else if (k === 'star') { toast('多升 2 級!', '#ffe14d', 4); addPend(2, p); }
  else if (k === 'bomb') { toast('糟糕,是炸彈雨!', '#ff8a8a', 4); const D = 16 * enemyDmgMul(G.run.lv) * hard().dmg * G.run.mk; for (let j = 0; j < 16; j++) later(0.3 + j * 0.22, () => { const q = pick(alive()) || p, u = clamp(q.x + rand(-150, 150), r.x + 50, r.x + r.pw - 50), v = clamp(q.y + rand(-110, 110), r.y + 50, r.y + r.ph - 30); tele({ s: 'circle', x: u, y: v, r: 78, T: 0.95, d: D, src: '炸彈雨', fn: () => boomFx(u, v, 88) }); lob(u, v - 420, u, v, 0.95, 'bomb', () => { }, 0, 0.9); }); }
  else { toast('糟糕,菁英怪跑出來了!打倒有獎勵', '#ff8a8a', 4); const q = freeSpot(r, 110, 160); queueSpawn(pick(G.map.th.en), q.x, q.y, { elite: 1, evw: 1 }); }
}
FX3.evcoin = (f, k) => { const u = 1 - k, x = f.x + 40 * k, y = f.y - 340 * k; ds(bspr('coinb'), x, y, 0.7 * Math.abs(Math.cos(u * 14)) + 0.1, 0.7); };
function drawWheel(o) {
  const x = o.x, y = o.y - 138, R = WHR, ang = whAng(o), won = o.win >= 0 && G.t - o.wT < 1.6; pel(x, y, R + 15, R + 15, OUT); pel(x, y, R + 11, R + 11, '#b8741a'); pel(x, y, R + 6, R + 6, '#ffd66a');
  for (let i = 0; i < 8; i++) { const a = ang + i * TAU / 8, P = [x, y]; for (let j = 0; j <= 5; j++) P.push(x + Math.cos(a + j / 5 * TAU / 8) * R, y + Math.sin(a + j / 5 * TAU / 8) * R); hardPoly(P, won && i === o.win && G.t * 6 % 2 < 1 ? '#fff6c4' : WHC[i], 1); }
  for (let i = 0; i < 8; i++) { const a = ang + i * TAU / 8; pline([x, y, x + Math.cos(a) * R, y + Math.sin(a) * R], OUT, 1); } for (let i = 0; i < 8; i++) { const a = ang + (i + 0.5) * TAU / 8; ds(WHI[i] === 'chest' ? prop('chest') : icon(WHI[i]), x + Math.cos(a) * R * 0.66, y + Math.sin(a) * R * 0.66 + (WHI[i] === 'chest' ? 13 : 0), WHI[i] === 'chest' ? 0.46 : 0.6); }
  for (let i = 0; i < 16; i++) { const a = i * TAU / 16; pel(x + Math.cos(a) * (R + 9), y + Math.sin(a) * (R + 9), 4, 4, (i + (G.t * (o.spT > G.t ? 12 : 3) | 0)) % 2 ? '#fff6c4' : '#e8465a'); } pel(x, y, 14, 14, OUT); pel(x, y, 10, 10, '#ffd66a'); hardPoly([x - 15, y - R - 26, x + 15, y - R - 26, x, y - R + 12], OUT, 1); hardPoly([x - 10, y - R - 22, x + 10, y - R - 22, x, y - R + 5], '#ff4a5a', 1);
}
const CURC = { d: '#2a1058', a: '#b06aff', b: '#e0b8ff', c: '#d8a8ff', f: '#5a2ac0', g: '#3a1a80' };
function evPre(o) { // 畫在東西後面
  if (o.k === 'ev_curse' && !o.open) { X.globalAlpha = 0.9; sigil(o.x, o.y + 2, 100 + (o.used ? 16 : 0), o.t, 1, CURC, 6); X.globalAlpha = 1; for (const s of [-1, 1]) fxDraw('sflam', o.x + s * 62, o.y + 2, o.t + (s > 0 ? 0.2 : 0), 0.65); }
}
function evTop(o) { // 畫在東西前面
  const x = o.x, y = o.y, t = o.t; if (o.k === 'ev_wheel') drawWheel(o);
  else if (o.k === 'ev_curse' && !o.open) { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = x + s * (i - 3) * 11, v = y - 26 + (i - 3) * 6 + Math.abs(i - 3) * -1; pel(u, v, 6, 4.5, OUT); pel(u, v, 4, 2.6, i % 2 ? '#d8c8f0' : '#a890d0'); } pel(x, y - 26, 9, 9, OUT); pel(x, y - 26, 7, 7, '#b06aff'); pel(x - 2, y - 28, 2, 2, '#fff'); }
  else if (o.k === 'ev_shade' && !o.used) { const n = G.players.length, h = G.players[Math.floor(G.t / 2) % n].h, b = Math.sin(t * 2) * 2, s = tinted('sd' + h, heroSpr(h, 0), '#1a0c34', 0.86); ds(s, x, y - 40 + b, -0.84, 0.84); shEyes(x, y - 40 + b, 0.84, -1); if (D60 && chance(0.12)) part(x + rand(-24, 24), y - 30, rand(-8, 8), -40, 0.8, 6, pick(['#c08aff', '#7a4ac8'])); }
  else if (o.k === 'ev_solo' && !o.used) { const L = [...new Set(G.players.flatMap(p => Object.keys(p.sk)))]; if (L.length) ds(icon(SKILLS[L[Math.floor(G.t * 3) % L.length]].i), x, y - 63, 0.62); }
  else if (o.k === 'ev_blood' && !o.used) { const b = Math.sin(t * 2.4) * 4, k = RELK[Math.floor(G.t * 1.4) % RELK.length]; ds(tinted('rq' + k, icon(RELIC[k][1]), '#ff3a5a', 0.45), x, y - 112 + b, 0.66); }
  else if (o.k === 'ev_grow' && o.on && !o.opn) { const g = clamp(o.gt / 6, 0, 1); if (o.gw < 4) { gbar(x, y - 66 - o.gw * 13, 70, g, '#6fe87a'); } if (D60 && chance(0.2)) part(x + rand(-34, 34), y - rand(0, 40), 0, -50, 0.6, 6, pick(['#b8ff8a', '#ffe14d', '#fff'])); }
  else if (o.k === 'ev_box' && o.me) { const q = (t + o.wt) % 3; if (q < 0.7) { for (const s of [-1, 1]) { const u = ((q * 2.4 + (s > 0 ? 0.4 : 0)) % 1); pel(x + s * (30 + u * 16), y - 34 + u * u * 30 - u * 14, 3.4, 4.4, '#2f8fe0'); pel(x + s * (30 + u * 16), y - 35 + u * u * 30 - u * 14, 1.8, 2.4, '#c4f0ff'); } } }
}
const evScale = o => o.k === 'ev_grow' ? 0.78 + (o.gw || 0) * 0.2 + (o.gT ? Math.max(0, 0.3 - (G.t - o.gT)) * Math.sin((G.t - o.gT) * 40) : 0) + (o.on && !o.opn ? Math.sin(G.t * 6) * 0.03 : 0) : 1, evShake = o => o.k === 'ev_box' && o.me && (o.t + o.wt) % 3 < 0.7 ? Math.sin(G.t * 46) * 2.4 : 0;

// ---- 影子:外表是你,招式也是你的 ----
const shEyes = (x, y, s, f) => { for (const q of [-5, 7]) { prect(x + f * q * s - 3 * s, y - 42 * s, 5 * s, 6 * s, '#ff9af0'); prect(x + f * q * s - 1.6 * s, y - 41 * s, 2 * s, 2 * s, '#fff'); } };
function drawShade(e, sh) {
  const mv = e.stunT > 0 || e.freezeT > 0 ? 0 : 1, f = mv ? 1 + Math.floor(e.t * 8) % 4 : 0, y = e.y + Math.sin(e.t * 3) * 1.5; X.globalAlpha = 0.8; ds(sh, e.x, e.y, 1.05); X.globalAlpha = 1; pel(e.x, e.y, 27, 13, null, '#b06aff', 1); if (e.lp > 0 || e.gh > 0) for (let i = 1; i < 5; i++) { X.globalAlpha = 0.5 - i * 0.1; ds(tinted('sd' + e.sh, heroSpr(e.sh, 0), '#1a0c34', 0.86), e.x - (e.lx || 0) * i * 15, y - (e.ly || 0) * i * 15, e.face, 1); } X.globalAlpha = 1;
  const s = e.flash > 0 ? tinted('sdf' + e.sh, heroSpr(e.sh, 0), '#ffffff', 0.8) : e.freezeT > 0 ? tinted('sdi' + e.sh, heroSpr(e.sh, 0), '#6fd0ff', 0.7) : tinted('sd' + e.sh + f, heroSpr(e.sh, f), '#1a0c34', 0.86); ds(s, e.x, y, e.face, 1); if (!(e.flash > 0)) shEyes(e.x, y, 1, e.face); drawHeld(e, e.wid, e.x, y - 20, 0.75);
  if (D60 && chance(0.25)) part(e.x + rand(-16, 16), y - rand(4, 50), rand(-14, 14), -46, 0.6, 7, pick(['#7a4ac8', '#b06aff', '#4a2a8a'])); const w = 78, v = e.y - 92; prect(e.x - w / 2, v, w, 8, '#3a2438', OUT); prect(e.x - w / 2, v, w * clamp(e.hp / e.mhp, 0, 1), 8, '#b06aff'); if (e.icT > G.t && e.ic) { const q = Math.min(1, (e.icT - G.t) * 5), z = Math.min(1, (0.85 - (e.icT - G.t)) * 8); ds(icon(e.ic), e.x, v - 34, 0.7 * z * q); } if (e.rxC > G.t || e.rxT > G.t) rxDraw(e);
}
function shadeAI(e, p, dt) { // 影子怎麼打:普攻看你拿什麼武器、技能看你學了什麼
  const W = WPN[e.wid] || WPN[p.wid], mel = W.k === '近戰', dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, a = Math.atan2(dy, dx), S = e.spd * (e.slowT > 0 ? 0.6 : 1); e.cd -= dt * hard().act; if (e.gh > 0) e.gh -= dt; if (e.swT > 0) e.swT -= dt; e.aim = a; if (Math.abs(dx) > 6 && !(e.lp > 0)) e.face = dx > 0 ? 1 : -1;
  let vx = 0, vy = 0; if (e.st > 0) { e.st -= dt; if (e.st <= 0 && e.fn) { const f = e.fn; e.fn = null; f(); } } else if (e.lp > 0) { e.lp -= dt; vx = e.lx * 620; vy = e.ly * 620; } else { const want = mel ? 90 : 250, k = d > want + 40 ? 1 : d < want - 60 ? -0.8 : 0, o = Math.sin(e.t * 0.9) > 0 ? 1 : -1; vx = ux * S * k - uy * S * 0.6 * o * (k ? 0.4 : 1); vy = uy * S * k + ux * S * 0.6 * o * (k ? 0.4 : 1);
    if (e.cd <= 0) { e.n = (e.n || 0) + 1; const L = e.L.length ? e.L : null; if (L && e.n % 3 === 0) { e.cd = rand(2, 2.7); shSkill(e, p, L[(e.n / 3 - 1) % L.length], a); } else if (mel && d > 190) { e.cd = 0.5; e.lp = Math.min(0.34, (d - 80) / 620); e.lx = ux; e.ly = uy; sfx('dash', e.x); } else { e.cd = rand(1.1, 1.7); shHit(e, p, W, mel, a); } } }
  if (vx || vy) moveEnt(e, vx * dt, vy * dt, 16);
}
function shHit(e, p, W, mel, a) { const D = e.dmg; if (mel) { const r = clamp(W.r * 1.05, 110, 170); e.st = 0.42; e.swA = a; tele({ s: 'cone', x: e.x, y: e.y - 10, a, len: r, w: 0.85, T: 0.42, d: D, src: '你的影子', by: e }); e.fn = () => { e.swT = e.swD = 0.22; e.swA = a; e.swS = -(e.swS || 1); sfx('w_big', e.x); vfx(() => fxAdd({ k: 'slash', x: e.x, y: e.y - 22, a, r, arc: 2.1, T: 0.24, s: e.swS, c: '#b06aff', o: e })); }; return; }
  const n = 3 + (G.run.diff > 0 ? 2 : 0), b = W.sp || 'evil'; e.st = 0.34; e.fn = () => { e.swT = e.swD = 0.2; e.swA = a; sfx('w_dark', e.x); const A = Math.atan2(p.y - e.y, p.x - e.x); for (let i = 0; i < n; i++) eshot(e.x + Math.cos(A) * 18, e.y - 22, A + (i - (n - 1) / 2) * 0.22, 285, D * 0.9, 'shorb', 3, 10); }; }
function shSkill(e, p, k, a) { // 用你的技能:先在頭上秀出圖示,紅圈到了就打
  const q = PLN(e.own) || p, s = shapeOf(q, k) || { R: 200, s: 90 }, D = e.dmg * 1.25, x = e.x, y = e.y - 8; e.ic = SKILLS[k].i; e.icT = G.t + 0.85; e.st = 0.75; sfx('k_shad', x); const boom = (u, v, r) => { sfx('b_soul', u); vfx(() => { popX(u, v, r * 1.05, 'vio', 1); shok(u, v, r * 1.1, ['#fff', '#c08aff', '#5a2ac0'], 0.3, 12); }); };
  if (s.as || s.w) { const L = Math.min(560, s.R * 1.1), w = clamp(s.w || 60, 50, 110), as = (s.as && s.as.length ? s.as : [0]).slice(0, 5); for (const b of as) tele({ s: 'line', x, y, a: a + b, len: L, w, T: 0.75, d: D, src: '你的影子', by: e, fn: o => { for (let j = 1; j < 6; j++) later(j * 0.03, () => boom(x + Math.cos(o.a) * L * j / 5.4, y + Math.sin(o.a) * L * j / 5.4, w * 0.62)); } }); return; }
  if (s.c) { const r = clamp(s.c, 110, 190); tele({ s: 'circle', x, y, r, T: 0.75, d: D, src: '你的影子', by: e, fn: () => boom(x, y, r) }); return; }
  const r = clamp(s.s || 80, 66, 125); for (let j = 0; j < 3; j++) later(j * 0.34, () => { if (e.dead) return; const u = p.x + (p.gx || 0) * 60, v = p.y + (p.gy || 0) * 50; tele({ s: 'circle', x: u, y: v, r, T: 0.75, d: D, src: '你的影子', by: e, fn: () => boom(u, v, r) }); }); e.st = 1.1;
}
Object.assign(ART_B, { shorb: [44, 44, g => { el(g, 0, 0, 17, 17, '#4a2a8a'); el(g, 0, 0, 11, 11, '#b06aff', 0); el(g, -4, -4, 4.5, 4.5, '#fff', 0); }] });

// ---- 一招挑戰:抽到的那一招在頭上轉出來 ----
function drawOnly(p, y) { if (!p.only) return; const t = G.t - p.onT; if (t > 2.4) return; const L = Object.keys(p.sk), k = t < 1.1 ? L[Math.floor(pw(t / 1.1, 0.6) * 22) % L.length] : p.only, g = Math.min(1, t * 8, (2.4 - t) * 5), z = t > 1.1 ? 1 + Math.max(0, 0.3 - (t - 1.1)) * 1.6 : 1; ds(icon(SKILLS[k].i), p.x, y - 112, 0.95 * g * z); }
const onlyNo = (p, k) => p.only && k !== p.only;
