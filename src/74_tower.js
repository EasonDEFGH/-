'use strict';
// ---------- 怪物塔:一層一間房,一直往上爬。每 10 層有頭目,打過就可以從那裡開始 ----------
// ---------- 今日挑戰:每天換一關和兩個特別規則,第一次通過送傳說裝備 ----------
const MODS = { // 特別規則。g:對玩家有好處的、foe:怪物出現時、run:玩家的加成
  fast: { n: '飛毛腿', d: '怪物跑得比較快', i: 'mspd', foe(e) { e.spd *= 1.35; } }, big: { n: '巨大化', d: '怪物變大隻,血也變多', i: 'hp', foe(e) { e.sc *= 1.35; e.r *= 1.25; e.h *= 1.35; e.hp = e.mhp *= 1.5; e.spd *= 0.9; } },
  mini: { n: '迷你大軍', d: '怪物變小隻,但是多很多', i: 'n_allup' }, boom: { n: '臨死一炸', d: '怪物倒下以後會爆炸', i: 'bomb' }, rock: { n: '天降石頭', d: '頭上會一直掉石頭', i: 'meteor' }, elite: { n: '菁英很多', d: '菁英怪物變多', i: 'crit' },
  gold: { n: '金幣雨', d: '怪物會掉很多金幣', i: 'gold', g: 1 }, cool: { n: '快速準備', d: '技能和大招更快準備好', i: 'cdr', g: 1, run: { cdr: 35 } }, atk: { n: '力大無窮', d: '你的攻擊變高很多', i: 'atk', g: 1, run: { 'atk%': 45 } }, heart: { n: '愛心多多', d: '怪物常常掉愛心', i: 'heal', g: 1 }, spd: { n: '順風跑', d: '你跑得比較快', i: 'arrows', g: 1, run: { mspd: 25 } },
};
const MODB = Object.keys(MODS).filter(k => !MODS[k].g), MODG = Object.keys(MODS).filter(k => MODS[k].g), hasMod = k => G.run && G.run.mods && G.run.mods.includes(k);
function setMods(R, L) { // 換特別規則:先拿掉舊的加成,再加上新的
  for (const s of [-1, 1]) { if (s > 0) R.mods = L; for (const k of R.mods || []) for (const q in MODS[k].run || {}) for (const p of G.players) p.run[q] = (p.run[q] || 0) + MODS[k].run[q] * s; } G.players.forEach(p => recalc(p));
}
function modFoe(e) { if (e.boss || !e.def.dmg) return; for (const k of G.run.mods) if (MODS[k].foe) MODS[k].foe(e); }
function modKill(e) {
  if (e.quiet || e.boss) return; if (hasMod('gold') && chance(0.45)) drop('coin', e.x, e.y); if (hasMod('heart') && chance(0.03)) drop('heal', e.x, e.y);
  if (hasMod('boom') && e.def.dmg && chance(0.6) && G.tele.length < 14) { const x = e.x, y = e.y; tele({ s: 'circle', x, y, r: 70, T: 0.75, d: gDmg(8), src: '怪物爆炸', fn: () => boomFx(x, y, 70) }); }
}
function modTick(R, r, dt) { if (hasMod('rock') && r.state === 'active' && r.goal !== 'storm' && (R.rkT = (R.rkT || 2) - dt) <= 0) { R.rkT = rand(0.8, 1.4); const p = pick(alive()); if (p) { const x = clamp(p.x + rand(-260, 260), r.x + 60, r.x + r.pw - 60), y = clamp(p.y + rand(-200, 200), r.y + 70, r.y + r.ph - 50); if (!solidPx(x, y)) rockFall(x, y, rand(60, 84), 1.1); } } }

