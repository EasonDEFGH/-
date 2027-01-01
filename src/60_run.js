// ---------- 關卡流程 ----------
const calmCam = () => { G.dr = null; G.hs = G.hsc = 0; G.cam.sh = G.cam.pz = 0; TRL = []; }; // 換場:上一場的大招變暗、震動、腳步特效不要帶過來
function clearWorld() { plainOut(); calmCam(); G.play = null; IRIS = DIM = G.banner = null; G.calmT = 0; for (const k of ['players', 'allies', 'en', 'shots', 'es', 'lobs', 'zones', 'tele', 'parts', 'fx', 'nums', 'picks', 'props', 'spawns', 'solids']) G[k] = []; timers.length = 0; G.boss = null; G.room = null; G.air = null; G.flash = 0; G.lure = []; G.hidT = G.fsT = 0; grid.clear(); GFLY.length = 0; gDark = 0; gHush(0.2); }
function plSpread(x, y, d, v, row) { const n = G.players.length, r = row && n > 2; G.players.forEach((p, i) => { const a = r ? (i - (n - 1) / 2) * 72 : n > 1 ? i & 1 ? d : -d : 0, b = n > 2 && !r ? i > 1 ? 32 : -32 : 0; p.x = x + (v ? b : a); p.y = y + (v ? a : b); }); } // 站開一點。v:前後站;row:地方夠大,三、四個人站一排,不然站成兩排
function placePlayers(x, y) { needFx(G.scene === 'run' && G.run ? G.run.endless ? 'all' : G.run.stage : -1); const list = NET ? NET.L : SV.coop ? [0, 1] : [0]; G.players = list.map(i => { if (NET) netCx(i); return makePlayer(i, NET ? SV.p[0] : SV.p[i]); }); if (NET) netCx(0); plSpread(x, y, 40, 0, 1); G.cam.x = x; G.cam.y = y - 30; G.cam.z = 1; if (G.scene === 'run') dishEat(); }
const BASETH = Object.assign({}, STAGES[0], { v: '#3a5a38' });
function enterBase() {
  clearWorld(); G.run = null; if (G.ui === 'levelup') G.ui = null; G.scene = 'base'; G.map = newMap(54, 29, BASETH); const r = addRoom(G.map, 'base', 27, 14.5), m = G.map; r.state = 'clear'; r.seen = true;
  for (let x = r.tx + 3; x < r.tx + r.w - 3; x++) for (let k = 0; k < 2; k++) m.t[(r.ty + 10 + k) * m.w + x] = 3; for (let y = r.ty + 5; y < r.ty + 18; y++) for (let k = 0; k < 2; k++) m.t[y * m.w + r.tx + 14 + k] = 3;
  const B = (k, x, y, verb, ui, o) => addProp(k, r.x + x, r.y + y, Object.assign({ solid: 1, r: 60, h: 170, verb, bld: 1, use: (p) => ui === 'stage' ? openUI('stage') : openUI(ui, { p: p.i }) }, o));
  B('b_gate', 960, 250, '選關卡出發', 'stage', { r: 66, h: 205 }); B('b_shop', 400, 330, '買裝備', 'shop'); B('b_smith', 1520, 330, '強化裝備', 'smith'); B('b_store', 260, 620, '換裝備', 'bag'); B('b_room', 1660, 620, '換角色', 'heroes'); B('b_gym', 420, 960, '技能樹(永久變強)', 'tree');
  B('b_save', 1330, 930, '下載/匯入存檔', 'save', { r: 36, h: 118 }); B('b_book', 1530, 930, '看圖鑑和成就', 'book', { r: 34, h: 118 });
  B('b_play', 1240, 330, '玩小遊戲', 'play', { r: 56, h: 188 }); B('b_def', 680, 330, '守城', 'def', { r: 62, h: 190 }); B('b_boss', 1880, 330, '換你當頭目', 'lord', { r: 66, h: 200 }); B('b_big', 1420, 1150, '冒險樂園', 'big', { r: 64, h: 190 });
  addProp('sign', r.x + 760, r.y + 560, { verb: '看操作說明' }); addProp('dummy', r.x + 720, r.y + 1010); addProp('dummy', r.x + 830, r.y + 1060); addProp('hoop', r.x + 1130, r.y + 1010); addProp('soccer', r.x + 1010, r.y + 1080); addProp('spring', r.x + 1200, r.y + 560);
  addProp('camp', r.x + 700, r.y + 800, { solid: 1, r: 26 });
  for (const [x, y] of [[90, 140], [150, 1220], [1800, 160], [1830, 1200], [540, 140], [1260, 140], [90, 850], [1820, 880]]) addProp('tree', r.x + x, r.y + y);
  baseMore(r); G.room = r; placePlayers(r.x + 960, r.cy + 60); music('base'); saveGame();
  if (!SV.tut.base) { SV.tut.base = 1; openUI('help'); }
  if (treeMoved) { treeMoved = 0; toast('「永久變強」換成技能樹了,你練過的等級都還在!', '#ffe14d', 6); }
}
// ---------- 難度看表現 ----------
// 上一間打得太輕鬆(怪物一下就死、幾乎沒掉血),下一間的怪物就更強;快撐不住就放鬆一點。hk、mk:敵人的生命和傷害再乘幾倍
// dl:你的戰力可以打再高幾級的關卡。戰力剛好時怪物最多只會再強一點點,戰力超過越多,怪物才可以強越多
// tf(0~1):碰到很強的玩家時,怪物跑得更快、出手更快、比較不怕被推開和定住。結果記在存檔裡,下次從差不多的強度開始。難度選「弱」就不會這樣
const ADMAX = [[6, 2.6], [60, 10], [600, 50]], adKey = () => NET || SV.coop ? 'co' : SV.p[0], teamPow = () => NET ? NET.L.map(i => asP({ i }, () => heroPower(NET.sv[i].p[0]))) : SV.p.slice(0, SV.coop ? 2 : 1).map(heroPower), hurtSum = () => G.players.reduce((s, p) => s + (p.taken || 0) / p.s.hp, 0) / G.players.length;
const fitLv = v => { let i = 0; const N = RECP.length - 1; while (i < N && v > RECP[i + 1]) i++; const s = i < N ? RECP[i + 1] - RECP[i] : 200; return 1 + i + Math.max(0, v - RECP[i]) / s; }; // 這個戰力剛好適合第幾級的敵人
function adSet(R, a, b) { const H = hard(), x = (R.dl + R.dl * R.dl / (R.dl + 4)) * (0.55 + 0.45 * H.up), f = (v, i) => clamp(v, R.k0 * H.low, R.k0 * Math.min(ADMAX[R.diff][i], i ? 1.1 * pw(1.25, x) : 1.2 * pw(1.4, x))); R.hk = f(R.hk * a, 0); R.mk = f(R.mk * b, 1); R.tf = clamp(Math.log2(R.mk / R.k0) / 4, 0, 1); SV.ad[adKey()] = [Math.log2(R.hk * enemyHpMul(R.lv)), Math.log2(R.mk * enemyDmgMul(R.lv))].map(v => Math.round(v * 100) / 100); }
function adStart(R) {
  R.hk = R.mk = R.k0 = 1; R.kt = R.kn = R.tk = R.tf = 0; if (!hard().lead) return; R.k0 = R.tower ? 1 + R.tower.f * 0.013 : DIFF[R.diff].k; const P = teamPow(), a = SV.ad[adKey()], r = R.dl = Math.max(0, fitLv((Math.min(...P) * 0.6 + Math.max(...P) * 0.4) / 1.12) - R.lv); if (a) { const q = hard().st; R.hk = pw(2, a[0]) / enemyHpMul(R.lv) * q[0]; R.mk = pw(2, a[1]) / enemyDmgMul(R.lv) * q[1]; }
  else { R.hk = R.k0 * pw(1.38, r * 0.5); R.mk = R.k0 * pw(1.215, r * 0.5); } adSet(R, 1, 1); // 第一次先用戰力猜
}
function adapt() {
  const R = G.run, H = hard(), t = hurtSum(), lost = t - R.tk, n = R.kn, life = R.kt / Math.max(1, n), g = [0.05, 0.15, 0.3, 0.5, 0.8, 1e9].findIndex(v => lost < v); R.tk = t; R.kt = R.kn = 0; if (!H.lead || n < 8) return;
  let a = clamp(pw(H.life / life, 0.8), 0.85, 1 + 2.2 * H.up); if (g > 3) a = Math.min(a, H.adj[g] + 0.1); else if (g < 2) a = Math.max(a, 1); adSet(R, a, H.adj[g]);
}
function setHard(v) { // 打到一半改強度:場上的怪物和頭目馬上跟著變
  const R = G.run, A = hard(), h = R ? R.hk : 1, m = R ? R.mk : 1, bm = bossMk(m), old = OPT.hard; OPT.hard = v; const B = hard(); if (!R || R.over || A === B) return; const s = A.spd * (1 + R.tf * 0.35), M = R.hm || (R.hm = {}); M[old] = [h * enemyHpMul(R.lv), m * enemyDmgMul(R.lv)]; adStart(R); R.tk = hurtSum();
  if (M[v] && B.lead) { R.hk = M[v][0] / enemyHpMul(R.lv); R.mk = M[v][1] / enemyDmgMul(R.lv); adSet(R, 1, 1); } // 切回用過的強度:回到離開時的樣子,來回切不會越切越弱
  for (const e of G.en) { const b = e.boss; if (b && R.lord || e.pu) continue; /* 頭目是玩家自己:難度不影響他 */ const k = b ? B.boss / A.boss * pw(R.hk / h, 0.75) : B.hp / A.hp * R.hk / h; e.hp *= k; e.mhp *= k; e.dmg *= b ? B.bdmg / A.bdmg * bossMk(R.mk) / bm : B.dmg / A.dmg * R.mk / m; if (!b) { e.spd *= B.spd * (1 + R.tf * 0.35) / s; e.ld = Math.random() * B.lead; } }
}
function startRun(stage, diff, endless) {
  clearWorld(); const th = STAGES[stage], coop = NET || SV.coop; G.scene = 'run'; G.ui = null;
  G.run = { stage, diff, endless: !!endless, base: lvOf(stage, diff), lv: lvOf(stage, diff), kills: 0, coins: 0, stones: 0, items: [], t: 0, xp: 0, plv: 1, pend: 0, lives: (coop ? 0 : 1) + treeTm('life2'), lootMul: 1 + diff * 0.15, luck: diff * 8 + stage * 2, hpMul: 1, spdMul: 1, reroll: 2 + treeTm('reroll'), won: false, next: 0, bossN: 0, pickT: 0, ask: 0, lvf: [] };
  adStart(G.run); statUp('runs');
  if (endless) { G.map = newMap(40, 32, th); const r = addRoom(G.map, 'arena', 20, 16); r.seen = true; r.state = 'active'; G.room = r; fillRoom(r, th, 0); addProp('stall', r.x + 150, r.y + 190, { goods: null }); placePlayers(r.cx, r.cy); banner('無盡模式', '看你能撐多久!', '#ff8ad5', 3); }
  else { G.map = genStage(th, stage); G.map.rooms.forEach((r, i) => fillRoom(r, th, i)); rideFill(); const s = G.map.rooms[0]; s.state = 'clear'; s.seen = true; G.room = s; placePlayers(s.cx, s.cy); banner(th.n + '・' + DIFF[diff].n, '往前走,打倒' + BOSS[th.boss].n + '!', DIFF[diff].c, 3); }
  warmQ.length = 0; for (const p of G.players) { if (NET) netCx(p.i); p.sk[HEROES[p.h].s] = 1; p.pas = { own: ownStart(p.h) }; p.ult *= 1 - treeLv('ult0') * 0.2; ownW(p); p.uw = 0; warmShots(p); if (GHERO[p.h]) gWarmQ(p); } if (NET) netCx(0); needFx(); treeStart(); if (treeTm('start')) later(0.8, () => { if (G.run) { addPend(treeTm('start')); G.run.ask = 1; } }); // 專屬技能一開場就會
  music('fight'); if (!SV.tut.run) { SV.tut.run = 1; G.tutT = 14; }
}
// 升級先存起來(R.pend),不打斷戰鬥:整間打完、寶石都飛進來後一次選完;想先選就自己按。UPN:選一次升幾級
const UPN = 2, PICKK = ['Tab', 'TPick'], xpNeed = l => G.run && G.run.push ? 18 + l * 10 : Math.round((4 + l * 15 + l * l * 1.5) * (1 - treeTm('xpp') * 0.02));
function lvFlash(R) {
  for (const p of alive()) { ringFx(p.x, p.y, 90, '#ffe14d', 0.35, 6); burst(p.x, p.y - 34, 12, ['#ffe14d', '#fff', '#ffb53d'], 230, 7, 0.5, 0, -120); if (p.s.tr.lvheal) heal(p, p.s.hp * 0.24 * p.s.tr.lvheal); } sfx('level');
  if (R.won || !G.players.some(p => asP(p, () => skillPool(p).length))) return; const p = NET ? ME() : alive()[0], how = TOUCH ? '點金色箭頭' : '按 Tab'; addPend(1); G.tutT = 0; if (p) R.lvf.push({ x: p.x, y: p.y - 40, t: 0 });
  if (R.endless) { if ((NET ? ME().pd : R.pend) % 3 === 1) toast('升級存起來了,' + how + '就能選', '#ffe14d', 4.5); } else if (!SV.tut.pick) { SV.tut.pick = 1; toast('升級先存起來,打完這一間再選(' + how + (TOUCH ? '' : ' ') + '可以先選)', '#ffe14d', 6); }
}
function pickTick(R, dt) { // 傳回 true:打開三選一了
  if (NET) return netPick(R, dt);
  for (const f of R.lvf) f.t += dt; if (R.lvf.length && R.lvf[0].t > 0.62) R.lvf.shift(); if (!R.pend || G.ui || R.over || R.won || !alive().length || G.players.some(p => p.tf)) return false;
  if (anyPressed(PICKK)) R.ask = 1; const calm = !R.endless && G.room.state !== 'active';
  if (R.push) { if (R.push.done) return; if (!R.ask && G.players.every(pSafe)) R.ask = 1; } else if (!R.ask && calm) { let n = 0; for (const q of G.picks) if (q.k[0] === 'x') { n++; if (q.t > 0.4 && !q.fly) q.fly = nearestPlayer(q.x, q.y); } R.pickT += dt; if (R.pickT > 1.3 && !n || R.pickT > 3) R.ask = 1; } else if (!calm) R.pickT = 0;
  if (!R.ask) return false; R.ask = R.pickT = 0; openUI('levelup'); return true;
}
const plN = L => L[Math.min(G.players.length, 4) - 1] || L[0], coopMul = () => plN([1, 1.4, 1.65, 1.85]), coopHp = () => plN([1, 1.25, 1.45, 1.65]), coopBoss = () => plN([1, 1.45, 1.9, 2.3]), coopCut = (a, b) => { const h = coopHp() / a, k = coopBoss() / b, R = G.run; if (!R || h === 1) return; R.hpMul *= h; for (const e of G.en) { if (fairOn() && e.boss) continue; const m = e.boss ? h * k : h; e.hp *= m; e.mhp *= m; } }; /* 有人離開:場上的怪的血也照剩下的人數減 */ // 人越多,怪物越多、血越厚
function beginRoom(r) {
  const R = G.run, th = G.map.th; bagAll(); r.state = 'active'; r.seen = true; G.room = r; R.elK = 0; R.feR = r.type === 'fight' && R.rlW >= 2 && !R.tower && !R.endless && (R.stage > 0 || SVS().some(s => s.clear[0][0])) ? 1 : 0; r.order = Math.min(6, (R.cl = (R.cl || 0) + 1)); R.hpMul = (1 + r.order * 0.07) * coopHp() * (R.hpA || 1); setDoors(r, true);
  for (const p of G.players) if (!inRoom(r, p, 30)) { const q = G.players.find(o => inRoom(r, o, 30)); if (q) { p.x = q.x; p.y = q.y; } } for (const a of G.allies) if (!inRoom(r, a, 10)) { a.x = G.players[0].x; a.y = G.players[0].y; }
  for (const p of G.players) if (p.s.tr.room && !p.down) p.shield = Math.max(p.shield, p.s.tr.room); room48();
  if (r.type === 'boss') { r.goal = 'boss'; later(0.6, () => spawnBoss(th.boss, r.cx, r.cy)); return; }
  r.goal = r.goal0 || 'clear'; r.total = Math.round((36 + r.order * 9 + R.diff * 14) * coopMul() * hard().cnt); r.n = 0; r.sp = 0.4; r.T = 32;
  if (r.goal === 'nest') { R.nests = 3; for (let i = 0; i < 3; i++) { const q = freeSpot(r, 150, 250); spawnEnemy('nest', q.x, q.y); } r.total = Math.round(r.total * 0.4); } else R.nests = null;
  if (r.goal === 'elite') { const n = 2 + (R.diff > 0 ? 1 : 0) + plN([0, 1, 1, 2]); for (let i = 0; i < n; i++) { const q = freeSpot(r, 130, 280); queueSpawn(pick(th.en), q.x, q.y, { elite: 1 }); } r.total = Math.round(r.total * 0.7); }
  if (r.goal !== 'nest' && chance(0.45 + treeTm('airc') * 0.08)) r.airT = rand(6, 12); if (G.allies.filter(a => a.k === 'comp').length < 1 + treeTm('ally2') && r.order > 1 && chance(0.5 + treeTm('comp') * 0.08)) { const q = freeSpot(r, 120); addProp('cage', q.x, q.y, { hero: pick(HEROK.filter(h => !G.players.some(p => p.h === h))) }); }
  r.bad = 0; r.gOn = 0; if (GOAL[r.goal]) { const D = GOAL[r.goal]; r.n = r.total = 0; r.sp = 1.6; banner(D.n, D.s, '#ffe14d', 3.4); later(0.7, () => { if (G.room === r && r.state === 'active') { D.start(r); r.gOn = 1; } }); return; }
  banner({ clear: '打倒所有敵人!', survive: '撐過 32 秒!', nest: '打掉 3 個怪物巢穴!', elite: '菁英出現!' }[r.goal], '', '#ffe14d', 1.8);
}
function spawnGroup(r, n, o) { if (hasMod('mini')) { n = Math.round(n * 1.7); o = Object.assign({ mini: 1 }, o); } const th = G.map.th, c = freeSpot(r, 70, 260), k = pick(th.en); for (let i = 0; i < n; i++) { let x = clamp(c.x + rand(-70, 70), r.x + 40, r.x + r.pw - 40), y = clamp(c.y + rand(-60, 60), r.y + 50, r.y + r.ph - 30); if (!roomy(x, y, 18)) { x = c.x; y = c.y; } queueSpawn(chance(0.7) ? k : pick(th.en), x, y, o); } }
function clearRoom(r) {
  const R = G.run; adapt(); treeClear(); R.pickT = 0; r.state = 'clear'; sealDone(r); setDoors(r, false); sfx('level'); if (R.tower) towerDone(r); else banner('通過!', '門打開了,繼續前進', '#6fe87a', 1.8); if (!SV.tut.map && G.map.rooms.filter(q => q.seen).length > 2) { SV.tut.map = 1; toast(TOUCH ? '點小地圖旁邊的地圖鈕,可以直接傳送' : '按 N 打開地圖,可以直接傳送', '#9fe4ff', 7); } for (const q of G.picks) if (q.k !== 'item' && q.t > 0.4) q.fly = nearestPlayer(q.x, q.y); G.es.length = 0; G.zones = G.zones.filter(z => !z.foe);
  for (const p of G.players) { if (p.down) reviveP(p, 0.4); heal(p, p.s.hp * (hard().rest + tLv(p, 'rest') * 0.02)); } if (r.type === 'altar') { evEnd(r); saveGame(); return; }
  if (r.type === 'elite' || chance(0.45 + treeTm('chestc') * 0.05)) { const q = freeSpot(r, 200); addProp('chest', r.type === 'elite' ? r.cx : q.x, r.type === 'elite' ? r.cy : q.y, r.type === 'elite' ? { n: 2, min: 2 } : {}); toast('出現寶箱了!', '#ffe14d'); } if (chance(0.5 + treeTm('foodd') * 0.08)) drop('heal', r.cx, r.cy); relicRoom(r); saveGame();
}
function callAirdrop(r) { const q = freeSpot(r, 130); G.air = { x: q.x, y: q.y, z: 620 }; toast('空投補給來了!', '#ffd02e'); sfx('item'); }
function updateRun(dt) {
  const R = G.run; R.t += dt; if (R.lord) return lordTick(dt); G.calmT = calmRun() ? (G.calmT || 0) + dt : 0; if (G.tutT > 0) G.tutT -= dt; if (G.air) { G.air.z -= 240 * dt; if (G.air.z <= 0) { addProp('airdrop', G.air.x, G.air.y); burst(G.air.x, G.air.y, 10, '#d5dae3', 200, 9, 0.4); G.air = null; sfx('crate'); } }
  const need = xpNeed(R.plv); if (R.xp >= need) { R.xp -= need; R.plv++; levelBoom(); rlLevel(); lvFlash(R); } if (pickTick(R, dt)) return;
  if (R.endless) return endlessTick(dt); if (R.def) return fortTick(dt); if (R.push) return pushTick(dt); let r = G.room; if (R.mods) modTick(R, r, dt); if (R.tower) towerTick(R, r, dt);
  for (const q of G.map.rooms) if (q.state === 'new' && alive().some(p => inRoom(q, p, 58))) { if (['fight', 'elite', 'boss'].includes(q.type)) { if (pendWait(R) && !R.won) { R.ask = 1; return; } beginRoom(q); } else { q.state = 'clear'; q.seen = true; G.room = q; toast(q.ev ? EVN[q.ev] : ROOMN[q.type], '#ffe14d'); } break; } else if (q.state === 'clear' && alive().some(p => inRoom(q, p, 20)) && G.room !== q && G.room.state !== 'active') G.room = q;
  r = G.room; if (r.state !== 'active' || r.type === 'boss') return; const cnt = G.en.length + G.spawns.length; r.sp -= dt; if (r.airT > 0 && (r.airT -= dt) <= 0) callAirdrop(r);
  if (GOAL[r.goal]) { if (r.gOn && GOAL[r.goal].tick(r, dt)) goalEnd(r); return; }
  if (r.goal === 'survive') { r.T -= dt; if (r.sp <= 0 && r.T > 2 && cnt < Q.cap * 0.75) { r.sp = 0.95; spawnGroup(r, randi(5, 8) + R.diff); } if (r.T <= 0) { for (const e of G.en) if (!e.dead) { const q = e; later(rand(0, 0.5), () => kill(q, G.players[0])); } G.spawns.length = 0; clearRoom(r); } return; }
  if (r.n < r.total && r.sp <= 0 && cnt < Math.min(Q.cap, (34 + r.order * 9 + R.diff * 8) * hard().cnt)) { const k = Math.min(r.total - r.n, randi(6, 10)); r.n += k; r.sp = 0.85; spawnGroup(r, k); }
  if (r.goal === 'nest') { if (R.nests <= 0) { for (const e of G.en) if (!e.dead) { const q = e; later(rand(0, 0.5), () => kill(q, G.players[0])); } G.spawns.length = 0; clearRoom(r); } return; }
  if (r.n >= r.total && !cnt && !G.spawns.length) clearRoom(r); // cnt 是放出最後一批之前算的,要再看一次有沒有還沒跳出來的
}
function endlessTick(dt) {
  const R = G.run, r = G.room, t = R.t; R.lv = R.base + Math.floor(t / 75); R.hpMul = (1 + (t % 75) / 75 * 0.34) * coopHp() * (R.hpA || 1); R.sp = (R.sp || 1) - dt; const cnt = G.en.length + G.spawns.length; if ((R.adT = (R.adT || 20) - dt) <= 0) { R.adT = 20; adapt(); }
  if (R.sp <= 0 && cnt < Math.min(Q.cap, 24 + t * 0.12)) { R.sp = Math.max(0.55, 1.35 - t * 0.0012); spawnGroup(r, randi(3, 6)); if (G.map.thT !== Math.floor(t / 100)) { G.map.thT = Math.floor(t / 100); G.map.th = Object.assign({}, G.map.th, { en: STAGES[G.map.thT % STAGES.length].en }); } }
  const m = Math.floor(t / 45); if (m > R.next) { R.next = m; const q = freeSpot(r, 130, 300); queueSpawn(pick(G.map.th.en), q.x, q.y, { elite: 1 }); toast('菁英敵人出現!', '#ff8ad5'); if (m % 2) callAirdrop(r); else { const c = freeSpot(r, 130); addProp('chest', c.x, c.y, { min: 1 }); for (let i = 0; i < 4; i++) { const b = freeSpot(r, 90); addProp(chance(0.7) ? 'crate' : 'barrel', b.x, b.y); } } bagAll(); }
  if (Math.floor((t + 50) / 80) > (R.rdN || 0)) { R.rdN = Math.floor((t + 50) / 80); if (!G.props.some(o => o.k === 'ride6')) { const o = rideSpawn(r, pick(RIDEK)); sfx('x_tada', o.x); vfx(() => { pfx('confetti', o.x, o.y); }); toast(RIDE[o.m].n + '來了!靠近就能騎', '#7fdc4a'); } }
  if (!G.boss && Math.floor(t / 150) > R.bossN) { R.bossN++; spawnBoss(STAGES[(R.bossN - 1) % STAGES.length].boss, r.cx, r.cy, 0.6); } else if (!G.boss) music('fight');
}
function endRun(win) {
  const R = G.run; if (!R || R.over) return; if (R.won) win = true; /* 頭目已經打倒:從暫停離開也算過關 */ R.over = true; R.win = win; if (!win && !R.endless && !R.def && !R.lord && !R.push && hard().lead) adSet(R, hard().lose, hard().lose); later(win ? 0.1 : 1.2, () => { if (R.fin) R.fin(); }); R.fin = () => {
    R.fin = null; if (R.lord) return lordFin(R, win); if (R.push) return pushFin(R, win); bagAll(); G.toasts.length = 0; const xp = Math.round((R.kills * 0.9 + (win ? 90 : 0) + R.bossN * 50) * (1 + R.lv * 0.3)); R.hxp = xp; R.ups = []; for (const p of G.players) R.ups[p.i] = [p.h, asP(p, () => gainHeroXp(p.h, xp))]; if (R.endless) { R.best = SVS().map(s => R.t > s.best); for (const s of SVS()) { s.best = Math.max(s.best, R.t); s.stat.endless = Math.max(s.stat.endless, R.t); } } if (win || R.t > 45) farmGrow();
    if (win && R.daily) dayWin(R); if (win && !R.tower) { runClear(R); const b = Math.round((120 + R.lv * 60) * (R.first ? 2 : 1) * (1 + treeTm('bonus') * 0.08)); SV.coins += b; R.bonus = (R.bonus || 0) + b; sfx('win'); } else sfx('lose'); for (const s of SVS()) s.shop = null; saveGame(); G.ui = null; openUI('result'); music('base');
  };
}
function runClear(R) { if (R.first !== undefined) return; R.first = SVS().some(s => !s.clear[R.diff][R.stage]); for (const s of SVS()) s.clear[R.diff][R.stage] = 1; } // 頭目一倒就記下過關:還在撿東西的時候網頁被關掉,也不會白打
function runFin() { const R = G.run; if (!R) return; if (R.won && !R.over) endRun(true); if (R.fin) R.fin(); } // 獎勵還沒發就要離開(連線斷掉、重新對齊):先發完
const stageOpen = (i, d, s = SV) => (d === 0 || s.clear[d - 1][4]) && (i === 0 || s.clear[d][i - 1]);

