// ---------- 連線:兩邊同一格一起做的事 ----------
const nProp = (x, y, k) => G.props.find(o => o.k === k && Math.abs(o.x - x) < 1 && Math.abs(o.y - y) < 1);
const ALTAR = (o, p) => [['atk', '力量', '最大生命 -20%', '攻擊 +30%', () => { p.run['hp%'] = (p.run['hp%'] || 0) - 20; p.run['atk%'] = (p.run['atk%'] || 0) + 30; recalc(p); p.hp = Math.min(p.hp, p.s.hp); }], ['star', '智慧', '花 ' + 60 * G.run.lv + ' 金幣', '再選一次升級技能', () => { SV.coins -= 60 * G.run.lv; addPend(1, p); G.run.ask = 1; }, () => SV.coins >= 60 * G.run.lv], ['luck', '貪心', '敵人生命 +15%', '掉寶機率變兩倍', () => { G.run.lootMul *= 2; G.run.luck += 20; const q = G.run.hpMul; G.run.hpMul = q * 1.15; }]];
function altarDo(o, p, i) { const w = ALTAR(o, p)[i]; w[4](); o.used = 1; o.lab = '祭壇(用過了)'; sfx('ult'); burst(o.x, o.y - 60, 30, ['#b04dff', '#fff', '#ffe14d'], 320, 8, 0.8); toast('願望實現了:' + w[3], '#d9a8ff'); }
const addPend = (n, p) => { if (!NET) { G.run.pend += n; return; } for (const q of p ? [p] : G.players) q.pd = (q.pd || 0) + n; }; // 存起來的升級:連線時每個人各有自己的
const pendAny = R => NET ? G.players.some(p => p.pd) : R.pend;
function netPick(R, dt) { // 連線時選技能不會讓遊戲停下來:各選各的,選的時候有保護
  for (const f of R.lvf) f.t += dt; if (R.lvf.length && R.lvf[0].t > 0.62) R.lvf.shift(); if (R.over || R.won || !alive().length) return false;
  const calm = !R.endless && G.room.state !== 'active'; if (!calm) R.pickT = 0; else if (!R.ask && pendAny(R)) { let n = 0; for (const q of G.picks) if (q.k[0] === 'x') { n++; if (q.t > 0.4 && !q.fly) q.fly = nearestPlayer(q.x, q.y); } R.pickT += dt; if (R.pickT > 1.3 && !n || R.pickT > 3) R.ask = 1; }
  for (const p of G.players) { if (p.pd && (p.wantPick || R.ask) && !p.sel && !p.tf) { p.sel = 1; p.selT = 0; if (p.i === NET.me) NET.wantLv = 1; } p.wantPick = 0; if (p.sel) { p.selT += dt; if (!p.pd) p.sel = 0; else if (p.selT < 12 && !p.down) p.inv = Math.max(p.inv, 0.2); } } if (R.ask) R.ask = R.pickT = 0; return false;
}
function netDo(i, f, a) { // i:誰做的。這裡面 SV 是那個人的存檔
  const p = G.players[i], R = G.run, N = NET, mine = i === N.me;
  if (f === 'home') { if (G.scene !== 'base' && (!R || R.over)) enterBase(); }
  else if (f === 'quit') { if (R && !R.over) { endRun(false); banner(mine ? '回基地' : '隊友決定回基地', '', '#ffe14d', 2); } }
  else if (f === 'ask') { if (!Array.isArray(a) || !Array.isArray(a[1])) return; N.ask = { i, k: a[0], a: a[1] }; if (!mine) sfx('level'); }
  else if (f === 'no') { if (N.ask && !mine && N.ask.i === N.me) toast('隊友說先等一下', '#ffb53d'); N.ask = null; }
  else if (f === 'go') { N.ask = null; netLaunch({ k: a.k, a: Array.isArray(a.a) ? a.a : [], s: a.s | 0, d: a.d | 0 }); }
  else if (f === 'fix') { // 萬一兩台的結果不一樣:存檔互傳一次,再從目前這一間繼續
    const go = a[1] && R && !R.over && !R.won; N.snap = go && !N.me ? netSnap() : null; N.seed = a[0] | 0; N.rn = 0; N.ask = null; N.bad = N.fixT = 0; N.nfix = (N.nfix || 0) + 1; N.fs = [0, 0]; for (const m of N.hs) m.clear(); netReset(); if (R && !R.over && !go) endRun(false); enterBase(); toast(go ? '兩台有一點對不起來,正在重新對齊……' : '兩邊對不起來,重新對齊好了', '#ffe14d', 3); N.resv = 1;
  }
  else if (f === 'back') netResume(a);
  else if (f === 'tp') { const r = G.map && G.map.rooms[a]; if (r && R) travelTo(r); }
  else if (f === 'hard') { if (hasK(HARD, a)) { const o = N.opt.map(q => q.hard); setHard(a); for (const q of N.opt) q.hard = a; if (o[0] !== a) toast('敵人強度變成「' + { easy: '弱', normal: '標準', hard: '強' }[a] + '」', '#ffe14d'); } }
  else if (f === 'opt') { const o = netOpt(a); N.opt[i].atk = o.atk; N.opt[i].skill = o.skill; if (p) p.hold = null; }
  else if (f === 'take') { if (!p || !R || !p.pd || !SKILLS[a] || !skillPool(p).includes(a)) return; for (let j = 0; j < UPN; j++) if (((SKILLS[a].act ? p.sk[a] : p.pas && p.pas[a]) || 0) < SKILLS[a].max) takeSkill(p, a); p.pd--; if (!p.pd) { p.sel = 0; p.inv = Math.max(p.inv, 0.6); } }
  else if (f === 'skip') { if (p) { p.pd = 0; p.sel = 0; } }
  else if (f === 'rr') { if (R && R.reroll > 0) R.reroll--; }
  else if (f === 'buy') { const o = R && nProp(a[0], a[1], 'stall'), g = o && o.goods && o.goods[a[2]]; if (!g || !p) return; g.sb = g.sb || [0, 0]; if (g.sb[i] || SV.coins < g.c || g.it && SV.items.length >= BAGMAX) return; SV.coins -= g.c; g.sb[i] = 1; N.own = 1; g.fn(p); if (mine) saveGame(); }
  else if (f === 'wish') { const o = R && nProp(a[0], a[1], 'altar'), w = o && !o.used && p && ALTAR(o, p)[a[2]]; if (w && (!w[5] || w[5]())) { N.own = 1; altarDo(o, p, a[2]); } }
  else if (f === 'sv') { let s; try { s = cleanSave(a); } catch (e) { return; } s.coop = false; s.shop = mine ? a.shop : null; if (mine) N.pq.shift(); const old = N.sv[i].p[0]; N.sv[i] = SV = s; if (mine) N.nsv = 1; if (N.fs) N.fs[i] = 1; if (G.scene === 'base' && p) { if (old !== s.p[0]) { const q = makePlayer(i, s.p[0]); q.x = p.x; q.y = p.y; q.face = p.face; G.players[i] = q; pfx('poof', q.x, q.y); sfx('blink', q.x); } else recalc(p); p.hp = p.s.hp; if (G.players[i] !== p) G.players[i].hp = G.players[i].s.hp; } }
  else if (f === 'eq') { eqDo(SV, a); N.own = 1; if (mine) { N.nsv = 1; N.pq.shift(); } if (p) recalc(p); }
  else if (hasK(NACT, f)) NACT[f](p, a, mine);
}
function netLaunch(g) { // 出發:兩邊用同一個種子蓋出一樣的地圖
  const N = NET, F = { startRun, startTower, startDay }, v = g.a.map(q => q === true ? q : Math.floor(+q) || 0); if (!hasK(F, g.k)) return false; N.run0 = g; N.day = g.d; N.seed = g.s; N.rn = 0; netReset(); if (g.k === 'startRun') startRun(clamp(v[0] || 0, 0, STAGES.length - 1), clamp(v[1] || 0, 0, DIFF.length - 1), !!v[2]); else if (g.k === 'startTower') startTower(clamp(v[0] || 1, 1, 9999)); else startDay(); return true;
}
const ONCE = { chest: 1, altar: 1, fountain: 1, cage: 1, crate: 1, barrel: 1, slots: 1 }; // 打開、打破之後就沒有的東西
function netSnap() { // 開房間的那台記下打到哪裡
  const R = G.run, N = NET; if (!N.run0 || !G.map) return null; const q = {}; for (const k in R) { const t = typeof R[k]; if (t === 'boolean' || t === 'string' || t === 'number' && isFinite(R[k])) q[k] = R[k]; } if (!R.endless && q.cl && G.room.state === 'active') q.cl--; // 這一間要重打,不能算兩次
  return netCopy2({ g: N.run0, q, f: R.tower ? R.tower.f : 0, it: R.items, C: G.map.rooms.map(r => r.state === 'clear' ? 2 : r.seen ? 1 : 0), cur: G.map.rooms.indexOf(G.room), P: G.players.map(p => ({ sk: p.sk, pas: p.pas, run: p.run, pd: p.pd || 0, ult: p.ult, dmg: p.dmg, kills: p.kills, grow: p.grow || 0, hp: p.down ? 0 : p.hp / p.s.hp })), O: G.props.filter(o => ONCE[o.k] && !o.gone && !o.used).map(o => [o.k, o.x | 0, o.y | 0]), A: G.allies.filter(o => o.k === 'comp').map(o => [o.h, o.p ? o.p.i : 0]) });
}
function netResume(a) { // 蓋出同一張地圖,打過的房間還是打過的,技能都還在
  const N = NET; if (!netLaunch(a.g)) return; for (const s of N.sv) s.stat.runs = Math.max(0, s.stat.runs - 1); const R = G.run, m = G.map; if (R.tower) towerGo(a.f); for (const k in a.q) R[k] = a.q[k]; R.items = a.it; R.lvf = []; R.ask = 0; timers.length = 0; G.picks = [];
  if (!R.tower && !R.endless) {
    m.rooms.forEach((r, i) => { if (a.C[i]) r.seen = true; if (a.C[i] === 2 && r.state !== 'clear') { r.state = 'clear'; sealDone(r); setDoors(r, false); } }); const same = (o, q) => q[0] === o.k && q[1] === (o.x | 0) && q[2] === (o.y | 0);
    for (const o of G.props.slice()) if (ONCE[o.k] && !a.O.some(q => same(o, q))) { const i = m.rooms.findIndex(r => inRoom(r, o)); if (a.C[i] === 2) rmProp(o); } for (const q of a.O) if (q[0] === 'chest' && !G.props.some(o => same(o, q))) addProp('chest', q[1], q[2], {});
    const r = m.rooms[a.cur] || m.rooms[0], [x, y, room] = tpSpot(r); G.room = room; G.players.forEach((p, i) => { const h = a_(room, r); p.x = x + (h ? i ? 34 : -34 : 0); p.y = y + (h ? 0 : i ? 34 : -34); });
  }
  G.players.forEach((p, i) => asP(p, () => { const s = a.P[i]; p.sk = s.sk; p.pas = s.pas || {}; p.run = s.run; p.grow = s.grow; ownW(p); recalc(p); ownW(p); p.pd = s.pd; p.ult = s.ult; p.dmg = s.dmg; p.kills = s.kills; p.hp = p.s.hp * clamp(s.hp || 0, 0.3, 1); p.inv = 2.5; warmShots(p); }));
  G.allies = a.A.filter(q => HEROES[q[0]]).map(([h, i]) => ({ k: 'comp', h, x: G.players[i].x - 50, y: G.players[i].y + 20, p: G.players[i], cd: 0, walk: 0, face: 1, wid: ownId(h), mul: 0.45 })); needFx(); G.banner = null; G.toasts.length = 0; toast('重新對齊好了,從這裡繼續!', '#6fe87a', 4);
}
const hasK = (o, k) => Object.prototype.hasOwnProperty.call(o, k), NACT = {}; // 兩個人之間的互動,在 78_nettogether.js
function netAsk(k, a) { // 想出發:先問隊友
  const N = NET; if (N.ask) return; G.ui = null; ui.stack = []; resetUI(); netSync(); netSay('ask', [k, a]);
}
const netWhat = q => q.k === 'startTower' ? '怪物塔 第 ' + q.a[0] + ' 層' : q.k === 'startDay' ? '今日挑戰' : q.a[2] ? '無盡模式' : '第 ' + (q.a[0] + 1) + ' 關 ' + (STAGES[q.a[0]] || STAGES[0]).n + '・' + (DIFF[q.a[1]] || DIFF[0]).n;
P.netask = () => {
  const q = NET && NET.ask; if (!q) { G.ui = null; return; } dim(0.4); const me = q.i === NET.me; panel(340, 190, 600, 320, me ? '等隊友答應' : '隊友想出發'); txt(netWhat(q), 640, 280, fitS(netWhat(q), 34, 560), '#ffe14d');
  if (me) { txt('隊友按「出發」就會一起開始', 640, 340, 23); btn('back', 490, 400, 300, 76, '取消', () => { netSay('no'); G.ui = null; resetUI(); }, { c: '#c0455a', size: 26 }); }
  else { btn('yes', 380, 370, 290, 100, '出發!', () => { netSay('go', { k: q.k, a: q.a, s: Math.random() * 4294967296 | 0, d: dayKey() }); G.ui = null; resetUI(); }, { c: '#4caf50', size: 34 }); btn('back', 690, 370, 210, 100, '等一下', () => { netSay('no'); G.ui = null; resetUI(); }, { c: '#51466e', size: 26 }); }
};
// 選單裡改的是一份複本,關掉選單才一起換上,兩邊才會在同一格改變
function eqDo(s, a) { // 出發之後在背包改的東西:只套用改了什麼,打到一半撿到的才不會不見
  const gone = new Set(a.gone); s.items = s.items.filter(t => !gone.has(t.id)); for (const t of s.items) t.k = a.lock.includes(t.id) ? 1 : 0; for (const h of HEROK) if (a.eq[h]) { s.eq[h] = {}; for (const [sl] of SLOTS) { const v = a.eq[h][sl]; if (v === -1 && sl === 'weapon' || Number.isInteger(v) && s.items.some(t => t.id === v && BASE[t.b].slot === sl)) s.eq[h][sl] = v; } }
  s.stones = Math.max(0, s.stones + (a.st | 0)); s.coins = Math.max(0, s.coins + (a.co | 0)); if (a.kit) s.kit = cleanSave({ ...s, kit: a.kit }).kit;
}
const netCopy2 = s => JSON.parse(JSON.stringify(s)), netNow = () => { const N = NET; let s = netCopy2(N.sv[N.me]); for (const [f, a] of N.pq) if (f === 'sv') s = netCopy2(a); else eqDo(s, a); return s; }; // 我的存檔,加上已經送出、還沒生效的改動
function netWork() { const N = NET; if (!N.w0) { SV = netNow(); N.w0 = JSON.stringify(SV); N.wr = G.scene === 'run'; } }
function netPut2(f, a) { NET.pq.push([f, a]); netSay(f, a); }
function netSync(off) { // off:連線要結束了,直接套用
  const N = NET, run = N.wr, w = N.w0, S = SV; N.w0 = ''; let c = null; if (w && JSON.stringify(S) !== w) { if (!run) c = ['sv', netCopy2(S)]; else { const o = JSON.parse(w), ids = new Set(S.items.map(t => t.id)), eq = {}; for (const h of HEROK) if (JSON.stringify(S.eq[h]) !== JSON.stringify(o.eq[h])) eq[h] = S.eq[h]; c = ['eq', { gone: o.items.filter(t => !ids.has(t.id)).map(t => t.id), lock: S.items.filter(t => t.k).map(t => t.id), eq, st: S.stones - o.stones, co: S.coins - o.coins, ...JSON.stringify(S.kit) === JSON.stringify(o.kit) ? {} : { kit: S.kit } }]; } }
  if (off) { if (c) N.pq.push(c); SV = N.sv[N.me] = netNow(); N.pq = []; return; } if (w) SV = N.sv[N.me]; if (c) { N.nsv = 0; netPut2(...c); }
}
function netUITick(raw) { // 每一幀:選單和場上的事情對上
  const N = NET, p = ME(); if (!p) return; if (N.resv && !G.ui) { N.resv = 0; netPut2('sv', netCopy2(N.sv[N.me])); } if (N.snap && N.fs[0] && N.fs[1]) { netSay('back', N.snap); N.snap = null; N.bkT = N.T; } if (N.nsv && !N.w0) { N.nsv = 0; SV = N.sv[N.me]; saveGame(); }
  if (G.ui && G.ui !== 'netask' && G.ui !== 'netwait') { if (G.ui === 'save' || G.ui === 'importok' || G.ui === 'title') { G.ui = null; ui.stack = []; toast('連線的時候不能換存檔', '#ffb53d'); } else if (G.ui === 'heroes' || G.ui === 'pause' || G.ui === 'bag' || G.ui === 'shop' || G.ui === 'smith' || G.ui === 'tree' || G.ui === 'book' || G.ui === 'stage' || G.ui === 'kit' || G.ui === 'giant' || G.ui === 'tower') netWork(); } else if (!G.ui) netSync();
  if (N.ask) { if (!G.ui && !(N.ask.i !== N.me && p.sel) || G.ui === 'result') openUI('netask'); else if (G.ui !== 'netask' && N.ask.i !== N.me && !N.asked) toast('隊友想出發!關掉這一頁來回答', '#ffe14d', 5); N.asked = 1; } else N.asked = 0;
  if (!G.ui && !N.ask && G.scene === 'run' && G.run && G.run.over && G.run.ups) { if ((N.rsT = (N.rsT || 0) + raw) > 0.6) netSolo(() => openUI('result')); } else N.rsT = 0; // 隊友說先等一下:回到結算畫面
  if (N.wantLv && !G.ui) { N.wantLv = 0; if (p.sel && p.pd) netSolo(() => openUI('levelup')); }
  const o = OPT.atk + OPT.skill; if (o !== N.lop) { if (N.lop) netSay('opt', { atk: OPT.atk, skill: OPT.skill, hard: OPT.hard }); N.lop = o; }
}
// 兩邊每半秒對一次結果
function netCheck(T) { const N = NET, a = N.hs[0], b = N.hs[1]; for (const [t, h] of a) { if (b.has(t)) { if (b.get(t) !== h) { N.bad++; N.bad1 = N.bad1 || t; if (N.bad > 3 && !N.me && !N.fixT) { N.fixT = T; N.bkN = N.bkT && T - N.bkT < 1500 ? (N.bkN || 0) + 1 : 0; netSay('fix', [NRND() * 4294967296 | 0, N.bkN < 3 ? 1 : 0]); } } b.delete(t); a.delete(t); } else if (T - t > 1200) a.delete(t); } for (const t of b.keys()) if (T - t > 1200) b.delete(t); }
function netUI() { toast('連線成功!和 ' + HEROES[NET.sv[1 - NET.me].p[0]].n + ' 在同一張地圖', '#6fe87a', 5); sfx('win'); }