// ---------- 怪物塔 ----------
const TWN = 100, twLv = f => Math.max(1, Math.round(2 + f * 0.25)), twOpen = () => !!SV.clear[0][2], dayOpen = () => !!SV.clear[0][1], twBoss = f => (Math.ceil(f / 10) - 1) % STAGES.length;
Object.assign(PROPS, { stairs: { r: 34, h: 110, noL: 1, touch(p, o) { if (!o.go && !IRIS && G.run && G.run.tower) { o.go = 1; sfx('level'); IRIS = { t: 0, go: () => towerGo(G.run.tower.f + 1) }; } } } });
ART_P.stairs = [110, 124, g => { po(g, [-46, 0, -46, -78, -30, -104, 0, -114, 30, -104, 46, -78, 46, 0], '#8a82a5'); po(g, [-33, 0, -33, -72, -20, -92, 0, -100, 20, -92, 33, -72, 33, 0], '#fff0a8'); el(g, 0, -70, 17, 20, '#fff', 0); for (let i = 0; i < 5; i++) rr(g, -31 + i * 3, -14 - i * 13, 62 - i * 6, 13, 1, i % 2 ? '#c8a86a' : '#e0c488'); for (const s of [-1, 1]) for (const y of [-20, -46, -70]) rr(g, s * 40 - 5, y, 10, 7, 1, '#6a6288', 0); }];
ART_I.tower = g => { rr(g, -17, -16, 34, 42, 3, '#a89fc0'); for (const x of [-20, -5, 10]) rr(g, x, -26, 10, 12, 1, '#c8c0dc'); po(g, [0, -26, 0, -40, 15, -34, 0, -29], '#ff5a62'); for (const [x, y] of [[-10, -8], [3, -8], [-10, 5]]) rr(g, x, y, 7, 8, 1, '#ffe14d'); rr(g, -1, 10, 12, 16, 2, '#5a4a7a'); };
ART_I.heal = g => { g.lineWidth = 4; heart(g, 0, 0, 19, '#ff5a7a'); el(g, -9, -9, 5, 4, '#ffc4d0', 0); };
ART_I.day = g => { rr(g, -24, -20, 48, 44, 5, '#fff'); rr(g, -24, -20, 48, 15, 5, '#e8453a'); for (const x of [-12, 12]) rr(g, x - 3, -28, 6, 14, 2, '#d5dae3'); star(g, 0, 10, 13, '#ffc42e'); };
function startTower(from) {
  startRun(0, 0); const R = G.run; R.tower = { from, f: from, old: SVS().map(s => s.tw), bag: [] }; R.mods = []; if (from > 1) { addPend(Math.min(8, Math.floor(from / 10) * 2)); R.ask = 1; } towerGo(from);
}
function towerGo(f) { // 蓋出第 f 層
  const R = G.run, T = R.tower, bf = f % 10 === 0, bs = twBoss(f), last = R.stage; let s = bs; if (!bf) do s = randi(0, STAGES.length - 1); while (s === last); bagAll(); const sk = skyOf(G.map.th.deco).c; for (const c of G.map.chunks.values()) if (c !== sk && c.width) c.width = c.height = 0;
  for (const k of ['en', 'shots', 'es', 'lobs', 'zones', 'tele', 'picks', 'props', 'spawns', 'solids']) G[k] = []; G.boss = G.air = null; G.lure = []; G.nums = []; G.parts = []; G.fx = G.fx.filter(q => G.players.includes(q.o)); calmCam(); grid.clear(); if (f === T.from || f % 10 === 1) needFx(bs);
  const th = STAGES[s], m = G.map = newMap(40, 32, th), r = addRoom(m, bf ? 'boss' : 'fight', 20, 16); r.seen = true; r.state = 'wait'; r.wt = 1.5; r.links = []; R.stage = s; T.f = f; T.up = 0; R.cl = 1 + Math.floor(f % 10 / 3); G.room = r; towerLv(R, f);
  if (!T.bag.length) T.bag = shuffle([...Object.keys(GOAL).filter(k => !GOAL[k].ev), 'clear', 'survive', 'nest', 'elite']); r.goal0 = T.bag.pop(); shapeRoom(m, r); fillRoom(r, th, 1);
  setMods(R, f < 4 || bf ? [] : f < 40 ? [pick(chance(0.65) ? MODB : MODG)] : [pick(MODB), pick(MODG)]); plSpread(r.cx, r.y + r.ph - 120, 40, 0, 1); G.players.forEach(p => { p.tr.length = 0; p.car = null; p.dashT = 0; p.inv = Math.max(p.inv, 1.6); }); for (const a of G.allies) { a.x = r.cx + rand(-50, 50); a.y = r.y + r.ph - 90; }
  G.props = G.props.filter(o => { const ok = Math.hypot(o.x - r.cx, o.y - (r.y + r.ph - 120)) > 110 && Math.hypot(o.x - r.cx, o.y - r.y - 80) > 100; if (!ok) G.solids = G.solids.filter(q => q !== o); return ok; }); if (f % 4 === 2) rideSpawn(r, pick(RIDEK)); G.cam.x = r.cx; G.cam.y = r.y + r.ph - 150; music('fight');
  banner('第 ' + f + ' 層', bf ? '頭目「' + BOSS[th.boss].n + '」在等你!' : R.mods.map(k => MODS[k].n + ':' + MODS[k].d).join('・') || th.n, bf ? '#ff6472' : '#ffe14d', 2);
}
function towerLv(R, f) { // 換樓層:怪物等級變高,保留「看表現調難度」的結果
  const a = enemyHpMul(R.lv) * R.hk, b = enemyDmgMul(R.lv) * R.mk; R.lv = R.base = twLv(f); R.diff = f < 45 ? 0 : f < 70 ? 1 : 2; R.luck = 4 + f * 0.4; R.lootMul = 1 + f * 0.004; if (!hard().lead) return; R.k0 = 1 + f * 0.013; const P = teamPow(); R.dl = Math.max(0, fitLv((Math.min(...P) * 0.6 + Math.max(...P) * 0.4) / 1.12) - R.lv); R.hk = a / enemyHpMul(R.lv); R.mk = b / enemyDmgMul(R.lv); adSet(R, 1, 1);
}
function towerDone(r) { // 打完一層
  const R = G.run, T = R.tower, f = T.f, N = SVS().filter(s => f > s.tw), nw = N.length > 0, c = Math.round((30 + f * 9) * (nw ? 2 : 1)); SV.coins += c; R.coins += c; for (const s of N) s.tw = f; const q = freeSpot(r, 200);
  if (f % 10 === 0) { addProp('chest', q.x, q.y, { n: 3, min: nw ? 4 : 2 }); addProp('portal', r.cx + 250, r.cy, { solid: 1, lab: '回基地', verb: '休息一下,回基地' }); if (nw) toast('下次可以從第 ' + (f + 1) + ' 層開始!', '#6fe87a', 7); const t = f / 10; if (nw && TRAIL[t]) { for (const s of N) s.trl = t; toast('得到新的腳步特效「' + TRAIL[t].n + '」!', '#ffe14d', 7); sfx('legend'); } }
  else if (f % 5 === 0) { addProp('chest', q.x, q.y, { n: 2, min: 2 }); const o = freeSpot(r, 220); addProp('stall', o.x, o.y, { goods: null }); toast('商人來了!', '#ffe14d', 5); }
  banner('第 ' + f + ' 層通過!', '金幣 +' + c + (nw ? '・新紀錄' : ''), '#6fe87a', 1.8); later(0.7, () => { if (G.room !== r) return; T.up = 1; clearAt(r, q => Math.hypot(q.x - r.cx, q.y - r.y - 84) < 80); addProp('stairs', r.cx, r.y + 78); ringFx(r.cx, r.y + 60, 110, '#ffe14d', 0.5, 8); burst(r.cx, r.y + 40, 18, ['#ffe14d', '#fff'], 260, 8, 0.6); sfx('item'); });
}
function towerTick(R, r, dt) { if (r.state === 'wait' && (r.wt -= dt) <= 0) r.state = 'new'; }
const wonHint = () => G.props.some(o => o.k === 'portal') ? '從傳送門離開' : '過關了!'; // 傳送門、樓梯真的出現了才叫人去
const twHint = (R, r) => r.state !== 'clear' ? '準備好了嗎?' : !R.tower.up ? '過關了!' : '走上樓梯,往第 ' + (R.tower.f + 1) + ' 層';
function towerHud(R, r, W, H, duo) { // 右上角:現在第幾層、這一層的特別規則
  const M = R.mods || []; if (TOUCH && !R.tower && MMR) { const w = M.length * 52 + 8, x = MMR[0] - 96 - w, y = x < W / 2 + 180 ? 72 : 14; /* 螢幕窄:往下讓開中間的字 */ box(x, y, w, 56, 'rgba(28,20,40,.86)', 10); M.forEach((k, i) => ds(icon(MODS[k].i), x + 30 + i * 52, y + 28, 0.56)); return; } // 手機右邊有按鈕,只放圖示
  const ww = Math.max(R.tower ? 170 : 0, ...M.map(k => measure(MODS[k].n, 21) + 58)), h = (R.tower ? 54 : 0) + M.length * 34 + 8, x = W - 14 - ww; let y = R.tower ? duo ? H - 14 - h : 14 : MMR ? duo ? MMR[1] - h - 8 : MMR[1] + MMR[3] + (TOUCH ? 84 : 72) : 14; if (!M.length && !R.tower) return;
  box(x, y, ww, h, 'rgba(28,20,40,.86)', 10); if (R.tower) { ds(icon('tower'), x + 30, y + 31, 0.62); txt('第 ' + R.tower.f + ' 層', x + 58, y + 31, 25, '#ffe14d', 0); y += 52; } M.forEach((k, i) => { ds(icon(MODS[k].i), x + 26, y + 21 + i * 34, 0.44); txt(MODS[k].n, x + 46, y + 21 + i * 34, 21, MODS[k].g ? '#8aff9a' : '#ffa08a', 0); });
}