// ---------- 每幀更新 ----------
function update(dt) {
  if (!IRIS && (!G.ui || G.scene !== 'run' && !G.play)) G.t += dt; // 關卡和小遊戲裡開著選單或傳送時,時鐘要停(加成、大招的時間才不會偷偷用掉)
  if (G.scene !== 'run' && G.scene !== 'base') return; if (G.hit > 0) G.hit -= dt; if (G.flash > 0) G.flash -= dt; if (G.ui) { G.cam.sh = 0; return; } if (IRIS) { irisTick(dt); return; } if (NET) for (const s of NET.sv) s.time += dt; else SV.time += dt; const rd = dt; T60 = NET || (t6a += dt * 60) > 0.999 ? 1 : 0; if (T60) t6a = clamp(t6a - 1, 0, 1); if (G.hs > 0) { G.hs -= dt; dt *= 0.05; } // 打中瞬間頓一下
  for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].t -= dt) <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); if (G.ui) return; }
  const sl = rzSlow() ? dt * 0.15 : dt; buildGrid(); for (const p of G.players) { if (NET) netTurn(p, dt); else if (p.ai) aiTick(p, dt); else updatePlayer(p, dt); if (G.ui) return; } if (NET) netTurn(null, dt); if (G.play) { playTick(dt); if (!G.play) return; } else leash(dt); updateAllies(sl); if (G.scene === 'run') { updateEnemies(sl * foeSlow()); } updateShots(sl); updateZones(sl); updateProps(sl); updatePicks(sl); if (G.scene === 'run') updateRun(sl); updateFx(dt); trlTick(dt); if (GFLY.length) gFlyTick(dt); updateCam(rd);
}
function leash(dt) { if (G.players.length < 2) return; if (G.run && G.run.lord) return lordLeash(); const [a, b] = G.players, MX = Math.min(1180, VW / 0.8 - 160), MY = VH / 0.8 - 300, dx = b.x - a.x, dy = b.y - a.y, ox = Math.abs(dx) - MX, oy = Math.abs(dy) - MY; if (ox > 260 || oy > 260) { const [p, q] = a.down || a.i ? [a, b] : [b, a]; p.x = q.x; p.y = q.y; return; }
  let w = false; if (ox > 0) { const s = Math.sign(dx) * ox / 2, i = moveEnt(a, s, 0, a.r), j = moveEnt(b, -s, 0, b.r); w = ox > 0.5 && !!(i || j); } if (oy > 0) { const s = Math.sign(dy) * oy / 2, i = moveEnt(a, 0, s, a.r), j = moveEnt(b, 0, -s, b.r); w = w || oy > 0.5 && !!(i || j); }
  // 一個人往前走、另一個人停著被牆擋住:兩邊會永遠僵在那裡走不出去。卡住一下子(打架中要久一點)就把後面的人帶過來
  const go = (p, q) => !p.down && ((ox > 0 ? p.wx * (p.x - q.x) : 0) > 0 || (oy > 0 ? p.wy * (p.y - q.y) : 0) > 0), A = w && go(a, b), B = w && go(b, a); if (!A && !B) { G.lsT = Math.max(0, (G.lsT || 0) - dt * 2); return; }
  if ((G.lsT = (G.lsT || 0) + dt) < (A && B || G.room && G.room.state === 'active' ? 2.5 : 1)) return; G.lsT = 0; const [p, q] = A ? [b, a] : [a, b]; burst(p.x, p.y - 16, 8, ['#fff', '#bfe8ff'], 160, 8, 0.4); p.x = q.x; p.y = q.y; p.inv = Math.max(p.inv, 0.6); burst(p.x, p.y - 16, 8, ['#fff', '#bfe8ff'], 160, 8, 0.4); sfx('swing'); }
