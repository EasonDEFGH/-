// ---------- 連線:最多 4 台在同一張地圖裡一起玩 ----------
// 每一台跑一樣的遊戲,只互傳「這一格按了什麼」。每一格都等到大家的按鍵都到了才算,所以怪物、傷害、掉落物會完全一樣。
// 每個人有一個固定的號碼(p.i,0~3),有人離開也不會變;NET.L 是還在的人,照進來的順序,排第一的(待最久的)當「帶頭的」,負責收新的人、對帳、處理斷線
// 畫面、聲音、鏡頭各自處理:NSIM=1 是正在算遊戲(用共用的亂數),其他時候用自己的亂數,兩邊畫質不同也不會影響結果
const NRND = VRND, NQ = FXL[2], NBIT = ['atk', 'act', 'dash', 'ult', 'sk0', 'sk1', 'sk2', 'sk3', 'tk0', 'tk1', 'tk2', 'tk3'], NBUF = 1024;
const netKeys = (K, a) => /^[st]k/.test(a) ? K[a.slice(0, 2)][+a[2]] : K[a];
const NMAX = 4, PLN = i => G.players.find(p => p.i === i), ME = () => NET ? PLN(NET.me) : G.players[0], netBoss = () => NET.L[0] === NET.me;
const NKM = Array.from({ length: NMAX }, (_, i) => { const K = { up: [], down: [], left: [], right: [], sk: [], tk: [] }; for (const a of NBIT) { const k = ['n' + i + a]; if (/^[st]k/.test(a)) K[a.slice(0, 2)].push(k); else K[a] = k; } return K; }), NOKM = { up: [], down: [], left: [], right: [], dash: [], act: [], ult: [], atk: [], sk: [[], [], [], []], tk: [[], [], [], []] }, keyMap = p => p.ai ? NOKM : NET ? NKM[p.i] : G.players.length === 1 || p.lone ? KMSOLO : KM[p.i]; // 連線時每個人用自己的一組虛擬按鍵
// 亂數:兩邊從同一個號碼開始,抽的順序一樣,結果就一樣
function netRnd() { const N = NET; let s = N.seed = N.seed + 0x6D2B79F5 | 0; N.rn++; s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0) / 4294967296; }
// 現在算到誰的東西:存檔(裝備、技能樹)和操作設定換成那個人的
function netCx(i) { if (!NET || NET.c === i || !(i >= 0)) return; NET.c = i; if (NSIM) { SV = NET.sv[i]; OPT = NET.opt[i]; } }
const asP = (p, fn) => { if (!NET) return fn(); const c = NET.c; netCx(p.i); try { return fn(); } finally { netCx(c); } };
const treeTm = k => { if (!NET) return treeLv(k); let m = 0; for (const i of NET.L) m = Math.max(m, NET.sv[i].tree[k] || 0); return m; }; // 整隊共用的加成:看練得比較高的那個人
// 包起來的函式:連線時才換上,離線就換回原本的,單機完全不受影響
const NWRAP = {};
function netVis(fn) { NSIM = 0; Math.random = NRND; Q = NET.q; try { return fn(); } finally { NSIM = 1; Math.random = netRnd; Q = NQ; } } // 只跟畫面、聲音有關
const nvis = f => function () { return NSIM ? netVis(() => f.apply(this, arguments)) : f.apply(this, arguments); };
const nctx = (f, k) => function () { const p = arguments[k], c = NET.c; if (!p || p.i === c || p.i === undefined) return f.apply(this, arguments); netCx(p.i); try { return f.apply(this, arguments); } finally { netCx(c); } }; // 用第 k 個參數那個人的存檔
const ncmd = (f, name, pack = (...a) => a) => function () { return NSIM ? f.apply(this, arguments) : netSay(name, pack(...arguments)); }; // 在選單裡按的:送出去,兩邊同一格一起做
const noff = f => function () { return NSIM ? f.apply(this, arguments) : undefined; }; // 選單裡不直接改場上的東西
function netWrap() {
  const W = NWRAP, set = (o, mk) => { for (const k in o) if (!W[k]) { W[k] = o[k]; mk(k, o[k]); } };
  set({ part, burst, fxAdd, num, dnum, sfx, ply, spr, needFx, music, dieSnd, resize, tinted, hitFx, blast, boomX, boltFx, poofFx, puffFx, powerUp, craterAt, wetAt, tailEnd, gSpike, gFling, gAsm, gNuke, gBolt, trlTick, gFlyTick }, (k, f) => netPut(k, nvis(f)));
  set({ slamFx }, (k, f) => netPut(k, function (x, y, r, c, o) { if (NSIM && o && o.hv) hitstop(r > 170 ? 0.07 : 0.045, r > 170 ? 0.05 : 0.03); return vfx(() => f(x, y, r, c, o)); })); set({ hitstop }, (k, f) => netPut(k, function (t, z) { if (NSIM) f(t, z); })); // 頓一下會讓整個世界變慢,兩邊要一起頓
  set({ pfx }, (k, f) => netPut(k, function (key, x, y, sc, T, fl) { if (!NSIM) return f(key, x, y, sc, T, fl); if (key === 'slamL') { slamFx(x, y, 190 * (sc || 1), 'gold', { hv: 1 }); return true; } vfx(() => f(key, x, y, sc, T, fl) || burst(x, y - 16, 8, ['#fff', '#ffe98a', '#bfeaff'], 220, 8, 0.4)); return true; })); // 特效圖還沒準備好的手機,也要當成有放
  set({ hitEnemy, kill, fire, startRevive, reviveP, goDown, takeSkill, updateGiant }, (k, f) => netPut(k, nctx(f, { hitEnemy: 2, kill: 1 }[k] || 0)));
  set({ recalc }, (k, f) => netPut(k, noff(nctx(f, 0)))); set({ collect }, (k, f) => netPut(k, nctx(f, 1))); set({ placePlayers }, (k, f) => netPut(k, noff(f)));
  set({ hurt }, (k, f) => netPut(k, function (p) { const h = G.hit, c = NET.c; netCx(p.i); try { return f.apply(this, arguments); } finally { netCx(c); if (p.i !== NET.me) G.hit = h; } }));
  set({ toast, banner }, (k, f) => netPut(k, function () { if (!NSIM || NET.pl < 0 || NET.pl === NET.me) return f.apply(this, arguments); })); // 隊友自己的提示不要跳在我這裡
  set({ leash }, k => netPut(k, () => { })); set({ updateCam }, (k, f) => netPut(k, nvis(dt => netSolo(() => { const p = G.players[0], q = p && p.down && !p.lord ? netFol(p) : null; if (q) G.players[0] = q; try { f(dt); } finally { G.players[0] = p; } })))); set({ castUlt }, (k, f) => netPut(k, nctx(p => { const r = f(p); if (r) netUlt(p); return r; }, 0)));
  set({ addItem }, (k, f) => netPut(k, function (it) { const r = f(it); if (NSIM && !NET.own) { const c = NET.c; try { for (const i of NET.L) if (i !== c) { netCx(i); f(JSON.parse(JSON.stringify(it))); } } finally { netCx(c); } } return r; })); // 撿到的裝備每個人都有一份
  set({ openUI }, (k, f) => netPut(k, function (n, a) { if (!NSIM) return f(n, a); if (n === 'merchant') stockMerchant(a.o); if (n === 'result' || n === 'levelup' || NET.c === NET.me) NET.uiq.push([n, a]); }));
  set({ startRun, startTower, startDay, startDef, startLord, startBig }, (k, f) => netPut(k, function (...a) { if (!NSIM) return netAsk(k, a); NET.uiq.push([null]); return f(...a); })); set({ enterBase }, (k, f) => netPut(k, function () { if (!NSIM) return netSay('home'); NET.uiq.push([null]); f(); netBase(); }));
  set({ toTitle }, (k, f) => netPut(k, function () { NET.bye = 'title'; })); set({ endRun }, (k, f) => netPut(k, function (w) { return NSIM ? f(w) : netSay('quit'); })); set({ travelTo }, (k, f) => netPut(k, function (r) { return NSIM ? f(r) : netSay('tp', r.id); })); set({ setHard }, (k, f) => netPut(k, function (v) { return NSIM ? f(v) : netSay('hard', v); }));
}
// 函式宣告可以直接換掉;名字固定寫在這裡,不用 eval
function netPut(k, f) {
  switch (k) {
    case 'part': part = f; break; case 'burst': burst = f; break; case 'fxAdd': fxAdd = f; break; case 'num': num = f; break; case 'dnum': dnum = f; break; case 'sfx': sfx = f; break; case 'ply': ply = f; break; case 'spr': spr = f; break;
    case 'needFx': needFx = f; break; case 'music': music = f; break; case 'dieSnd': dieSnd = f; break; case 'resize': resize = f; break; case 'tinted': tinted = f; break; case 'hitFx': hitFx = f; break; case 'blast': blast = f; break; case 'boomX': boomX = f; break; case 'boltFx': boltFx = f; break; case 'poofFx': poofFx = f; break; case 'puffFx': puffFx = f; break; case 'powerUp': powerUp = f; break; case 'craterAt': craterAt = f; break; case 'wetAt': wetAt = f; break; case 'tailEnd': tailEnd = f; break;
    case 'gSpike': gSpike = f; break; case 'gFling': gFling = f; break; case 'gAsm': gAsm = f; break; case 'gNuke': gNuke = f; break; case 'gBolt': gBolt = f; break; case 'trlTick': trlTick = f; break; case 'gFlyTick': gFlyTick = f; break; case 'slamFx': slamFx = f; break; case 'hitstop': hitstop = f; break; case 'pfx': pfx = f; break;
    case 'hitEnemy': hitEnemy = f; break; case 'kill': kill = f; break; case 'fire': fire = f; break; case 'castUlt': castUlt = f; break; case 'startRevive': startRevive = f; break; case 'reviveP': reviveP = f; break; case 'goDown': goDown = f; break; case 'takeSkill': takeSkill = f; break; case 'updateGiant': updateGiant = f; break;
    case 'recalc': recalc = f; break; case 'collect': collect = f; break; case 'placePlayers': placePlayers = f; break; case 'hurt': hurt = f; break; case 'toast': toast = f; break; case 'banner': banner = f; break; case 'leash': leash = f; break; case 'updateCam': updateCam = f; break; case 'addItem': addItem = f; break; case 'openUI': openUI = f; break;
    case 'startRun': startRun = f; break; case 'startTower': startTower = f; break; case 'startDay': startDay = f; break; case 'startDef': startDef = f; break; case 'startLord': startLord = f; break; case 'startBig': startBig = f; break; case 'enterBase': enterBase = f; break; case 'endRun': endRun = f; break; case 'travelTo': travelTo = f; break; case 'setHard': setHard = f; break; case 'toTitle': toTitle = f; break;
    default: throw new Error('netPut ' + k);
  }
}
function netUnwrap() { for (const k in NWRAP) { netPut(k, NWRAP[k]); delete NWRAP[k]; } }
// 畫自己的畫面時,暫時當成只有自己一個人(狀態列、按鈕、選單、鏡頭都用單人的樣子)
let MATES = []; // 其他人
const netFol = p => { let q = MATES.find(q => q === NET.fol && !q.down); if (!q) for (const o of MATES) if (!o.down && (!q || dist(p, o) < dist(p, q))) q = o; NET.fol = q; return q; }; // 我倒下的時候,鏡頭跟著最近的隊友
const netRoom = p => { let b = null, d = 1e9; for (const q of G.map.rooms) if (q.seen) { const D = Math.max(q.x - p.x, p.x - q.x - q.pw, 0) + Math.max(q.y - p.y, p.y - q.y - q.ph, 0); if (D < d) { d = D; b = q; } } return b; }; // 這個人在哪一間;走道上就算最近的那一間
function netSolo(fn) {
  const P = G.players, p = ME(), R = G.run; MATES = P.filter(q => q !== p); const r = G.room; if (!p) return fn(); const i = p.i, pd = R && R.pend; G.players = [p]; if (R) R.pend = p.pd || 0;
  if (G.scene === 'run' && r && r.state !== 'active' && G.map) { const q = netRoom(p); if (q) G.room = q; }
  try { return fn(); } finally { if (G.players.length === 1 && G.players[0] === p) G.players = P; if (R) R.pend = pd; if (G.room !== r && G.run === R) G.room = r; p.i = i; }
}
function netTrim(o) { let n = 0, f = -1; for (let i = 0; i < G.zones.length; i++) if (!G.zones[i].vis === !o.vis && !G.zones[i].cut && G.zones[i].k !== 'sumo') { n++; if (f < 0) f = i; } if (n > 70) G.zones[f].cut = 1; } // 太多就丟掉最舊的;只看畫面的和遊戲用的分開數,不然兩支手機會丟掉不一樣的。只做記號,這一格算完才拿掉:算到一半抽走會害後面那個少算一次
// ---------- 開始和結束 ----------
const netOpt = o => ({ atk: o.atk === 'manual' ? 'manual' : 'auto', skill: o.skill === 'auto' ? 'auto' : 'manual', hard: hasK(HARD, o.hard) ? o.hard : 'normal', shake: true, labels: true, sm: false });
const netSave = (s, own) => { const c = cleanSave(JSON.parse(JSON.stringify(s))); c.coop = false; c.shop = own ? s.shop : null; return c; }; // 兩邊都用整理過的存檔算,欄位才會一樣
function netStart(me, g, my) { // g:{ s 種子, L 有誰, sv, opt 每個人的存檔和設定, T, cn 從第幾格開始, no 房號 };my:我自己送出去的存檔
  saveGame(); try { localStorage.setItem('monster-brawl-save-before-net', packSave(SV)); } catch (e) { } const nw = !my.tut.base, A = f => Array.from({ length: NMAX }, (_, i) => f(i)), sv = g.sv.map((s, i) => s ? netSave(i === me ? my : s, i === me) : null), opt = g.opt.map((o, i) => netOpt(i === me ? OPT : o || {})), hard = netOpt(g.opt[g.L[0]] || {}).hard; for (const s of sv) if (s) s.tut.base = 1; for (const o of opt) o.hard = hard; netWrap(); netMath(1); const T = g.T | 0;
  NET = { me, L: g.L.slice(), K: A(() => null), sv, opt, lo: OPT, q: Q, seed: g.s | 0, rn: 0, c: 0, pl: -1, T: T ? T + 1 : 0, ni: T ? T + NJOIN : 0, D: 4, hz: 60, acc: 0, wait: 0, away: A(() => 0), an: A(() => 0), inp: A(() => new Array(NBUF)), got: A(() => T ? T : -1), cmd: A(() => []), cn: A(i => g.cn ? g.cn[i] : 0), cr: A(i => g.cn ? g.cn[i] : 0), gen: A(i => g.gen ? g.gen[i] : 0), early: [], pq: [], w0: '', mv: A(() => null), av: A(() => null), can: 0, uiq: [], vk: Object.create(null), vp: Object.create(null), vm: { x: 0, y: 0, fx: 0.5, fy: 0.5 }, pp: {}, hs: A(() => new Map()), ask: null, own: 0, bad: 0, err: 0, cut: A(() => 0), gh: A(() => 0), byes: A(() => 0), lt: A(() => 0), dq: null, ms: A(() => null), mw: A(() => 0), mt: A(() => 0), no: g.no || '', fol: null };
  NET.nc = NET.cn[me]; if (T) for (const i of g.L) netBlank(i, i === me ? T + NJOIN - 1 : T); SV = sv[me]; G.ui = null; ui.stack = []; clearInput(); netReset(); netRun(() => { enterBase(); if (g.P) netPlace(g.P); }); netUI(); if (nw) openUI('help');
}
const NJOIN = 45; // 中途加入的人,前面這幾格當成什麼都沒按,讓他有時間準備好
function netBlank(i, t) { const N = NET, B = N.inp[i], n = N.got[i] >= 0 && B[N.got[i] % NBUF] ? B[N.got[i] % NBUF].n : N.cr[i]; for (let k = Math.max(N.got[i] + 1, t - NBUF + 100, 0); k <= t; k++) B[k % NBUF] = { t: k, b: 0, x: 0, y: 0, u: 0, v: 0, n }; if (t > N.got[i]) N.got[i] = t; }
const netPlace = P => { for (const [i, x, y, f] of P) { const p = PLN(i); if (p) { p.x = x; p.y = y; p.face = f; } } }, netSpots = () => G.players.map(p => [p.i, p.x, p.y, p.face]);
function netAdd(a) { // 有人中途加入(只有在基地):大家在同一格重新進一次基地,新的人從這一格開始
  const N = NET, i = a.i | 0; if (N.L.includes(i) || i < 0 || i >= NMAX || G.scene !== 'base' || G.play) return netWelcome(a); let s; try { s = netSave(a.sv); } catch (e) { return; } const T = N.T, P = netSpots(), hard = N.opt[N.L[0]].hard; s.tut.base = 1; N.sv = N.sv.map((q, j) => q ? netSave(q, j === N.me) : null); N.sv[i] = s; N.opt[i] = Object.assign(netOpt(a.opt || {}), { hard }); N.nsv = 1; N.L = [...N.L, i]; N.cn[i] = N.cr[i] = 0; N.cmd[i] = []; N.gen[i] = T; N.got[i] = -1; N.inp[i] = new Array(NBUF); netBlank(i, T + NJOIN - 1); N.cut[i] = N.gh[i] = N.byes[i] = N.lt[i] = N.away[i] = N.an[i] = 0; N.seed = a.s | 0; N.rn = 0; N.ask = null; N.bad = N.fixT = 0; for (const m of N.hs) m.clear(); for (const k of N.K) if (k && k.ak) k.ak[i] = N.got[i];
  const S = netCopy2(N.sv.map(q => q && Object.assign({}, q, { shop: null }))); netReset(); enterBase(); N.uiq.length = 0; netPlace(P); vfx(() => { const p = PLN(i); if (p) { pfx('poof', p.x, p.y); ringFx(p.x, p.y, 110, NPC[i], 0.45, 7); } }); sfx('win'); toast(HEROES[s.p[0]].n + ' 加入了!現在 ' + N.L.length + ' 個人', '#6fe87a', 4); for (const m of N.early.splice(0)) netCmdIn(m, null); netWelcome(a, T, P, S);
}
function netOut(j) { // 有人離開:大家在同一格把他拿掉,其他人繼續玩
  const N = NET, q = PLN(j), R = G.run; if (!N.L.includes(j)) return; N.L = N.L.filter(i => i !== j); N.gh[j] = 0; if (N.K[j]) { N.K[j].close(); N.K[j] = null; } if (N.ask) { if (N.ask.i === j) N.ask = null; else netVote(); }
  if (q) { vfx(() => { pfx('poof', q.x, q.y); ringFx(q.x, q.y, 90, NPC[j], 0.4, 6); }); sfx('blink'); const h = coopHp(), b = coopBoss(); G.players = G.players.filter(p => p !== q); coopCut(h, b); rlGone(); if (q.lord) { q.lord.pl = null; q.lord = null; } q.gone = q.down = true; if (q.car) { q.car.by = null; q.car = null; } G.allies = G.allies.filter(a => a.p !== q); G.shots = G.shots.filter(b => b.p !== q); G.lobs = G.lobs.filter(l => l.p !== q && l.mq !== q); G.zones = G.zones.filter(z => z.p !== q && z.by !== q); for (const z of G.zones) if (z.ut === q) z.ut = null; for (const t of timers) if (t.ut === q) t.ut = null; for (const p of G.players) if (p.thr === q) p.thr = null; if (N.sumo && N.sumo.P && N.sumo.P.includes(j)) { N.sumo.st = 0; N.sumo.t = 2; }
    if (R && !R.over && G.players.length && !alive().length) endRun(false); }
  if (N.L.length > 1) toast(HEROES[N.sv[j].p[0]].n + ' 離開了,其他人繼續玩', '#ffb53d', 4); else N.alone = 1;
}
function netReset() { // 之前玩過的東西不要影響結果
  G.t = 0; G.hs = G.hsc = 0; G.dr = null; G.mUse = 0; navR = null; NAVF.clear(); tkB = tkT = 0; CHE = null; popN = popT = 0; blLow = 0; blQ.length = 0; UC = null; OWNA = PAS = 0; SCX = null; TRL = []; IRIS = null; G.calmT = 0; G.lure = [];
}
function netEnd(solo) { // solo:留下來自己繼續玩
  const N = NET; if (!N) return; const me = N.me, p = PLN(me); roomClose(); if (G.scene === 'run' && G.run && (G.run.over || !solo || solo === 'title')) netRun(runFin); netSync(1); netUnwrap(); netMath(0); NET = null; NSIM = 0; Math.random = NRND; Q = N.q; OPT = N.lo; SV = N.sv[me]; plainMe(me); applyFx();
  for (const K of [...N.K, ...N.ms]) if (K && !K.byed) K.close(); if (G.ui === 'netask' || G.ui === 'netwait' || G.ui === 'netroom') { G.ui = null; resetUI(); } G.toasts = G.toasts.filter(t => t.t > 0);
  if (G.scene === 'run' && solo && p && !(G.run && G.run.over)) { const R = G.run, h = coopHp(), b = coopBoss(); G.players = [p]; coopCut(h, b); if (R.lord) { if (R.lord.e.pl !== p) R.lord.e.pl = null; else R.lord.who = 0; } for (const o of G.props) if (o.goods) for (const g of o.goods) if (g.sb && g.sb[me]) g.sold = true; p.i = 0; rlGone(me); if (R.tower) R.tower.old = [R.tower.old[me]]; R.pend = p.pd || 0; R.lives++; if (p.down && !p.lord) { p.down = false; goDown(p); } G.allies = G.allies.filter(a => a.p === p); G.shots = G.shots.filter(b => b.p === p); G.lobs = []; G.zones = G.zones.filter(z => !z.p || z.p === p); recalc(p); for (const z of G.zones) if (z.ut && z.ut !== p) z.ut = null; for (const t of timers) if (t.ut && t.ut !== p) t.ut = null; }
  else if (G.play && G.scene === 'base' && solo && solo !== 'title' && p) { G.players = [p]; p.i = 0; p.thr = null; } // 玩到一半:自己接著玩,別人的位子由電腦接手
  else if (G.scene !== 'title' && solo !== 'title') { G.ui = null; enterBase(); }
  saveGame();
}
// ---------- 算一格 ----------
function netRun(fn) {
  const N = NET, k = keys, pr = pressed, m = mouse, sv = SV, op = OPT, u = G.ui, a = G.arg, q = Q, M = N.sv.map(s => s && [s.coins, s.stones]); N.q = Q; NSIM = 1; N.c = -1; N.pl = -1; netCx(0); keys = N.vk; pressed = N.vp; mouse = N.vm; G.ui = null; Q = NQ; Math.random = netRnd;
  try { fn(); } finally {
    NSIM = 0; Math.random = NRND; Q = N.q; keys = k; pressed = pr; mouse = m; SV = N.svX ? N.sv[N.me] : sv; N.svX = 0; OPT = op; G.ui = u; G.arg = a; N.c = N.me; for (const c in N.vp) delete N.vp[c];
    if (!N.own) { const d = N.sv.map((s, i) => s && M[i] ? [Math.max(0, s.coins - M[i][0]), Math.max(0, s.stones - M[i][1])] : [0, 0]), c = d.reduce((a, q) => a + q[0], 0), t = d.reduce((a, q) => a + q[1], 0); if (c || t) N.sv.forEach((s, i) => { if (s) { s.coins += c - d[i][0]; s.stones += t - d[i][1]; } }); } N.own = 0; // 賺到的金幣、強化石大家都拿
  }
  for (const [n, o] of N.uiq.splice(0)) if (n === null) { G.ui = null; ui.stack = []; resetUI(); } else if (NET === N) netSolo(() => openUI(n, n === 'levelup' ? {} : o));
}
function netKeysIn(i, I) { // 把收到的按鍵放進遊戲
  for (const k of ['x', 'y', 'u', 'v']) I[k] |= 0; // 搖桿會推出「負的零」,傳過去卻變成普通的零,兩台的轉身方向就相反了
  const N = NET, K = NKM[i]; NBIT.forEach((a, j) => { const k = netKeys(K, a)[0]; N.vk[k] = !!(I.b >> j & 1); if (I.b >> j + 12 & 1) N.vp[k] = true; }); N.mv[i] = I.x || I.y ? [I.x / 127, I.y / 127] : null; N.av[i] = I.b >> 24 & 1 ? { x: I.u / 127, y: I.v / 127 } : null; const p = PLN(i); if (p && I.b >> 25 & 1) p.hold = null; if (p && I.b >> 26 & 1) p.wantPick = 1; if (p) p.menu = I.b >> 27 & 1;
}
function netStep(dt) {
  const N = NET, T = N.T, bad = e => { console.error(e); if (++N.err > 60 && N.err % 60 === 0) netSay('quit'); }; // 出錯也要往下一格走,大家才不會卡住
  try { netRun(() => { for (const i of N.L) { if (!N.L.includes(i)) continue; const I = N.inp[i][T % NBUF]; netKeysIn(i, I); while (N.cn[i] < I.n) { const c = N.cmd[i][N.cn[i]]; N.cmd[i][N.cn[i]++] = null; netCx(i); netDo(i, c[0], c[1]); netCx(0); } } if (G.scene === 'run' || G.scene === 'base') update(dt); }); } catch (e) { bad(e); }
  while (N.adds && N.adds.length) { const a = N.adds.shift(); try { netRun(() => netAdd(a)); } catch (e) { bad(e); } } // 等這一格每個人的事都做完,才讓新的人進來
  N.T++; if (NET !== N) return; if (T % 30 === 0) { N.hs[N.me].set(T, netHash()); netCheck(T); }
}
function netHash() { let h = NET.seed ^ NET.rn; const v = x => { h = Math.imul(h ^ (x * 64 | 0), 16777619); }; for (const p of G.players) { v(p.x); v(p.y); v(p.hp); v(p.ult * 9); } for (const e of G.en) { v(e.x); v(e.y); v(e.hp); } v(G.shots.length); v(G.picks.length); v(G.run ? G.run.kills : 0); if (G.run && G.run.push) for (const u of G.run.push.U) { v(u.x); v(u.hp); } const S = G.play; if (S) { for (const L of [S.A, S.E]) if (L) for (const a of L) { v(a.x); v(a.y); v(a.hp || 0); v(a.n || 0); } v(S.T); v(S.C.length); } return h >>> 0; }
function netTurn(p, dt) { const N = NET; if (!p) { N.pl = -1; netCx(0); netTick(dt); return; } netCx(p.i); N.pl = p.i; netMove(p, dt); updatePlayer(p, dt); N.pl = -1; }
// ---------- 自己的按鍵 ----------
function netLocal() { // 這一格我按了什麼
  const N = NET, p = ME(), I = { b: 0, x: 0, y: 0, u: 0, v: 0, n: N.nc }; if (G.ui || cmdOn || document.hidden || N.ask) { I.b = 1 << 25 | (G.ui ? 1 << 27 : 0); N.pp = {}; N.can = 0; return I; }
  NBIT.forEach((a, j) => { const L = netKeys(KMSOLO, a); if (anyKey(L)) I.b |= 1 << j; if (L.some(k => N.pp[k])) I.b |= 1 << j + 12; }); if (mouse.down && manAtk()) I.b |= 1; if (PICKK.some(k => N.pp[k]) || N.pick) I.b |= 1 << 26; N.pick = 0; if (N.can || mouse.right) I.b |= 1 << 25; N.can = 0; N.pp = {};
  let m = joyDir(); if (!m) { let x = (anyKey(KMSOLO.right) ? 1 : 0) - (anyKey(KMSOLO.left) ? 1 : 0), y = (anyKey(KMSOLO.down) ? 1 : 0) - (anyKey(KMSOLO.up) ? 1 : 0); if (x && y) { x *= 0.7071; y *= 0.7071; } m = [x, y]; } I.x = Math.round(m[0] * 127); I.y = Math.round(m[1] * 127);
  const H = p && p.hold; let v = null; if (TOUCH) { const k = [...TCH.values()].map(t => t.k).find(k => k && isAimKey(k)); if (k) N.ak = k; v = N.ak && TV[N.ak]; } else if (H) { if (H.k !== N.hk) { N.hk = H.k; N.hm = [mouse.fx, mouse.fy, G.t0 - (N.mu || -9) < 2]; } if (Math.hypot(mouse.fx - N.hm[0], mouse.fy - N.hm[1]) > 0.012) N.hm[2] = true; if (N.hm[2]) { const w = mouseW(), S = p.gi && GSK[H.k] ? gShape(H.k) : shapeOf(p, H.k) || {}, R = S.R || 200, dx = w.x - p.x, dy = w.y - p.y + 10, l = Math.hypot(dx, dy) || 1, q = Math.min(1, l / R) / l; v = { x: dx * q, y: dy * q }; } } else N.hk = null; if (mouse.down) N.mu = G.t0;
  if (v) { I.b |= 1 << 24; I.u = Math.round(clamp(v.x, -1, 1) * 127); I.v = Math.round(clamp(v.y, -1, 1) * 127); } return I;
}
function netMake() { const N = NET, me = N.me; while (N.ni <= N.T + N.D) { const I = netLocal(); I.t = N.ni; N.inp[me][N.ni % NBUF] = I; N.got[me] = N.ni++; } for (const j of N.L) if (N.gh[j]) netBlank(j, N.ni - 1); } // 離開的人:帶頭的幫他送「什麼都沒按」,直到大家把他拿掉
const netReady = () => { const N = NET; return N.L.every(j => N.got[j] >= N.T); };
function netAdv(j) { const N = NET, B = N.inp[j]; for (;;) { const I = B[(N.got[j] + 1) % NBUF]; if (I && I.t === N.got[j] + 1 && I.n <= N.cr[j] && I.t < N.T + NBUF - 80) N.got[j]++; else break; } } // 按鍵和它前面的事都到了,才算收到
// 說一件事(選技能、買東西、出發……):排在下一個還沒送出的按鍵後面,每一台都會在同一格做
function netSay(f, a) { const N = NET; if (!N || N.nc > 65000) return; if (a !== undefined) a = JSON.parse(JSON.stringify(a)); /* 自己用的跟傳過去的要一模一樣 */ N.cmd[N.me][N.nc] = [f, a]; netTell({ k: 'c', p: N.me, g: N.gen[N.me], i: N.nc++, f, a }); N.cr[N.me] = N.nc; }
const netTell = (m, x) => { for (const K of NET.K) if (K && K !== x) K.say(m); }; // 跟每一台說(x 除外)
function netCmdIn(m, L) { // 收到一件事:記下來,再轉給其他人(他們可能沒有跟他直接連上)
  const N = NET, p = m.p, i = m.i; if (!(p >= 0 && p < NMAX) || !Number.isInteger(p) || p === N.me || !Number.isInteger(i) || i < 0 || i > 65500 || typeof m.f !== 'string') return; if (m.g !== N.gen[p] || !N.L.includes(p)) { if (m.g > N.T - 30 && L && N.early.length < 400) N.early.push(m); return; }
  if (i < N.cr[p] || N.cmd[p][i]) return; N.cmd[p][i] = [m.f, m.a]; while (N.cmd[p][N.cr[p]]) N.cr[p]++; netAdv(p); for (const K of N.K) if (K && K !== L && K.s !== p) K.say(m);
}
const netLk = j => { const K = NET.K[j]; return K && !K.dead ? K : null; }; // 跟他直接連著的線
function netFrame(raw) { // 每一幀:看時間到了幾格,就算幾格
  const N = NET; if (N.bye) { const b = N.bye; netBye(); netEnd(b); if (b === 'title') { toTitle(); if (N.re) { pushUI('net'); netFind(N.re); } } return; } for (const k in pressed) N.pp[k] = 1; const now = performance.now() / 1000, dt = 1 / N.hz; let ahead = -99, w = 0, q = 0, n = 0; // ahead:我比最慢的那個人快幾格
  for (const K of N.K) if (K && !K.dead) { w = Math.max(w, K.rtt / 2 + K.jit * 1.6); if (K.rt) ahead = Math.max(ahead, N.T - (K.rT + (Math.min(now - K.rt, 0.3) + K.rtt / 2) * N.hz)); } if (ahead < -90) ahead = 0; for (const j of N.L) if (j !== N.me && !netLk(j)) q = w; w += q; // 沒有直接連上的,要多轉一手
  N.acc = Math.min(N.acc + raw * (1 - clamp(ahead * 0.02, -0.03, 0.1)), dt * 5);
  while (N.acc >= dt * 0.999 && n < 5 && NET === N) { netMake(); if (!netReady()) { N.acc = Math.min(N.acc, dt * 1.5); break; } netStep(dt); N.acc -= dt; n++; }
  if (NET !== N) return; if (N.alone) { const one = N.lost ? '' : '隊友離開了,你可以自己繼續玩'; netBye(); netEnd(true); if (one) toast(one, '#ffb53d', 5); return; } if (!N.lost) N.wait = n ? 0 : N.wait + (N.acc >= dt * 0.999 ? raw : 0); for (const K of N.K) if (K) K.tick(now); netGone(raw); if (NET !== N) return; if (N.wait > (netWho().some(j => N.away[j]) ? 1.5 : N.L.length > 2 ? 3 : 5) && G.ui !== 'netwait') { ui.stack = []; openUI('netwait'); }
  const d = clamp(Math.ceil(w * N.hz + 0.6), 2, 14); if (d > N.D) { N.D++; N.dt = 0; } else if (d < N.D && (N.dt = (N.dt || 0) + raw) > (N.D - d > 3 ? 0.4 : 3)) { N.D--; N.dt = 0; } netUITick(raw); // 按鍵晚幾格生效:網路快就少等,慢就多等
}
// ---------- 有人不見了 ----------
const netWho = () => NET.L.filter(j => j !== NET.me && NET.got[j] < NET.T); // 正在等誰
function netGone(raw) { // 線斷了、也沒有別人連得到他:就當他離開
  const N = NET, J = [], big = N.L.length > 2; for (const K of N.K) if (K) K.q += raw; for (const j of N.L) { if (j === N.me) continue; const K = netLk(j), ok = K && (!big || N.away[j] || K.q < 10) || !N.byes[j] && N.K.some(K => K && !K.dead && K.mask >> j & 1); N.lt[j] = ok ? 0 : N.lt[j] + raw; if (N.byes[j] && !netLk(j) || N.lt[j] > 1.5) J.push(j); }
  if (J.length && N.L.length - J.length < 2) { if (J.every(j => N.byes[j])) N.alone = 1; else if (!N.lost) { N.lost = 1; N.wait = 99; } return; } if (J.length && !N.dq) netDrop(J); const D = N.dq; if (!D) return; D.t += raw; for (const j of D.w.slice()) if (!netLk(j) || netLk(j).q > 5) D.w = D.w.filter(q => q !== j);
  if (D.w.every(j => D.ok[j])) { if (D.J.every(j => D.w.every(w => (D.ok[w][j] || 0) <= N.got[j]))) { N.dq = null; for (const j of D.J) if (N.L.includes(j)) { N.gh[j] = 1; netSay('out', j); } } } else if (D.t > 6) N.dq = null;
}
function netDrop(J) { // 不等這幾個人了:由剩下的人裡最小號的來處理
  const N = NET, L = N.L.filter(j => !J.includes(j)), live = j => { const K = netLk(j); return K && K.q < 3; }, e = L.find(j => j === N.me || live(j)); if (L.length < 2) { N.bye = 'solo'; return; } if (e !== N.me) { if (!(N.dpT > performance.now())) { N.dpT = performance.now() + 3000; netLk(e).say({ k: 'drop', J }); } return; } if (N.dq && J.every(j => N.dq.J.includes(j))) return;
  netCut(J); N.dq = { J, t: 0, ok: {}, w: L.filter(j => j !== N.me && live(j)) }; for (const j of N.dq.w) N.K[j].say({ k: 'cut', J });
}
function netCut(J) { const N = NET; for (const j of J) { if (j === N.me || !(j >= 0 && j < NMAX)) continue; N.cut[j] = 1; if (N.K[j]) { N.K[j].close(); N.K[j] = null; } N.inp[j].forEach((I, k) => { if (I && I.t > N.got[j]) N.inp[j][k] = null; }); } } // 從現在起不收他直接送來的,只收別人手上已經有的,大家停在同一格