// ---------- 腳步特效:爬塔的獎勵,走路時留在地上,很快就消失 ----------
const TRAIL = [null, { n: '落葉', c: '#8fd04a' }, { n: '小腳印', c: '#ffcf8a' }, { n: '花瓣', c: '#ff9ac8' }, { n: '泡泡', c: '#8adcff' }, { n: '火花', c: '#ff9a3a' }, { n: '雪花', c: '#cdf2ff' }, { n: '音符', c: '#c89aff' }, { n: '閃電', c: '#ffe14d' }, { n: '彩虹', c: '#ff6472' }, { n: '金色星星', c: '#ffd23a' }];
{ const B = [null, g => { po(g, [-14, 4, -4, -10, 14, -8, 6, 8], '#8fd04a'); ln(g, [-12, 4, 10, -6], '#4a8a2a', 2.5); }, g => { el(g, 0, 4, 8, 6, '#c98a4a'); for (const [x, y] of [[-10, -3], [-4, -9], [4, -9], [10, -3]]) el(g, x, y, 3.6, 4, '#c98a4a'); }, g => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; el(g, Math.cos(a) * 8, Math.sin(a) * 8, 6, 6, '#ff9ac8'); } el(g, 0, 0, 5, 5, '#ffe14d', 0); }, g => { el(g, 0, 0, 13, 13, '#8adcff'); el(g, 0, 0, 9, 9, '#c8f0ff', 0); el(g, -4, -5, 4, 3, '#fff', 0); }, g => { po(g, [0, -16, 9, -2, 8, 8, 0, 13, -8, 8, -10, -2, -4, -4], '#ff7a1e'); po(g, [0, -4, 5, 4, 0, 10, -5, 4], '#ffe14d', 0); }, g => { for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + 0.52; ln(g, [-Math.cos(a) * 14, -Math.sin(a) * 14, Math.cos(a) * 14, Math.sin(a) * 14], '#dff6ff', 4); } el(g, 0, 0, 4, 4, '#fff', 0); }, g => { rr(g, 2, -15, 4, 22, 1, '#c89aff'); po(g, [6, -15, 14, -9, 13, -3, 6, -8], '#c89aff'); el(g, -1, 7, 7, 5, '#c89aff'); }, g => po(g, [3, -16, -10, 2, -2, 2, -5, 16, 10, -4, 2, -4, 8, -16], '#ffe14d'), g => { ['#ff6472', '#ffb53d', '#ffe98a', '#6fe87a', '#5cb4ff'].forEach((c, i) => rr(g, -14, -12 + i * 5, 28, 5, 0, c, 0)); }, g => star(g, 0, 0, 15, '#ffd23a')]; for (let i = 1; i < B.length; i++) { ART_B['trl' + i] = [40, 40, B[i]]; ART_I['trl' + i] = g => { g.scale(1.7, 1.7); B[i](g); }; } }
let TRL = [];
function trlTick(dt) { // 每走一小段留一個
  for (const p of G.players) { const k = (NET ? NET.sv[p.i] : SV).trl; if (!k) continue; const d = Math.hypot(p.x - (p.tlx || 0), p.y - (p.tly || 0)); if (d < 34) continue; if (d < 160 && !p.down && !p.tf && !(p.air > 0)) TRL.push({ x: p.tlx + rand(-7, 7), y: p.tly + rand(-5, 5) - 4, t: 0, T: rand(0.75, 1), r: rand(-0.4, 0.4), n: k }); p.tlx = p.x; p.tly = p.y; } for (const o of TRL) o.t += dt; if (TRL.length && TRL[0].t > 1) TRL = TRL.filter(o => o.t < o.T);
}
function drawTrl(vis) { for (const o of TRL) { const k = o.t / o.T, s = k < 0.15 ? k / 0.15 : k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1, up = o.n > 3 ? k * 16 : 0; if (s > 0.12 && vis(o)) ds(bspr('trl' + o.n), o.x, o.y - up, s * 0.8, s * 0.8, o.n === 9 ? 0 : o.r); } }