function updateCam(dt) {
  if (G.play) { playCam(dt); return; } if (gCam(dt)) return; dramaTick(dt); if (lordCam(dt)) return;
  const c = G.cam, P = G.players; let x = 0, y = 0, z = 1; for (const p of P) { x += p.x; y += p.y - 24; } x /= P.length; y /= P.length; if (P.length > 1) { z = clamp(Math.min(VW / (Math.abs(P[0].x - P[1].x) + 420), VH / (Math.abs(P[0].y - P[1].y) + 420)), 0.78, 1); y -= 46; } // 往上多留一點:兩個人的狀態欄在上面,不要蓋到人
  else { x += P[0].mx * 34; y += P[0].my * 26; }
  if (G.boss) z = Math.min(z, 0.88); if (G.run && (G.run.def || G.run.push)) z = Math.min(z, 0.84); if (G.run && G.run.push && G.run.push.done) { const o = G.run.push.core[G.run.push.win]; x = o.x; y = o.y - 50; } /* 水晶爆掉:大家一起看 */ if (P.some(p => p.rd)) { z = Math.min(z, 0.92); y -= 26; } const k = Math.min(1, dt * 6); c.x += (x - c.x) * k; c.y += (y - c.y) * k; c.z += (z - c.z) * Math.min(1, dt * 3);
}

