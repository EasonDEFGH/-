// ---------- 連線:兩支手機在同一張地圖裡一起玩 ----------
// 兩邊跑一樣的遊戲,只互傳「這一格按了什麼」。每一格都等到兩個人的按鍵都到了才算,所以怪物、傷害、掉落物會完全一樣。
// 畫面、聲音、鏡頭各自處理:NSIM=1 是正在算遊戲(用共用的亂數),其他時候用自己的亂數,兩邊畫質不同也不會影響結果
const NRND = VRND, NQ = FXL[2], NBIT = ['atk', 'act', 'dash', 'ult', 'sk0', 'sk1', 'sk2', 'sk3', 'tk0', 'tk1', 'tk2', 'tk3'], NBUF = 1024;
const netKeys = (K, a) => /^[st]k/.test(a) ? K[a.slice(0, 2)][+a[2]] : K[a];
const ME = () => NET ? G.players[NET.me] : G.players[0], MATE = () => NET ? G.players[1 - NET.me] : null;
// 亂數:兩邊從同一個號碼開始,抽的順序一樣,結果就一樣
function netRnd() { const N = NET; let s = N.seed = N.seed + 0x6D2B79F5 | 0; N.rn++; s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0) / 4294967296; }
// 現在算到誰的東西:存檔(裝備、技能樹)和操作設定換成那個人的
function netCx(i) { if (!NET || NET.c === i || !(i >= 0)) return; NET.c = i; if (NSIM) { SV = NET.sv[i]; OPT = NET.opt[i]; } }
const asP = (p, fn) => { if (!NET) return fn(); const c = NET.c; netCx(p.i); try { return fn(); } finally { netCx(c); } };
const treeTm = k => NET ? Math.max(NET.sv[0].tree[k] || 0, NET.sv[1].tree[k] || 0) : treeLv(k); // 整隊共用的加成:看練得比較高的那個人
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
  set({ leash }, k => netPut(k, () => { })); set({ updateCam }, (k, f) => netPut(k, nvis(dt => netSolo(() => { const p = G.players[0], q = MATE1; if (p && p.down && q && !q.down) G.players[0] = q; try { f(dt); } finally { G.players[0] = p; } })))); set({ castUlt }, (k, f) => netPut(k, nctx(p => { const r = f(p); if (r) netUlt(p); return r; }, 0)));
  set({ addItem }, (k, f) => netPut(k, function (it) { const r = f(it); if (NSIM && !NET.own) { const c = NET.c; netCx(1 - c); try { f(JSON.parse(JSON.stringify(it))); } finally { netCx(c); } } return r; })); // 撿到的裝備兩個人都有一份
  set({ openUI }, (k, f) => netPut(k, function (n, a) { if (!NSIM) return f(n, a); if (n === 'merchant') stockMerchant(a.o); if (n === 'result' || n === 'levelup' || NET.c === NET.me) NET.uiq.push([n, a]); }));
  set({ startRun, startTower, startDay }, (k, f) => netPut(k, function (...a) { if (!NSIM) return netAsk(k, a); NET.uiq.push([null]); return f(...a); })); set({ enterBase }, (k, f) => netPut(k, function () { if (!NSIM) return netSay('home'); NET.uiq.push([null]); f(); netBase(); }));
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
    case 'startRun': startRun = f; break; case 'startTower': startTower = f; break; case 'startDay': startDay = f; break; case 'enterBase': enterBase = f; break; case 'endRun': endRun = f; break; case 'travelTo': travelTo = f; break; case 'setHard': setHard = f; break; case 'toTitle': toTitle = f; break;
    default: throw new Error('netPut ' + k);
  }
}
function netUnwrap() { for (const k in NWRAP) { netPut(k, NWRAP[k]); delete NWRAP[k]; } }
// 畫自己的畫面時,暫時當成只有自己一個人(狀態列、按鈕、選單、鏡頭都用單人的樣子)
let MATE1 = null;
function netSolo(fn) {
  const P = G.players, p = P[NET.me], R = G.run; MATE1 = P[1 - NET.me]; const r = G.room; if (!p) return fn(); const i = p.i, pd = R && R.pend; G.players = [p]; if (R) R.pend = p.pd || 0;
  if (G.scene === 'run' && r && r.state !== 'active' && G.map) { const q = G.map.rooms.find(q => q.seen && inRoom(q, p)); if (q) G.room = q; }
  try { return fn(); } finally { if (G.players.length === 1 && G.players[0] === p) G.players = P; if (R) R.pend = pd; if (G.room !== r && G.run === R) G.room = r; p.i = i; }
}
function netTrim(o) { let n = 0, f = -1; for (let i = 0; i < G.zones.length; i++) if (!G.zones[i].vis === !o.vis && !G.zones[i].cut && G.zones[i].k !== 'sumo') { n++; if (f < 0) f = i; } if (n > 70) G.zones[f].cut = 1; } // 太多就丟掉最舊的;只看畫面的和遊戲用的分開數,不然兩支手機會丟掉不一樣的。只做記號,這一格算完才拿掉:算到一半抽走會害後面那個少算一次
// ---------- 開始和結束 ----------
const netOpt = o => ({ atk: o.atk === 'manual' ? 'manual' : 'auto', skill: o.skill === 'auto' ? 'auto' : 'manual', hard: hasK(HARD, o.hard) ? o.hard : 'normal', shake: true, labels: true, sm: false });
const netSave = (s, own) => { const c = cleanSave(JSON.parse(JSON.stringify(s))); c.coop = false; c.shop = own ? s.shop : null; return c; }; // 兩邊都用整理過的存檔算,欄位才會一樣
function netStart(me, link, my, mate, seed) { // my:我送出去的存檔;mate:{sv, opt} 隊友的存檔和設定
  saveGame(); try { localStorage.setItem('monster-brawl-save-before-net', packSave(SV)); } catch (e) { } const mine = netSave(my, 1), his = netSave(mate.sv), op = OPT, nw = !my.tut.base; mine.tut.base = his.tut.base = 1; netWrap(); netMath(1);
  const hard = me ? netOpt(mate.opt).hard : netOpt(OPT).hard, O = [netOpt(OPT), netOpt(mate.opt)]; for (const o of O) o.hard = hard;
  NET = { me, link, sv: me ? [his, mine] : [mine, his], opt: me ? [O[1], O[0]] : O, lo: op, q: Q, seed: seed | 0, rn: 0, c: 0, pl: -1, T: 0, ni: 0, D: 4, hz: 60, acc: 0, wait: 0, away: 0, inp: [new Array(NBUF), new Array(NBUF)], got: -1, ack: -1, cmd: [[], []], cn: [0, 0], cq: [], pq: [], w0: '', mv: [null, null], av: [null, null], can: 0, uiq: [], vk: Object.create(null), vp: Object.create(null), vm: { x: 0, y: 0, fx: 0.5, fy: 0.5 }, pp: {}, hs: [new Map(), new Map()], rt: 0, rT: 0, rtt: 0.03, em: [], ask: null, own: 0, bad: 0, err: 0 };
  SV = mine; G.ui = null; ui.stack = []; clearInput(); netReset(); netRun(() => enterBase()); netUI(); if (nw) openUI('help');
}
function netReset() { // 之前玩過的東西不要影響結果
  G.t = 0; G.hs = G.hsc = 0; G.dr = null; G.mUse = 0; navR = null; NAVF.clear(); tkB = tkT = 0; CHE = null; popN = popT = 0; blLow = 0; blQ.length = 0; UC = null; OWNA = PAS = 0; SCX = null; TRL = []; IRIS = null; G.calmT = 0; G.lure = [];
}
function netEnd(solo) { // solo:留下來自己繼續玩
  const N = NET; if (!N) return; const me = N.me, p = G.players[me]; netSync(1); netUnwrap(); netMath(0); NET = null; NSIM = 0; Math.random = NRND; Q = N.q; OPT = N.lo; SV = N.sv[me]; applyFx();
  if (N.link) N.link.close(); if (G.ui === 'netask' || G.ui === 'netwait') { G.ui = null; resetUI(); } G.toasts = G.toasts.filter(t => t.t > 0);
  if (G.scene === 'run' && solo && p && !(G.run && G.run.over)) { const R = G.run; G.players = [p]; p.i = 0; R.pend = p.pd || 0; R.lives++; if (p.down) { p.down = false; goDown(p); } G.allies = G.allies.filter(a => a.p === p); G.shots = G.shots.filter(b => b.p === p); G.lobs = []; G.zones = G.zones.filter(z => !z.p || z.p === p); recalc(p); for (const z of G.zones) if (z.ut && z.ut !== p) z.ut = null; for (const t of timers) if (t.ut && t.ut !== p) t.ut = null; }
  else if (G.scene !== 'title' && solo !== 'title') { G.ui = null; enterBase(); }
  saveGame();
}
// ---------- 算一格 ----------
function netRun(fn) {
  const N = NET, k = keys, pr = pressed, m = mouse, sv = SV, op = OPT, u = G.ui, a = G.arg, q = Q, M = N.sv.map(s => [s.coins, s.stones]); N.q = Q; NSIM = 1; N.c = -1; N.pl = -1; netCx(0); keys = N.vk; pressed = N.vp; mouse = N.vm; G.ui = null; Q = NQ; Math.random = netRnd;
  try { fn(); } finally {
    NSIM = 0; Math.random = NRND; Q = N.q; keys = k; pressed = pr; mouse = m; SV = sv; OPT = op; G.ui = u; G.arg = a; N.c = N.me; for (const c in N.vp) delete N.vp[c];
    const d = N.sv.map((s, i) => [Math.max(0, s.coins - M[i][0]), Math.max(0, s.stones - M[i][1])]); if (!N.own) N.sv.forEach((s, i) => { s.coins += d[1 - i][0]; s.stones += d[1 - i][1]; }); N.own = 0; // 賺到的金幣、強化石兩個人都拿
  }
  for (const [n, o] of N.uiq.splice(0)) if (n === null) { G.ui = null; ui.stack = []; resetUI(); } else if (NET === N) netSolo(() => openUI(n, n === 'levelup' ? {} : o));
}
function netKeysIn(i, I) { // 把收到的按鍵放進遊戲
  for (const k of ['x', 'y', 'u', 'v']) I[k] |= 0; // 搖桿會推出「負的零」,傳過去卻變成普通的零,兩台的轉身方向就相反了
  const N = NET, K = KM[i]; NBIT.forEach((a, j) => { const k = netKeys(K, a)[0]; N.vk[k] = !!(I.b >> j & 1); if (I.b >> j + 12 & 1) N.vp[k] = true; }); N.mv[i] = I.x || I.y ? [I.x / 127, I.y / 127] : null; N.av[i] = I.b >> 24 & 1 ? { x: I.u / 127, y: I.v / 127 } : null; const p = G.players[i]; if (p && I.b >> 25 & 1) p.hold = null; if (p && I.b >> 26 & 1) p.wantPick = 1; if (p) p.menu = I.b >> 27 & 1;
}
function netStep(dt) {
  const N = NET, T = N.T, A = N.inp[0][T % NBUF], B = N.inp[1][T % NBUF];
  try { netRun(() => { [A, B].forEach((I, i) => { netKeysIn(i, I); while (N.cn[i] < I.n) { const c = N.cmd[i][N.cn[i]]; N.cmd[i][N.cn[i]++] = null; netCx(i); netDo(i, c[0], c[1]); netCx(0); } }); if (G.scene === 'run' || G.scene === 'base') update(dt); }); } catch (e) { console.error(e); if (++N.err > 60 && N.err % 60 === 0) netSay('quit'); } // 出錯也要往下一格走,兩邊才不會卡住
  N.T++; if (NET !== N) return; if (T % 30 === 0) { const h = netHash(); N.hs[0].set(T, h); netCheck(T); }
}
function netHash() { let h = NET.seed ^ NET.rn; const v = x => { h = Math.imul(h ^ (x * 64 | 0), 16777619); }; for (const p of G.players) { v(p.x); v(p.y); v(p.hp); v(p.ult * 9); } for (const e of G.en) { v(e.x); v(e.y); v(e.hp); } v(G.shots.length); v(G.picks.length); v(G.run ? G.run.kills : 0); return h >>> 0; }
function netTurn(p, dt) { const N = NET; if (!p) { N.pl = -1; netCx(0); netTick(dt); return; } netCx(p.i); N.pl = p.i; netMove(p, dt); updatePlayer(p, dt); N.pl = -1; }
// ---------- 自己的按鍵 ----------
function netLocal() { // 這一格我按了什麼
  const N = NET, p = ME(), I = { b: 0, x: 0, y: 0, u: 0, v: 0, n: N.cq.length }; if (G.ui || cmdOn || document.hidden || N.ask) { I.b = 1 << 25 | (G.ui ? 1 << 27 : 0); N.pp = {}; N.can = 0; return I; }
  NBIT.forEach((a, j) => { const L = netKeys(KMSOLO, a); if (anyKey(L)) I.b |= 1 << j; if (L.some(k => N.pp[k])) I.b |= 1 << j + 12; }); if (mouse.down && manAtk()) I.b |= 1; if (PICKK.some(k => N.pp[k]) || N.pick) I.b |= 1 << 26; N.pick = 0; if (N.can || mouse.right) I.b |= 1 << 25; N.can = 0; N.pp = {};
  let m = joyDir(); if (!m) { let x = (anyKey(KMSOLO.right) ? 1 : 0) - (anyKey(KMSOLO.left) ? 1 : 0), y = (anyKey(KMSOLO.down) ? 1 : 0) - (anyKey(KMSOLO.up) ? 1 : 0); if (x && y) { x *= 0.7071; y *= 0.7071; } m = [x, y]; } I.x = Math.round(m[0] * 127); I.y = Math.round(m[1] * 127);
  const H = p && p.hold; let v = null; if (TOUCH) { const k = [...TCH.values()].map(t => t.k).find(k => k && isAimKey(k)); if (k) N.ak = k; v = N.ak && TV[N.ak]; } else if (H) { if (H.k !== N.hk) { N.hk = H.k; N.hm = [mouse.fx, mouse.fy, G.t0 - (N.mu || -9) < 2]; } if (Math.hypot(mouse.fx - N.hm[0], mouse.fy - N.hm[1]) > 0.012) N.hm[2] = true; if (N.hm[2]) { const w = mouseW(), S = p.gi && GSK[H.k] ? gShape(H.k) : shapeOf(p, H.k) || {}, R = S.R || 200, dx = w.x - p.x, dy = w.y - p.y + 10, l = Math.hypot(dx, dy) || 1, q = Math.min(1, l / R) / l; v = { x: dx * q, y: dy * q }; } } else N.hk = null; if (mouse.down) N.mu = G.t0;
  if (v) { I.b |= 1 << 24; I.u = Math.round(clamp(v.x, -1, 1) * 127); I.v = Math.round(clamp(v.y, -1, 1) * 127); } return I;
}
function netMake() { const N = NET, me = N.me; while (N.ni <= N.T + N.D) { const I = netLocal(); I.t = N.ni; N.inp[me][N.ni % NBUF] = I; N.ni++; } }
const netReady = () => { const N = NET, o = 1 - N.me, I = N.inp[o][N.T % NBUF], M = N.inp[N.me][N.T % NBUF]; return I && I.t === N.T && M && M.t === N.T && N.cmd[o].length >= I.n; };
// 說一件事(選技能、買東西、出發……):排在下一個還沒送出的按鍵後面,兩邊會在同一格做
function netSay(f, a) { const N = NET; if (!N || N.cq.length > 65000) return; if (a !== undefined) a = JSON.parse(JSON.stringify(a)); /* 自己用的跟傳過去的要一模一樣 */ N.cq.push(1); N.cmd[N.me].push([f, a]); if (N.link) N.link.say({ k: 'c', i: N.cq.length - 1, f, a }); }
function netFrame(raw) { // 每一幀:看時間到了幾格,就算幾格
  const N = NET; if (N.bye) { const b = N.bye; netBye(); netEnd(b); if (b === 'title') toTitle(); return; } for (const k in pressed) N.pp[k] = 1; const now = performance.now() / 1000; let ahead = 0; if (N.rt) { ahead = N.T - (N.rT + (Math.min(now - N.rt, 0.3) + N.rtt / 2) * N.hz); } const dt = 1 / N.hz; N.acc = Math.min(N.acc + raw * (1 - clamp(ahead * 0.02, -0.03, 0.1)), dt * 5); let n = 0;
  while (N.acc >= dt * 0.999 && n < 5 && NET === N) { netMake(); if (!netReady()) { N.acc = Math.min(N.acc, dt * 1.5); break; } netStep(dt); N.acc -= dt; n++; }
  if (NET !== N) return; if (!N.lost) N.wait = n ? 0 : N.wait + (N.acc >= dt * 0.999 ? raw : 0); if (N.link) N.link.tick(now); if (N.wait > (N.away ? 1.5 : 5) && G.ui !== 'netwait') { ui.stack = []; openUI('netwait'); }
  const d = clamp(Math.ceil((N.rtt / 2 + (N.jit || 0) * 1.6) * N.hz + 0.6), 2, 12); if (d > N.D) { N.D++; N.dt = 0; } else if (d < N.D && (N.dt = (N.dt || 0) + raw) > 3) { N.D--; N.dt = 0; } netUITick(raw); // 按鍵晚幾格生效:網路快就少等,慢就多等
}