// ---------- 今日挑戰 ----------
const dayKey = () => { if (NET && NSIM && NET.day) return NET.day; const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }, dayDone = () => SV.day === dayKey();
function dayPlan() { // 同一天、同一個人的進度,抽到的都一樣(連線時看帶頭的那個人的)
  const SV0 = NET ? NET.sv[NET.L[0]] : SV; let s = dayKey() * 2654435761 % 4294967296 >>> 0; const rnd = n => { s = (Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9) >>> 0; return ((s ^ s >>> 13) >>> 0) % n; }, all = c => c.slice(0, 12).every(Boolean), d = all(SV0.clear[1]) ? 2 : all(SV0.clear[0]) ? 1 : 0, L = STAGES.map((q, i) => i).filter(i => SV0.clear[d][i] || stageOpen(i, d, SV0)); for (let i = 0; i < 6; i++) rnd(9); const st = L[rnd(L.length)]; return { st, d, mods: [MODB[rnd(MODB.length)], MODG[rnd(MODG.length)]] };
}
function startDay() { const D = dayPlan(); startRun(D.st, D.d); G.run.daily = dayKey(); setMods(G.run, D.mods); for (const p of G.players) p.hp = p.s.hp; banner('今日挑戰', D.mods.map(k => MODS[k].n).join('・'), '#8adcff', 3); }
function dayWin(R) { const S = SVS().filter(s => s.day !== R.daily); if (!S.length) return; for (const s of S) { s.day = R.daily; s.dayN++; } const it = makeItem(R.lv, { min: 4 }), c = 400 + R.lv * 120, q = 15 + R.lv * 4; if (addItem(it)) R.items.push(it); SV.coins += c; SV.stones += q; R.stones += q; R.bonus = (R.bonus || 0) + c; R.day = 1; }