// ---------- 畫世界 ----------
const ENTX = [], GNDX = []; // 別的檔案要一起畫的東西:站著的、貼在地上的
let FRN = 0; // 畫到第幾格:有些特效一格只要貼一次
const zPad = o => 140 + Math.max(o.big || 0, (o.r || 0) * 1.7, 90); // 看得到的範圍要算大一點,不然走到畫面邊邊會整個突然不見
function renderWorld() {
  const c = G.cam, m = G.map, z = c.z * (1 + (c.pz || 0)), sx = c.sh ? rand(-c.sh, c.sh) : 0, sy = c.sh ? rand(-c.sh, c.sh) : 0, main = X, aw = VW / z * ART, ah = VH / z * ART, W = Math.ceil(aw) + 2, H = Math.ceil(ah) + 2;
  if (WC.width < W || WC.height < H) { WC.width = Math.max(W, Math.ceil(VW / 0.78 * ART) + 2); WC.height = Math.max(H, Math.ceil(VH / 0.78 * ART) + 2); }
  const fx = c.x * ART - aw / 2 - sx * ART, fy = c.y * ART - ah / 2 - sy * ART, ox = Math.floor(fx), oy = Math.floor(fy); WTX = -ox; WTY = -oy; X = WX; WM = true; TXQ.length = 0; FRN++; wbFrame(); d6a += clamp((G.t - dGt) * 60, 0, 2); dGt = G.t; D60 = d6a > 0.999 && !IRIS && (NET || !G.ui) ? 1 : 0; if (D60) d6a = Math.min(1, d6a - 1); else if (d6a > 1) d6a = 1;
  wPix(); X.imageSmoothingEnabled = false; X.globalAlpha = 1; X.fillStyle = TART[m.th.deco].bg; X.fillRect(0, 0, W, H); wBase();
  const L = c.x - VW / 2 / z - 20, R = c.x + VW / 2 / z + 20, T = c.y - VH / 2 / z - 20, B = c.y + VH / 2 / z + 20, S = CH * TILE, vis = (o, p = 90) => o.x > L - p && o.x < R + p && o.y > T - p && o.y < B + p + 60;
  if (G.play && G.play.bg) G.play.bg(L, T, R, B); else for (let y = Math.floor(T / S); y <= Math.floor(B / S); y++) for (let x = Math.floor(L / S); x <= Math.floor(R / S); x++) { const q = chunk(m, x, y); wPix(); X.drawImage(q, x * S * ART + WTX, y * S * ART + WTY); wBase(); }
  prewarm(m, Math.floor(L / S), Math.floor(R / S), Math.floor(T / S), Math.floor(B / S));
  dramaDark(W, H); X.lineJoin = 'round'; X.lineCap = 'round'; const D = [];
  for (const o of G.props) { if (o.flat6 || !vis(o, 160)) continue; if (o.flat || o.k in TRAPS) { const s = prop(o.k === 'spikes' ? (o.up ? 'spikes1' : 'spikes0') : o.up && ART_P[o.k + '1'] ? o.k + '1' : o.k); if (o.k === 'spikes' && !o.up && o.t % 3.2 > 1.6) { prect(o.x - 28, o.y - 32, 56, 34, 'rgba(255,60,60,.28)'); } if (TRAPS[o.k] && !o.up && o.t % 3.2 > 1.6) ds(glow(TRAPS[o.k], 32), o.x, o.y - 16); ds(s, o.x, o.y, 1, o.sq > 0 ? 0.6 + Math.abs(0.3 - o.sq) : 1); } else D.push([o.y, 0, o]); }
  drawTrl(vis); for (const f of GNDX) wbFor(f, vis); drawGoalLow(); wbFor(rlGround, WRLG); wbFor(drawGoo, WGND, vis); const wet = G.zones.filter(o => o.k === 'wet' && vis(o, zPad(o))); if (wet.length) wbFor(() => wbuf(1, () => { for (const o of wet) o.dr(o); }), WWET); // 地上的水灘一次貼完
  for (const o of G.zones) if (o.k !== 'wet' && vis(o, zPad(o))) { if (o.k === 'torn' || o.tall) D.push([o.y + 10, 6, o]); else wbFor(drawZone, o); } wbFor(drawSlabs, WSLB); for (const o of G.tele) drawTele(o); if (G.scene === 'run' && !G.ui) for (const p of G.players) if (!NET || p.i === NET.me) drawRange(p);
  for (const s of G.spawns) if (vis(s)) { const k = 1 - s.t / 0.7; X.globalAlpha = 0.75; pel(s.x, s.y, 20 * k + 6, 11 * k + 3, '#3a1a5a', '#a86dff'); X.globalAlpha = 1; }
  for (const q of G.picks) if (vis(q)) D.push([q.y, 1, q]); for (const e of G.en) if (vis(e, e.boss ? 340 + (e.z || 0) : 260)) D.push([e.y, 2, e]); for (const a of G.allies) D.push([a.y, 3, a]); if (!G.play) for (const p of G.players) D.push([p.y, 4, p]); /* 小遊戲有自己的畫法 */ rlEnts(D); for (const f of ENTX) f(D, vis);
  for (const r of m.rooms) if (r.state === 'active' || r.lock) for (const d of r.doors) { for (let j = 0; j < d[3]; j++) for (let i = 0; i < d[2]; i++) D.push([(d[1] + j + 1) * TILE - 6, 5, { x: (d[0] + i + 0.5) * TILE, y: (d[1] + j + 1) * TILE }]); }
  for (const f of G.fx) if (LOW[f.key]) wbFor(drawFx, f);
  D.sort((a, b) => a[0] - b[0]); const sh = shadowS(); for (const [, k, o] of D) wbFor(DRAW[k], o, sh); if (GFLY.length) gFlyDraw(); for (const f of G.fx) if (f.k === 'frame' && !f.c) snapPhoto(f);
  if (G.air) { const a = G.air; X.globalAlpha = 0.5; ds(sh, a.x, a.y, 1.3); X.globalAlpha = 1; ds(prop('chute'), a.x, a.y - a.z - 52); ds(prop('airdrop'), a.x, a.y - a.z); }
  drawGoalTop(); if (G.map.lockN) drawLocks(vis); drawTails(); const wv = G.shots.filter(b => b.dr === drawWave6 && vis(b, 300)); if (wv.length) wbuf(1, () => wv.forEach(drawWave6));
  for (const b of G.shots) if (vis(b, b.dr || b.sc > 1 ? 300 : 110)) { if (b.dr) { if (b.dr !== drawWave6) wbFor(b.dr, b); continue; }  ds(bspr(b.sp), b.x, b.y, FLIP[b.sp] && b.up && b.vx < 0 ? -b.sc : b.sc, b.sc, b.up ? 0.001 : b.rot); }
  for (const b of G.es) if (vis(b)) { if (Q.glow) ds(glow(b.sp === 'evilice' || b.sp === 'iceball' ? '#6fd6ff' : b.sp === 'webb' ? '#ffffff' : '#ff3d6e'), b.x, b.y, b.r / 18); ds(bspr(b.sp), b.x, b.y, b.sc || 1, b.sc || 1, b.rot || 0.001); }
  for (const l of G.lobs) { if (isDrop(l)) { const k = Math.min(1, l.t / l.T); X.globalAlpha = 0.25 + 0.5 * k; ds(sh, l.x1, l.y1 + (l.dy === undefined ? DROPY[l.sp] || 0 : l.dy) + 4, l.wd ? l.wd / 24 * (0.4 + 0.6 * k) : (0.5 + 1.5 * k) * Math.max(1, l.sc), l.wd ? 2.6 : undefined); X.globalAlpha = 1; } if (l.h) { X.globalAlpha = 0.5; ds(sh, l.x, l.y + (l.h > 100 ? 14 : 0), 0.6); X.globalAlpha = 1; } ds(bspr(l.sp), l.x, l.y - l.z, l.sc, l.sc, l.h && l.sc < 1.5 ? l.t * 9 : l.h || l.spin ? Math.round(l.t * (l.spin || 9) * 12 / TAU) * TAU / 12 || 0.001 : l.rot || -0.9); }
  drawFxAll(W, H);
  wPix(); for (const p of G.parts) { if (!vis(p, 20)) continue; const k = p.t / p.T;
    if (p.k === 1) { X.globalAlpha = k * 0.7; ds(glow(p.c, 32), p.x, p.y, p.s / 32); wPix(); continue; }
    const d = Math.max(1, Math.round((p.k === 2 ? p.s : p.s * 1.5 * (0.35 + k * 0.65)) * ART)), x = Math.round(p.x * ART + WTX - d / 2), y = Math.round(p.y * ART + WTY - d / 2); X.globalAlpha = k > 0.35 ? 1 : 0.55; X.fillStyle = p.c; if (d > 3) { X.fillRect(x + 1, y, d - 2, d); X.fillRect(x, y + 1, d, d - 2); } else X.fillRect(x, y, d, d); } wBase();
  X.globalAlpha = 1; for (const n of G.nums) { n.px = 0; if (n.t < 0.1 && G.t * 30 % 2 < 1) { n.px = 1; continue; } if (drawNum(n)) n.px = 1; }
  // 放大貼到螢幕,再畫清楚的文字
  WM = false; X = main; const k = PX * z / ART; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.imageSmoothingEnabled = false; X.drawImage(WC, 0, 0, W, H, -(fx - ox) * k, -(fy - oy) * k, W * k, H * k);
  TK = PX * z; X.setTransform(PX * z, 0, 0, PX * z, PX * (VW / 2 - c.x * z + sx), PX * (VH / 2 - c.y * z + sy)); for (const q of TXQ) txt(...q); drawLabels(vis);
  for (const n of G.nums) if (!n.px) { X.globalAlpha = Math.min(1, n.t * 3); txt(n.s, n.x, n.y, n.big ? 25 : 17, n.c); } X.globalAlpha = 1; X.setTransform(PX, 0, 0, PX, 0, 0);
  if (G.fsT > G.t) slowTint(); if (G.flash > 0) { X.globalAlpha = Math.min(0.5, G.flash * 1.4); X.fillStyle = '#fffdf0'; X.fillRect(0, 0, VW, VH); X.globalAlpha = 1; }
  if (G.hit > 0) { X.globalAlpha = G.hit * 0.75; X.fillStyle = '#ff2a3a'; X.fillRect(0, 0, VW, VH); X.globalAlpha = 1; }
}
const LOW = { frost: 1, slam: 1, slamL: 1, heal: 1, magic: 1, gate: 1, acid: 1, pillar: 1, geyser: 1, smoke: 1, hand: 1, gold: 1, whirl: 1, rainbow: 1, wave: 1, leaf: 1, fring: 1, hex: 1, bloom: 1 }; // 地面特效:畫在角色後面
function drawZone(z) {
  const k = Math.min(1, z.t * 5, (z.T - z.t) * 3); if (z.dr) { z.dr(z, k); X.globalAlpha = 1; return; } if (z.k === 'peel') { ds(bspr('banana'), z.x, z.y - 6, 0.72 * Math.max(0.2, k)); return; }
  if (z.wat) { drawWhirl(z); return; }
  if (z.k === 'hole') { drawHole(z); return; } if (z.k in GOO && z.k !== 'fire') return;
  const c = { fire: ['#c9381a', '#ff8a2a'], poison: ['#3c6a1c', '#a6d42a'], web: ['#b8b4c8', '#ffffff'] }[z.k]; if (z.k !== 'fire') { X.globalAlpha = 0.6 * k; pel(z.x, z.y, z.r, z.r * 0.72, c[0], z.foe ? '#ff3a4a' : c[1], z.foe ? 2 : 1); } X.globalAlpha = k;
  if (z.k === 'fire') { const n = z.r > 45 ? 5 : 3, f = Math.floor(z.t * 9); for (let i = 0; i < n; i++) { const q = hash(i, 7, Math.round(z.x)), h = 0.75 + hash(i + f, i, 3) * 0.6; ds(flameS((i + f) % 2), z.x + (i - (n - 1) / 2) * z.r * 1.3 / n, z.y + (q - 0.5) * z.r * 0.8 + 6, 1, Math.min(1, k) * h); } } X.globalAlpha = 1;
}
const flameS = i => spr('flame' + i, 34, 40, g => { g.scale(i ? -1 : 1, 1); flame(g, 0, 0, 1.15); }, 0.5, 0.92);
// 硬邊的多邊形範圍(世界座標):fa 填滿的透明度、sa 外框的透明度
function hardPoly(P, c, fa, sa = 0, sc = c) { if (fa) { wPix(); X.globalAlpha = fa; ppoly(P.map((v, i) => v * ART + (i & 1 ? WTY : WTX)), c); wBase(); } if (sa) { X.globalAlpha = sa; pline(P.concat(P.slice(0, 2)), sc, 1); } X.globalAlpha = 1; }
function drawTele(o) {
  const k = o.t / o.T, c = o.own ? '#ffb53d' : '#ff2a3a'; if (o.s === 'circle') { if (o.own) { X.globalAlpha = 1; pel(o.x, o.y, o.r, o.r * 0.86, null, o.rc || '#ffe98a', 1); const q = o.r * (1.35 - 0.95 * k); pel(o.x, o.y, q, q * 0.86, null, '#fff', 1); return; } X.globalAlpha = 0.24; pel(o.x, o.y, o.r, o.r, c); X.globalAlpha = 0.4; pel(o.x, o.y, o.r * k, o.r * k, c); X.globalAlpha = 0.95; pel(o.x, o.y, o.r, o.r, null, c, 2); X.globalAlpha = 1; return; } 
  if (o.s === 'ring') { const O = (a, b) => { const L = [], n = 40; for (let i = 0; i <= n; i++) L.push(o.x + Math.cos(i * TAU / n) * b, o.y + Math.sin(i * TAU / n) * b); if (a > 1) for (let i = n; i >= 0; i--) L.push(o.x + Math.cos(i * TAU / n) * a, o.y + Math.sin(i * TAU / n) * a); return L; }; hardPoly(O(o.r0, o.r), c, 0.2); hardPoly(O(o.r0, o.r0 + (o.r - o.r0) * k), c, 0.34); X.globalAlpha = 0.95; pel(o.x, o.y, o.r, o.r, null, c, 2); if (o.r0) pel(o.x, o.y, o.r0, o.r0, null, c, 1); X.globalAlpha = 1; return; }
  const P = q => { const a = Math.cos(o.a), b = Math.sin(o.a), at = (u, v) => [o.x + a * u - b * v, o.y + b * u + a * v]; if (o.s === 'line') { const l = o.len * q, w = o.w / 2; return [].concat(at(0, -w), at(l, -w), at(l, w), at(0, w)); } const L = [o.x, o.y]; for (let i = 0; i <= 12; i++) { const t = o.a - o.w + o.w * 2 * i / 12; L.push(o.x + Math.cos(t) * o.len * q, o.y + Math.sin(t) * o.len * q); } return L; };
  hardPoly(P(1), c, o.own ? 0.12 : 0.22); hardPoly(P(k), c, o.own ? 0.2 : 0.38); hardPoly(P(1), c, 0, 1);
}
function drawFx(f) {
  const k = f.t / f.T; if (f.k === 'pfx') { X.globalAlpha = Math.min(1, f.t * 4) * (f.key[0] === 'b' ? clamp(1.5 - (f.T - f.t) / f.T * 1.3, 0.3, 1) : 1); fxDraw(f.key, f.x, f.y, f.T - f.t, f.sc, f.fl); X.globalAlpha = 1; return; }
  X.save(); X.globalAlpha = Math.min(1, k * 1.5);
  if (f.k === 'ring') { const q = f.r * (1 - k * 0.7); pel(f.x, f.y, q, q * 0.88, null, f.c, Math.max(1, Math.round((f.w * k + 1) * ART))); }
  else if (f.k === 'slash') drawSlash(f, k);
  else if (f.k === 'thrust') drawStab(f, k);
  else if (f.k === 'beam') drawBeam(f, k);
  else if (f.k === 'hook' || f.k === 'holy' || f.k === 'pop') drawOwnFx(f, k);
  else if (f.k === 'spk' || f.k === 'whip') drawFx2(f, k); else if (FX3[f.k]) FX3[f.k](f, k);
  else if (f.k === 'fall') { const y = f.y - 500 * k, a = f.x * ART + WTX, b = (y - 14) * ART + WTY; wPix(); X.globalAlpha = 1; ppoly([a - 3, b, a, b - 58, a + 3, b], '#ffe27a'); ppoly([a - 1.5, b, a, b - 44, a + 1.5, b], '#fff'); wBase(); ds(bspr('arrow'), f.x, y, 1.8, 1.8, Math.PI / 2); }
  else if (f.k === 'ice') { X.globalAlpha = 1; ds(prop('icerock'), f.x, f.y + 8, 0.85, 0.85 * Math.min(1, (1 - k) * 6, k * 4)); } X.restore();
}
function drawHeld(o, wid, x, y, sc) { // 手上的武器
  const melee = WPN[wid].k === '近戰'; let a = (o.swT > 0 && o.swA !== undefined ? o.swA : o.aim) || 0; if (melee) { if (o.swT > 0) { const k = 1 - o.swT / o.swD; a += (WPN[wid].pat === 'thrust' ? 0 : (swEase(k) - 0.5) * (o.swH || 2.6) * (o.swS || 1)); } else a = o.face > 0 ? -0.7 : Math.PI + 0.7; } const f = Math.cos(a) < 0 ? -1 : 1, rc = !melee && o.swT > 0 ? -6 * o.swT / o.swD : WPN[wid].pat === 'thrust' && o.swT > 0 ? 26 : 0;
  ds(weaponSpr(wid), x + Math.cos(a) * (12 + rc), y + Math.sin(a) * (8 + rc), sc, sc * f, a || 0.001);
}
const MOUND = { desert: '#b8864a', jungle: '#6f5a3a', grass: '#8a6a4a', snow: '#ffffff', candy: '#ffb8d8', cloud: '#ffffff', space: '#6a5aa8', sea: '#8fb8a8', shrine: '#b8a08a', dino: '#a07a4a', mine: '#7a6a9a', market: '#6a6078', toy: '#f0b86a', neon: '#5a4a90' }; // 鑽進地下時隆起來的土
const DRAW = [
  (o, sh) => { const w = o.k === 'crate' || o.k === 'barrel' ? 1.1 : o.r / 19; if (!o.bld) { X.globalAlpha = 0.8; ds(sh, o.x, o.y, w, w * 0.9); X.globalAlpha = 1; }
    if (o.k === 'cage') ds(heroSpr(o.hero, 0), o.x, o.y - 6, 0.8); if (o.k === 'camp') { if (!fxDraw('camp', o.x, o.y + 8, o.t || G.t)) ds(prop('gfire'), o.x, o.y + 6); return; } if (o.ball) { ds(bspr('soccer'), o.x, o.y - 14, 0.95, 0.95, o.rot || 0.001); return; } const j = o.hitT > 0 ? rand(-4, 4) : o.spin > 0 ? rand(-3, 3) : 0; if (o.k[2] === '_') evPre(o); ds(prop(o.art), o.x + j + (o.me ? evShake(o) : 0), o.y, o.k === 'ev_grow' ? evScale(o) : 1); if (o.k[2] === '_') evTop(o);
    if (o.k === 'altar' && !o.used && Q.glow) ds(glow('#b04dff'), o.x, o.y - 66, 1 + Math.sin(o.t * 3) * 0.2); if (o.k === 'relic') rlProp(o); if (o.k === 'portal') fxDraw('portal', o.x, o.y + 8, o.t, 1); if (o.k === 'b_gate') fxDraw('portal', o.x, o.y + 4, o.t, 1); const S = prop(o.art); if (S.labs) for (const l of S.labs) txt(l[0], o.x + l[1], o.y + l[2], l[3], l[4]); },
  (q, sh) => { const b = q.z ? 0 : Math.sin(G.t * 4 + q.x) * 3; if (Q.glow || q.k === 'item') { X.globalAlpha = 0.6; ds(sh, q.x, q.y + 6, q.k === 'item' ? 0.8 : 0.42); X.globalAlpha = 1; } if (q.k === 'item') { const c = RAR[q.it.r].c; if (q.it.r >= 2 && !fxDraw('beam' + q.it.r, q.x, q.y + 4, q.t || G.t)) { X.globalAlpha = 0.35; X.fillStyle = c; const h = 60 + q.it.r * 26; X.fillRect(q.x - 9, q.y - h, 18, h); X.fillRect(q.x - 4, q.y - h, 8, h); X.globalAlpha = 1; } if (Q.glow) ds(glow(c), q.x, q.y - 14 - q.z, 1.1); ds(itemIcon(BASE[q.it.b].kind, q.it.b), q.x, q.y - 18 - q.z + b, 0.72); } else ds(kspr(q.k), q.x, q.y - 10 - q.z + b); },
  (e, sh) => { if (e.pu) { pDr(e, sh); return; } const z = e.z || 0; if (e.frogT > G.t && drawFrog(e, sh)) return; if (e.sh) { drawShade(e, sh); return; } if (e.under && !z && !e.dzN) { const q = Math.sin(e.t * 22) * 2; pel(e.x, e.y - 3, e.r * 1.15 + q, e.r * 0.52, MOUND[G.map.th.deco] || '#8a6a4a', OUT, 1); pel(e.x - e.r * 0.3, e.y - 8, e.r * 0.45, e.r * 0.16, 'rgba(255,255,255,.35)'); return; } X.globalAlpha = 0.8; ds(sh, e.x, e.y, (e.boss ? 3.3 : e.r / 17) * (z ? 1 - Math.min(0.5, z / 500) : 1)); X.globalAlpha = 1; const f = Math.floor(e.t * (e.boss ? 3 : e.fly ? 9 : 6)) % 2, key = (e.pose || e.kind) + f; let s = e.boss ? bossSpr(e.kind, f) : enSpr(e.pose || e.def.art, f, e.def.c, e.pose || e.kind);
    if (e.elite) { pel(e.x, e.y, e.r * 1.25, e.r * 0.62, null, '#ff4ad0', 2); } if (e.flash > 0) s = tinted('en' + key, s, e.boss ? '#fffffe' : '#ffffff', e.boss ? 0.25 : 0.75); else if (e.stone > G.t) s = tinted('en' + key, s, 'stone', 1); else if (e.freezeT > 0) s = tinted('en' + key, s, '#6fd0ff', 0.6);
    const fl = e.fly && !e.boss ? 10 + Math.sin(e.t * 6) * 4 : 0, sq = e.st > 0 && e.def.ai === 'leap' ? 0.7 : 1; if (e.alpha) X.globalAlpha = e.alpha; const gv = e.gvT > G.t ? 0.52 + Math.sin(G.t * 30) * 0.04 : 1; const r5 = e.sp5 || 0, h5 = r5 ? 28 * e.sc : 0; ds(s, e.x + (caged(e) ? Math.sin(G.t * 34 + e.x) * 2.6 : 0) + (e.shk || 0) - h5 * Math.sin(r5), e.y - z - fl - h5 + h5 * Math.cos(r5), e.sc * e.face * (2 - sq) * (gv < 1 ? 1.24 : 1), e.sc * sq * gv, e.slip > 0 ? Math.min(1.5, (1.1 - e.slip) * 8) * e.face : r5); X.globalAlpha = 1;
    if (e.shieldT > 0) { { const q = e.boss ? 105 : e.r * 1.6; pel(e.x, e.y - e.h * 0.42, q, q, null, '#6fd6ff', 2); } } if (!e.boss && e.hp < e.mhp && (e.elite || e.heavy || Q.glow)) { const w = e.elite ? 70 : e.r * 1.8, y = e.y - e.h - (e.elite ? 40 : 26) - fl - z; prect(e.x - w / 2, y, w, e.elite ? 7 : 5, '#3a2438', OUT); prect(e.x - w / 2, y, w * clamp(e.hp / e.mhp, 0, 1), e.elite ? 7 : 5, e.elite ? '#ff4ad0' : '#ff5a62'); } if (e.stx > G.t) treeFoeFx(e); if (e.rxC > G.t || e.rxT > G.t) rxDraw(e); if (e.dz > 0) drawDizzy(e); },
  (a, sh) => { if (a.k === 'pet') { drawPet(a); return; } ds(sh, a.x, a.y, 0.9); if (a.k === 'turret') { drawTurret(a); return; } if (a.k === 'sun') { const q = Math.min(1, a.t * 3), u = a.swT > 0 ? 1.08 : 1; ds(bspr('sunfl'), a.x, a.y - 42 * q * u, u * a.face, q * u, Math.sin(G.t * 3) * 0.05 || 0.001); return; } if (a.k === 'snow') { ds(icon('snowman'), a.x, a.y - 26 + (a.swT > 0 ? 3 : 0), 1.05, 1.05 + Math.sin(G.t * 5) * 0.03); return; } X.globalAlpha = a.k === 'clone' ? 0.72 : 1; ds(heroSpr(a.h, a.walk ? 1 + Math.floor(a.walk) % 4 : 0), a.x, a.y, a.face * 0.85, 0.85); drawHeld(a, a.wid, a.x, a.y - 20, 0.62); X.globalAlpha = 1; },
  (p, sh) => { if (p.lord) return; if (p.rz > 0) { drawRevive(p, sh); return; } if (p.tf || p.gi) { drawGiant(p, sh); return; } if (p.rd) { drawRide(p, sh); return; } const L = p.lk, k = p.air > 0 ? Math.sin((1 - p.air / p.airT) * Math.PI) : 0, y = p.y - k * 120 - L.y, face = L.f ? -p.face : p.face, Z = rlZ(p); ds(sh, p.x, p.y, (1 - k * 0.4) * Z); pel(p.x, p.y, 23 * Z, 11 * Z, null, NPC[p.i], 1); if (p.down) { ds(heroSpr(p.h, 0, 2), p.x, p.y - 10, 1, 1, 1.45); if (p.rev > 0) { prect(p.x - 32, p.y - 62, 64, 9, '#3a2438', OUT); prect(p.x - 32, p.y - 62, 64 * p.rev, 9, '#6fe87a'); } return; }
    drawTreeFx(p, 0); rlAura(p, 0, y); if (p.hfT > 0) auraRing(p.x, p.y, 36, 'gold', G.t, Math.min(1, p.hfT * 2)); const f = p.walk ? 1 + Math.floor(p.walk) % 4 : 0; for (const o of p.tr) { X.globalAlpha = o.t * 2; ds(heroSpr(p.h, 1), o.x, o.y, p.face * Z, Z); } X.globalAlpha = p.inv > 0 && p.hurtT <= 0 && !(p.dashT > 0) && !L.h && Math.sin(G.t * 40) > 0.3 ? 0.55 : 1; X.globalAlpha *= L.a; if (p.star > 0 && Q.glow) ds(glow('#ffe14d'), p.x, y - 30, 2 + Math.sin(G.t * 12) * 0.2); if (p.wg > 0) { const al = X.globalAlpha; drawWings(p.x, y, 1.15, Math.min(1, p.wg * 1.5), G.t); X.globalAlpha = al; } const up = Math.sin(p.aim) < -0.6 && WPN[p.wid].k !== '近戰'; if (up && !L.h) drawHeld(p, p.gun > 0 ? 'machinegun' : p.wid, p.x, y - 22 * Z, 0.75 * Z); let s = heroSpr(p.h, f, p.hurtT > 0 ? 1 : 0); if (p.star > 0) s = tinted('h' + p.h + f, s, '#ffe14d', 0.35); else if (L.c) s = tinted('h' + p.h + f, s, L.c, L.q); if (!L.h) ds(s, p.x, y, face * Z, Z); if (!up && !L.h) drawHeld(p, p.gun > 0 ? 'machinegun' : p.wid, p.x, y - 20 * Z, 0.75 * Z); X.globalAlpha = 1;
    if (p.shield > 0) { pel(p.x, y - 30, 42, 42, 'rgba(110,205,255,.25)', '#6fd6ff', 1); } if (p.slow > 0) txt('變慢', p.x, y - 98, 14, '#f0eeff');
    drawTreeFx(p, 1); rlAura(p, 1, y); dgAura(p, y); drawOnly(p, y); drawOrbs(p); if (skillOn(p, 'orbit')) { const S = p.sk.orbit > 5, n = S ? 6 : 1 + p.sk.orbit, R = 92 * areaMul(p); if (Q !== FXL[0]) wbuf(1, () => { for (let i = 0; i < n; i++) orbTail(p.x, p.y - 22, R, p.orb + i * TAU / n, 0.75, 9, TAIL.bball); }); for (let i = 0; i < n; i++) { const a = p.orb + i * TAU / n; ds(bspr('basketball'), p.x + Math.cos(a) * R, p.y - 22 + Math.sin(a) * R * 0.85, 0.82, 0.82, p.orb * 3); } }
    if (skillOn(p, 'cloud')) { const R = (80 + p.sk.cloud * 14) * areaMul(p); drawFog(p, R); }
    if (skillOn(p, 'drone')) { const n = p.sk.drone > 5 ? 4 : p.sk.drone > 3 ? 2 : 1; for (let i = 0; i < n; i++) { const a = G.t * 1.6 + i * TAU / n; ds(icon('drone'), p.x + Math.cos(a) * 52, p.y - 66 + Math.sin(a) * 16, 0.48); } } },
  o => { X.strokeStyle = OUT; X.lineWidth = 3; rr(X, o.x - 31, o.y - 62, 62, 54, 4, '#5a5568'); for (const x of [-19, 0, 19]) rr(X, o.x + x - 5, o.y - 72, 10, 66, 3, '#aeb8cc'); },
  drawTorn,
];
const keyName = (p, w) => TOUCH ? { act: '點', dash: '', ult: '', atk: '普攻', sk: ['', '', '', ''] } : p.i && !NET || w === 2 ? { act: '/', dash: 'Enter', ult: '.', atk: ',', sk: ['K', 'L', ';', '\''] } : { act: 'E', dash: '空白鍵', ult: 'Q', atk: G.players.length > 1 && !NET ? 'G' : 'J', sk: ['1', '2', '3', '4'] };
function drawLabels(vis) {
  const near = o => G.players.some(p => Math.abs(p.x - o.x) < 210 && Math.abs(p.y - o.y) < 170);
  if (OPT.labels) { for (const o of G.props) if (o.lab && !o.bld && vis(o) && near(o) && !G.players.some(p => p.near === o)) txt(o.lab, o.x, o.y + 15, 17, o.k === 'barrel' ? '#ff9a8a' : '#fff'); for (const q of G.picks) if (q.k !== 'item' && q.k !== 'coin' && q.k[0] !== 'x' && vis(q)) txt(PKN[q.k], q.x, q.y + 15, 17, '#fff'); }
  for (const q of G.picks) if (q.k === 'item' && vis(q)) txt(RAR[q.it.r].n + ' ' + BASE[q.it.b].n, q.x, q.y + 18, 17, RAR[q.it.r].c);
  for (const e of G.en) if (e.elite && !e.pu && vis(e)) txt(e.elite + '的' + e.def.n, e.x, e.y - e.h - 54, 17, '#ff9ae6'); for (const a of G.allies) if (a.k === 'comp') txt('夥伴', a.x, a.y - 80, 17, '#6fe87a'); if (NET) netLabels(vis); else if (G.players.length > 1) for (const p of G.players) if (p.ai) lordTag(p, p.y); else if (!playHid(p) && !p.lord) txt((p.i + 1) + 'P', p.x, p.y - (gBig(p) ? 540 : 94), 18, p.i ? '#5cb4ff' : '#ff8a5a');
  for (const p of NET ? [ME()] : G.players) { if (NET && p.down || p.lord || p.ai || p.down && p.out) continue; if (p.down) { txt('倒地!按住 ' + keyName(G.players[1 - p.i] || p).act + ' 救人', p.x, p.y - 94, 19, '#ff6472'); continue; } if (p.dzE && !p.dzE.dead && p.dzE.dz > 0 && !p.dzE.net) bubble(p.dzE.x, p.dzE.y - p.dzE.h - 58, keyName(p).act, '丟網子', '#ffe14d'); const o = p.near; if (o) bubble(o.x, o.y - o.h - 26, keyName(p).act, typeof o.verb === 'function' ? o.verb(o) : o.verb, '#fff'); const q = p.nearItem; if (q) { const cur = itemById(SV.eq[p.h][BASE[q.it.b].slot]), d = Math.round(pwFor(p.h, q.it) - (cur ? pwFor(p.h, cur) : 0)); bubble(q.x, q.y - 62, keyName(p).act, '換上(戰力 ' + (d >= 0 ? '+' : '') + d + ')', d >= 0 ? '#6fe87a' : '#ff8a8a'); } }
}
function bubble(x, y, k, s, c) { const kw = Math.max(30, measure(k, 19) + 14), w = kw + measure(s, 19) + 28; X.lineWidth = 3; X.strokeStyle = OUT; rr(X, x - w / 2, y - 20, w, 40, 9, 'rgba(38,28,54,.94)'); rr(X, x - w / 2 + 6, y - 14, kw, 28, 6, '#ffe14d'); txt(k, x - w / 2 + 6 + kw / 2, y + 1, 19, OUT, 0.5, ''); txt(s, x - w / 2 + 15 + kw, y + 1, 19, c, 0, ''); }