// ---------- 選單 ----------
P.tower = () => {
  const e = UE, x0 = 60 - e, W = 1160 + e * 2, tx = x0 + 34, top = Math.floor(SV.tw / 10), tw = 300 + Math.min(60, e), bx = tx + tw + 30, bw = x0 + W - 28 - bx; dim(); panel(x0, 46, W, 634, '怪物塔'); backBtn(x0 + W - 178, 82);
  box(tx, 84, tw, 578, '#241c34'); const cx = tx + tw / 2 + 18, base = Math.max(0, Math.min(top - 4, 99)), SH = 47; for (let i = 0; i < 10; i++) { const n = (top < 10 ? 0 : top - 9) + i, y = 640 - (i + 1) * SH, th = STAGES[n % STAGES.length], w = 170 - i * 5, on = n < top, cur = n === top; X.lineWidth = 3; X.strokeStyle = OUT; rr(X, cx - w / 2, y, w, SH, 3, on ? th.w[1] : th.w[2] || '#4a4560'); rr(X, cx - w / 2 - 5, y, w + 10, 9, 2, on ? th.f[0] : '#6a6288'); for (let j = 0; j < 5; j++) { const lit = SV.tw >= n * 10 + j * 2 + 2; rr(X, cx - 58 + j * 25, y + 17, 15, 19, 2, lit ? '#ffe98a' : '#2a2238'); } txt((n + 1) * 10, cx - w / 2 - 14, y + 27, 19, on ? '#ffe14d' : '#8a82a5', 1); if (cur) ds(heroSpr(SV.p[0], 0), cx + w / 2 + 22, y + SH, 0.44); }
  po(X, [cx - 70, 640 - 10 * SH, cx, 640 - 10 * SH - 46, cx + 70, 640 - 10 * SH], '#c0455a'); txt('最高 ' + SV.tw + ' 層', tx + 16, 108, 24, '#ffe14d', 0);
  let y = 146; txt('一層一層往上爬,每 10 層有一隻頭目', bx, y + 4, fitS('一層一層往上爬,每 10 層有一隻頭目', 22, bw), '#fff', 0); txt('打過頭目,下次就能從那裡繼續', bx, y + 36, fitS('打過頭目,下次就能從那裡繼續', 20, bw), '#cfc6e6', 0); y += 66;
  const F = []; for (let k = top; k >= 0 && F.length < 8; k--) F.push(k * 10 + 1); if (!F.includes(1)) F[F.length - 1] = 1; const c2 = (bw - 12) / 2, lv = f => { const l = twLv(f), n = RECP.length; return l <= n ? RECP[l - 1] : RECP[n - 1] + (l - n) * 200; }; /* 超過關卡的等級以後,每一級多 200,跟 fitLv 一樣 */ F.forEach((f, i) => btn('f' + f, bx + (i % 2) * (c2 + 12), y + Math.floor(i / 2) * 74, F.length > 1 ? c2 : bw, 66, '從第 ' + f + ' 層開始', () => startTower(f), { c: i ? '#51466e' : '#4caf50', size: 23, sub: '建議戰力 ' + lv(f) }));
  const ty = 536; txt('腳步特效(每打過 10 層得到一個)', bx, ty - 22, 20, '#ffe9a8', 0); const n = TRAIL.length, cw = Math.min(64, (bw + 6) / n - 6), gp = (bw - cw * n) / (n - 1); for (let i = 0; i < n; i++) { const ok = i * 10 <= SV.tw, x = bx + i * (cw + gp), f = btn('t' + i, x, ty, cw, 66, '', () => { SV.trl = i; saveGame(); sfx('ui'); }, { flat: 1, c: SV.trl === i ? '#e07a3a' : ok ? '#51466e' : '#352c4a', dis: !ok, why: '爬到第 ' + i * 10 + ' 層就能得到' }); if (!i) txt('無', x + cw / 2, ty + 34, 22, '#fff'); else if (ok) ds(icon('trl' + i), x + cw / 2, ty + 33, cw / 96); else { X.globalAlpha = 0.35; ds(icon('trl' + i), x + cw / 2, ty + 24, cw / 120); X.globalAlpha = 1; txt(i * 10, x + cw / 2, ty + 53, 17, '#a89fc0'); } }
  txt(SV.trl ? '現在用的:' + TRAIL[SV.trl].n : '現在沒有用', bx, ty + 92, 20, SV.trl ? TRAIL[SV.trl].c : '#a89fc0', 0);
};
P.daily = () => {
  const e = UE, x0 = 200 - e * 0.6, W = 880 + e * 1.2, D = dayPlan(), S = STAGES[D.st], done = dayDone(), lx = x0 + 34, mx = x0 + 330, mw = x0 + W - 34 - mx; dim(); panel(x0, 70, W, 580, '今日挑戰'); backBtn(x0 + W - 178, 104);
  X.strokeStyle = OUT; X.lineWidth = 3; rr(X, lx, 116, 262, 280, 12, S.w[0]); ds(bossSpr(S.boss, 0), lx + 131, 366, 1); txt(S.n + (D.d ? '・' + DIFF[D.d].n : ''), lx + 131, 420, fitS(S.n + (D.d ? '・' + DIFF[D.d].n : ''), 25, 262), '#fff'); txt('頭目:' + BOSS[S.boss].n, lx + 131, 452, 20, '#ffe9a8'); txt('建議戰力 ' + recPower(D.st, D.d), lx + 131, 482, 20, '#ffe14d');
  txt('今天的特別規則', mx, 186, 22, '#ffe9a8', 0); D.mods.forEach((k, i) => { const y = 208 + i * 92; box(mx, y, mw, 82, '#413658'); ds(icon(MODS[k].i), mx + 44, y + 41, 0.86); txt(MODS[k].n, mx + 88, y + 26, 25, MODS[k].g ? '#8aff9a' : '#ffa08a', 0); txt(MODS[k].d, mx + 88, y + 57, fitS(MODS[k].d, 21, mw - 100), '#fff', 0); });
  box(mx, 396, mw, 94, done ? '#2f5a3a' : '#5a4320'); ds(icon('gift'), mx + 44, 443, 0.86); txt(done ? '今天的獎勵拿過了' : '通過就送一件傳說裝備', mx + 88, 426, fitS(done ? '今天的獎勵拿過了' : '通過就送一件傳說裝備', 24, mw - 100), done ? '#8aff9a' : '#ffe14d', 0); txt(done ? '明天會換新的挑戰,也可以再玩一次' : '還有金幣和強化石', mx + 88, 460, fitS('明天會換新的挑戰,也可以再玩一次', 20, mw - 100), '#fff', 0);
  txt('總共完成過 ' + SV.dayN + ' 天', lx + 131, 540, 21, '#cfc6e6'); ui.want = ui.want || 'go'; btn('go', mx, 528, mw, 84, done ? '再玩一次' : '出發!', startDay, { c: '#4caf50', size: 32 });
};
ACH.push(['tw10', '塔下新手', '爬到怪物塔第 10 層', s => s.tw, 10, 1500], ['tw30', '高塔勇士', '爬到怪物塔第 30 層', s => s.tw, 30, 5000], ['tw60', '雲端高手', '爬到怪物塔第 60 層', s => s.tw, 60, 15000], ['tw100', '塔頂王者', '爬到怪物塔第 100 層', s => s.tw, 100, 50000], ['day7', '天天來玩', '完成 7 天今日挑戰', s => s.dayN, 7, 5000]);
