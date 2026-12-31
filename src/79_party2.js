// ---------- 小遊戲第二批:搶地盤、炸彈傳傳樂、躲貓貓、鬼抓人、障礙賽跑。跟第一批用同一套走路、衝刺、電腦補人 ----------
// 每種遊戲有:PLAYI 開始前擺東西、PLAYT 每格規則、PLAYB 電腦怎麼玩、PLAYD 場地、PLAYE 場上的東西、PLAYH 上面的分數
Object.assign(PUFP, { leaf6: ['#fff', '#f4fff0', '#e4f8dc', '#d0f0c4', '#a4d494'], soul6: ['#fff', '#f0eaff', '#dcd0ff', '#c0aefc', '#9a84e8'] });
const PC6 = NPC.concat(['#ffd12e', '#4ae0c8']), PDK = ['#d8643a', '#3a8ad8', '#54b030', '#b85ad8'], PK6 = 56, PN6 = [16, 8], RLH = 88, RLEN = 5200, HKIND = ['cbox', 'pumpkin', 'barrel', 'crate'];
Object.assign(PLAYG, {
  paint: { n: '搶地盤', T: 45, st: 16, c: '#6a4a9a', solo: 1, hw: 448, hh: 224, s: ['走過的地板變成你的顏色,最多格的人贏', '吃到顏料球會炸出一大片', '衝刺可以把別人撞倒'], b: '衝刺' },
  bomb: { n: '炸彈傳傳樂', T: 999, st: 15, c: '#a83a3a', solo: 1, hw: 410, hh: 214, nb: 1, s: ['身上有炸彈就趕快碰別人,傳出去', '炸彈越閃越快,就是快要爆了', '最後一個還在場上的人贏'], b: '衝刺' },
  hide: { n: '躲貓貓', T: 26, st: 1, c: '#4a4a8a', solo: 1, hw: 430, hh: 210, nb: 1, s: ['躲的人變成箱子或南瓜,一走動就會露出馬腳', '被手電筒照久了會發抖,快跑開', '鬼打錯東西會頭暈。每個人都當過鬼就算分'], b: '衝刺' },
  tag: { n: '鬼抓人', T: 45, st: 12, c: '#2f7a5a', solo: 1, n6: 6, hw: 500, hh: 226, nb: 1, s: ['被鬼碰到就變成鬼,一起去抓別人', '最後一個沒被抓的人贏', '時間到還沒被抓的人也算贏'], b: '衝刺' },
  race: { n: '障礙賽跑', T: 80, st: 0, c: '#9a6424', solo: 1, hw: RLEN / 2 + 120, hh: 176, s: ['往右邊跑,第一個到終點的人贏', '踩彈簧會飛過去,冰面會滑', '閃開滾石和木箱,撞到會跌倒'], b: '衝刺' }
}); PLAYK.push('paint', 'bomb', 'hide', 'tag', 'race');
const dust6 = (x, y, n = 5) => { for (let i = 0; i < n; i++) part(x + rand(-14, 14), y - rand(0, 6), rand(-90, 90), -rand(20, 90), rand(0.3, 0.55), rand(9, 15), pick(['#fff', '#efe4cc', '#d8c8a4'])); }, conf6 = (x, y, n = 40) => { for (let i = 0; i < n; i++) part(x + rand(-20, 20), y, rand(-420, 420), -rand(180, 560), rand(0.7, 1.3), rand(8, 12), pick(['#ff5a7a', '#ffd12e', '#5cb4ff', '#7fdc4a', '#fff']), 0, 700); };
const puffC = (x, y, r, c, T = 0.8) => fxAdd({ k: 'puff6', x, y, r, c, T, s: randi(0, 99) });
const playHid = p => { const S = G.play, a = S && S.k === 'hide' && S.A.find(a => a.p === p); return !!a && a !== S.K && !a.out; }; // 躲貓貓躲起來的人:名字不能露出來
const bitN = v => { let n = 0; for (v |= 0; v; v &= v - 1) n++; return n; };
const liveA = S => S.A.filter(a => !a.out), nearA = (a, L) => { let b = null, m = 1e9; for (const o of L) { if (o === a) continue; const d = Math.hypot(o.x - a.x, o.y - a.y); if (d < m) { m = d; b = o; } } return b; };

const PLAYI = {
  paint(S) { S.g = new Int8Array(PN6[0] * PN6[1]).fill(-1); S.gt = new Float32Array(S.g.length); S.sp = 2.2; S.A.forEach((a, i) => { a.x = S.x + (i % 2 ? 1 : -1) * 390; a.y = S.y + (i > 1 ? 150 : -140); }); },
  bomb(S) { S.H = null; S.fu = 0; S.nx = 1.1; S.A.forEach((a, i) => { const q = i * TAU / S.A.length + 0.7; a.x = S.x + Math.cos(q) * 210; a.y = S.y + Math.sin(q) * 105; }); },
  hide(S) { const P = shuffle(S.A.filter(a => a.p)), M = S.A.filter(a => !a.p); S.O = P.length > 1 ? P : [M[0], P[0]]; S.rd = 0; hideSet(S); },
  tag(S) { S.TR = [[-290, -60], [250, -95], [-50, 95], [330, 110]].map(([x, y]) => [S.x + x, S.y + y]); S.A.forEach((a, i) => { const q = i * TAU / S.A.length; a.x = S.x + Math.cos(q) * 370; a.y = S.y + 10 + Math.sin(q) * 150; }); },
  race(S) { // 跑道:每一段放一種東西,每一條跑道都留得出路
    S.xa = S.x - RLEN / 2; S.xb = S.x + RLEN / 2; S.fn = 0; S.ice = []; S.pad = []; S.box = []; S.sp = 1; const ln = i => S.y - RLH * 1.5 + i * RLH + 8; S.ln = ln; let l0 = -1;
    for (let x = S.xa + 520; x < S.xb - 420; x += 400) { const k = l0 = pick([0, 1, 2, 3].filter(q => q !== l0)), L = shuffle([0, 1, 2, 3]); if (k === 0) S.ice.push([x - 60, x + 260]); else if (k === 1) for (const i of L.slice(0, 2)) S.pad.push({ x: x + rand(0, 120), y: ln(i), sq: 0 }); else if (k === 2) for (const i of L.slice(0, 2)) S.box.push({ x: x + rand(0, 40), y: ln(i) }); else { S.pad.push({ x, y: ln(L[0]), sq: 0 }); for (const i of L.slice(0, 3)) S.box.push({ x: x + 200, y: ln(i) }); } }
    S.A.forEach((a, i) => { a.x = S.xa - 30; a.y = ln(i); a.face = 1; a.z = a.vz = 0; });
  }
};
// ---- 規則 ----
const pCell = (S, x, y) => { const i = Math.floor((x - S.x) / PK6) + 8, j = Math.floor((y - S.y) / PK6) + 4; return i < 0 || j < 0 || i >= PN6[0] || j >= PN6[1] ? -1 : j * PN6[0] + i; };
function pSet(S, c, a) { const o = S.g[c]; if (c < 0 || o === a.tm) return; if (o >= 0) S.A[o].n--; S.g[c] = a.tm; S.gt[c] = G.t; a.n++; }
function giveBomb(S, a, q) { S.H = a; S.hot = G.t + 0.45; if (q) { q.imm = G.t + 0.8; a.z = 1; a.vz = 260; sfx('b_smack', a.x); hitstop(0.05); vfx(() => spk5((a.x + q.x) / 2, (a.y + q.y) / 2 - 30, 84, 'gold')); } }
function hideSet(S) { // 換下一個人當鬼;東西重新擺一次,躲的人混在裡面
  const k = S.O[S.rd++], X0 = [], n = 18; S.K = k; for (let i = 0; i < n; i++) X0.push([S.x - 370 + (i % 6) * 148 + rand(-34, 34), S.y - 118 + Math.floor(i / 6) * 134 + rand(-28, 28)]); shuffle(X0); const H = S.A.filter(a => a !== k);
  S.P = X0.map(([x, y], i) => ({ x, y, k: HKIND[i % 4], sq: 0, jt: 0, who: H[i] || null })); for (const a of S.A) { a.out = 0; a.seen = 0; a.lit = 0; a.run = 0; a.pk = rand(0.5, 3.5); a.down = a.dash = a.kx = a.ky = 0; a.cd = 0; a.it = null; } for (const q of S.P) if (q.who) { q.who.it = q; q.who.x = q.x; q.who.y = q.y; } k.x = S.x + S.hw - 40; k.y = S.y + 20; k.face = -1; k.la = Math.PI; k.vis = []; k.tg = null; S.T = PLAYG.hide.T; S.fd = 0;
}
function hideHit(S, k) { // 鬼打下去
  k.cd = G.t + 0.55; k.thr = G.t + 0.2; sfx('w_club', k.x); let b = null, m = 88; for (const q of S.P) { if (q.gone) continue; const d = Math.hypot(q.x - k.x, q.y - k.y), w = Math.atan2(q.y - k.y, q.x - k.x) - k.la, v = d + Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 22; if (d < 92 && v < m + 40) { m = v - 40; b = q; } } vfx(() => fxAdd({ k: 'bigcut', x: k.x + Math.cos(k.la) * 30, y: k.y - 30, a: k.la, r: 84, w: 7, C: ['#ffd12e', '#fff'], T: 0.24 })); if (!b) return; b.gone = 1; const a = b.who; vfx(() => pfx('poof', b.x, b.y - 26));
  if (a) { a.out = 1; a.it = null; a.x = b.x; a.y = b.y; a.down = G.t + 1.4; k.n++; S.fd++; sfx('crit', b.x); hitstop(0.06); shake(4); vfx(() => spk5(b.x, b.y - 30, 110, 'gold')); num(b.x, b.y - 90, '找到了!', '#ffe14d', 1); }
  else { sfx('h_wood', b.x); sfx('hurt', k.x); k.down = G.t + 1.25; vfx(() => burst(b.x, b.y - 26, 12, ['#c99458', '#e4b87c', '#8a5a34'], 300, 10, 0.5, 0, 700)); }
}
function turnGhost(S, a, q) { a.gh = q ? 2 : 1; a.gt = G.t; a.down = G.t + (q ? 1.3 : 0.6); a.dash = 0; if (q) { q.n++; hitstop(0.05); shake(3); sfx('b_smack', a.x); } sfx('d_ghost', a.x); vfx(() => { pfx('ghosty', a.x, a.y - 30, 0.7, 0.7); puffC(a.x, a.y - 30, 50, 'soul6', 0.6); if (q) spk5((a.x + q.x) / 2, a.y - 30, 88, 'gold'); }); }
function raceFall(S, a) { a.down = G.t + 0.75; a.imm = G.t + 1.5; a.dash = 0; a.kx = -330; a.ky = 0; a.vx7 = 0; sfx('hurt', a.x); sfx('b_smack', a.x); hitstop(0.05); vfx(() => spk5(a.x + 14, a.y - 26, 92, 'gold')); }
Object.assign(PLAYT, {
  paint(S, dt) {
    if (S.st !== 1) return; for (const a of S.A) if (!(a.down > G.t)) pSet(S, pCell(S, a.x, a.y - 2), a);
    if ((S.sp -= dt) <= 0 && S.C.length < 2) { S.sp = rand(3.6, 5); S.C.push({ x: S.x + rand(-330, 330), y: S.y + rand(-140, 150), t: G.t }); sfx('item'); }
    for (const c of S.C) for (const a of S.A) if (!c.got && !(a.down > G.t) && Math.hypot(c.x - a.x, c.y - a.y) < 36) { c.got = 1; const q = pCell(S, c.x, c.y), X0 = q % PN6[0], Y0 = Math.floor(q / PN6[0]); for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (u * u + v * v < 7 && X0 + u >= 0 && X0 + u < PN6[0] && Y0 + v >= 0 && Y0 + v < PN6[1]) later(Math.hypot(u, v) * 0.06, () => { if (G.play === S && S.st === 1) pSet(S, (Y0 + v) * PN6[0] + X0 + u, a); }); sfx('b_paint', a.x); sfx('b_boba', a.x); shake(4); hitstop(0.04); vfx(() => { shok(c.x, c.y, 170, ['#fff', a.c, PDK[a.tm]], 0.42, 22); burst(c.x, c.y - 20, 26, [a.c, a.c, '#fff', PDK[a.tm]], 540, 14, 0.7, 0, 900); }); }
    S.C = S.C.filter(c => !c.got); if (S.T <= 0) { const m = Math.max(...S.A.map(a => a.n)); playEnd(S, a => a.n === m); }
  },
  bomb(S, dt) {
    for (const a of S.A) if (a.bz) { a.bz += dt; a.z += 620 * dt; a.x += a.bx * dt; if (a.bz > 1.1) { a.bz = 0; a.z = 0; a.gone = 1; } } if (S.st !== 1) return; const L = liveA(S);
    if (S.wn) { if ((S.nx -= dt) <= 0) playEnd(S, a => a === S.wn); return; } if (!S.H) { S.fu = 0; if ((S.nx -= dt) <= 0) { S.t0 = G.t; S.D = rand(6.5, 10); giveBomb(S, pick(L)); sfx('k_jack', S.H.x); S.hot = G.t + 0.8; S.nt = 0; } return; }
    const h = S.H; S.fu = clamp((G.t - S.t0) / S.D, 0, 1); if (G.t > S.nt) { S.nt = G.t + lerp(0.5, 0.12, S.fu); sfx('x_tick', h.x); }
    if (S.fu >= 1) { S.H = null; S.nx = 1.5; h.out = 1; h.bz = 0.001; h.bx = h.x > S.x ? 280 : -280; h.dash = 0; sfx('boom', h.x); sfx('b_bomb', h.x); shake(10); hitstop(0.09, 0.05); vfx(() => { pfx('boomL', h.x, h.y - 50, 1.3); shok(h.x, h.y, 240, ['#fff', '#ffe14d', '#ff7a2a'], 0.45, 24); }); for (const a of L) if (a !== h) { const d = Math.hypot(a.x - h.x, a.y - h.y) || 1; if (d < 150) { a.kx = (a.x - h.x) / d * 420; a.ky = (a.y - h.y) / d * 420; a.down = G.t + 0.5; } } if (L.length <= 2) { S.wn = L.find(a => a !== h); S.nx = 1.1; } return; }
    if (G.t > S.hot) for (const a of L) if (a !== h && !(a.imm > G.t) && Math.hypot(a.x - h.x, a.y - h.y) < 44) { giveBomb(S, a, h); break; }
  },
  hide(S, dt) {
    for (const q of S.P) { q.sq = Math.max(0, q.sq - dt); if (q.who && q.who.it === q) { q.x = q.who.x; q.y = q.who.y; } } if (S.st !== 1) return; const k = S.K; if (!S.sm) { S.sm = 1; sfx('k_jack'); vfx(() => { for (const q of S.P) pfx('poof', q.x, q.y - 26); }); for (const q of S.P) q.sq = 0.28; k.down = G.t + 1.3; }
    const e = 1 - Math.exp(-9 * dt), l = Math.hypot(k.mx, k.my); if (l > 0.1 && !(k.down > G.t)) { const w = Math.atan2(k.my, k.mx) - k.la; k.la += Math.atan2(Math.sin(w), Math.cos(w)) * e; }
    for (const a of S.A) { if (a === k || a.out) continue; const d = Math.hypot(a.x - k.x, a.y - k.y), w = Math.atan2(a.y - k.y, a.x - k.x) - k.la, on = d < 245 && Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < 0.44 && !(k.down > G.t); a.lit = on ? a.lit + dt : Math.max(0, a.lit - dt * 1.5); a.see = a.lit > 0.65 ? 1 : 0; if ((a.pk -= dt) < -0.45) a.pk = rand(2.6, 4.6); }
    const L = S.A.filter(a => a !== k && !a.out); if (!L.length || S.T <= 0) { if (!L.length) k.n++; for (const a of L) { a.n += 2; a.show = G.t + 9; } S.sm = 0; if (S.rd >= S.O.length) { const m = Math.max(...S.A.map(a => a.n)); S.st = 2; S.t = 1.6; S.fin = m; } else { S.st = 2; S.t = 2.4; } S.msg = [L.length ? '時間到,有 ' + L.length + ' 個沒被找到' : '全部找到了!', '#ffe14d']; sfx('x_tada'); }
  },
  tag(S, dt) {
    if (S.st !== 1) return; const g0 = PLAYG.tag.T - S.T; if (!S.gg && g0 > 0.9) { S.gg = 1; turnGhost(S, pick(S.A.filter(a => !a.p))); return; }
    for (const g of S.A) if (g.gh && !(g.down > G.t)) for (const a of S.A) if (!a.gh && Math.hypot(a.x - g.x, a.y - g.y) < 40) turnGhost(S, a, g); const F = S.A.filter(a => !a.gh); if (F.length === 1 || S.T <= 0) playEnd(S, a => !a.gh);
  },
  race(S, dt) {
    for (const p of S.pad) p.sq = Math.max(0, p.sq - dt); for (const r of S.C) { r.x -= r.v * dt; r.a -= dt * r.v / 28; } if (S.st !== 1) return; const X1 = S.A.map(a => a.x), hi = Math.max(...S.A.filter(a => !a.fin).map(a => a.x), S.xa), lo = Math.min(...X1);
    if ((S.sp -= dt) <= 0) { S.sp = rand(0.5, 0.85); if (hi < S.xb - 260) { const i = randi(0, 3); S.C.push({ x: Math.min(hi + 900, S.xb + 60), y: S.ln(i), v: rand(230, 300), a: 0 }); } } S.C = S.C.filter(r => !r.hit && r.x > lo - 420 && r.x > S.xa - 60);
    for (const a of S.A) { if (a.fin) continue; const fly = a.z > 6, ok = !fly && !(a.imm > G.t) && !(a.down > G.t);
      if (ok) { for (const r of S.C) if (Math.abs(r.x - a.x) < 36 && Math.abs(r.y - a.y) < 30) { r.hit = 1; vfx(() => { burst(r.x, r.y - 24, 12, ['#8d8798', '#b8b2c4', '#6a647a'], 320, 12, 0.5, 0, 800); }); raceFall(S, a); break; } for (const b of S.box) if (!b.hit && Math.abs(b.x - a.x) < 38 && Math.abs(b.y - a.y) < 34) { b.hit = 1; sfx('crate', b.x); vfx(() => burst(b.x, b.y - 24, 12, ['#c99458', '#e4b87c', '#8a5a34'], 300, 11, 0.5, 0, 800)); raceFall(S, a); break; } }
      if (!fly && !(a.down > G.t)) for (const p of S.pad) if (Math.abs(p.x - a.x) < 32 && Math.abs(p.y - a.y) < 30) { p.sq = 0.3; a.vz = 640; a.z = 7; a.kx = a.ky = 0; sfx('bounce', a.x); vfx(() => shok(p.x, p.y, 80, ['#fff', '#b0f58a', '#5cc044'], 0.35, 12)); break; }
      if (a.x > S.xb) { a.fin = ++S.fn; a.n = a.fin; a.ft = G.t; if (S.fn === 1) { S.end = 10; sfx('win'); vfx(() => conf6(a.x, a.y - 60, 60)); banner(playName(a) === '你' ? '你是第一名!' : playName(a) + '第一名!', '', '#ffe14d', 2); } else sfx('x_tada', a.x); } }
    if (S.fn) { S.end -= dt; if (S.end <= 0 || S.A.every(a => a.fin || !a.p) && G.t - Math.max(...S.A.filter(a => a.fin).map(a => a.ft)) > 1.2) playEnd(S, a => a.fin === 1); } else if (S.T <= 0) { const m = Math.max(...S.A.map(a => a.x)); playEnd(S, a => a.x === m); }
  }
});
// ---- 走路:跟第一批不一樣的地方 ----
const PLAYS = {
  paint(S, a) { a.x = clamp(a.x, S.x - S.hw + 14, S.x + S.hw - 14); a.y = clamp(a.y, S.y - S.hh + 16, S.y + S.hh - 4); },
  bomb(S, a) { const e = Math.hypot((a.x - S.x) / (S.hw - 22), (a.y - S.y) / (S.hh - 16)); if (e > 1 && !a.out) { a.x = S.x + (a.x - S.x) / e; a.y = S.y + (a.y - S.y) / e; } if (a.vz || a.z > 0 && !a.bz) { a.vz -= 1300 * (S.dt || 0.016); a.z += a.vz * (S.dt || 0.016); if (a.z <= 0) a.z = a.vz = 0; } },
  hide(S, a) { a.x = clamp(a.x, S.x - S.hw + 30, S.x + S.hw - 30); a.y = clamp(a.y, S.y - S.hh + 48, S.y + S.hh - 12); },
  tag(S, a) { for (const [x, y] of S.TR) { const dx = a.x - x, dy = a.y - y, d = Math.hypot(dx, dy) || 1; if (d < 38) { a.x = x + dx / d * 38; a.y = y + dy / d * 38; } } a.x = clamp(a.x, S.x - S.hw + 22, S.x + S.hw - 22); a.y = clamp(a.y, S.y - S.hh + 30, S.y + S.hh - 10); },
  race(S, a) { a.y = clamp(a.y, S.y - S.hh + 26, S.y + S.hh - 8); a.x = clamp(a.x, S.xa - 60, S.xb + 110); }
};
function playWalk(S, a, dt) { // 自己的走路方式。回傳 1:已經走好了
  S.dt = dt; if (S.k === 'hide') { if (S.st !== 1) { a.w = 0; return 1; } if (a === S.K || a.out) { if (a.out) { a.w = 0; return 1; } if (a.go && !(a.down > G.t) && G.t > a.cd) hideHit(S, a); a.go = 0; return 0; } const l = Math.hypot(a.mx, a.my), v = a.run > G.t ? 300 : 118; if (a.go && G.t > a.cd) { a.cd = G.t + 5; a.run = G.t + 0.8; sfx('dash', a.x); } a.go = 0; a.x += a.mx * v * dt; a.y += a.my * v * dt; a.w = l > 0.1 ? a.w + dt * 11 : 0; PLAYS.hide(S, a); return 1; }
  if (S.k === 'race') { const go = a.go; a.go = 0; if (S.st !== 1) { a.w = 0; return 1; } if (a.fin) { a.vx7 = (a.vx7 || 0) * Math.exp(-3 * dt); a.x += a.vx7 * dt; a.w = Math.abs(a.vx7) > 20 ? a.w + dt * 9 : 0; a.z = Math.max(0, a.z + (a.vz -= 1500 * dt) * dt); if (!a.z) a.vz = a.fin === 1 && G.t - a.ft > 0.6 ? 430 : 0; PLAYS.race(S, a); return 1; }
    if (a.kx) { a.x += a.kx * dt; a.kx *= Math.exp(-5 * dt); if (Math.abs(a.kx) < 20) a.kx = 0; } if (a.z > 0 || a.vz) { a.vz -= 1500 * dt; a.z += a.vz * dt; a.x += 430 * dt; a.y += a.my * 160 * dt; a.vx7 = 330; if (a.z <= 0) { a.z = a.vz = 0; vfx(() => dust6(a.x, a.y)); } a.w = 0; PLAYS.race(S, a); return 1; } if (a.down > G.t) { a.w = 0; PLAYS.race(S, a); return 1; }
    const ice = S.ice.some(q => a.x > q[0] && a.x < q[1]), lead = Math.max(...S.A.filter(o => o.p).map(o => o.x)), sp = PSPD * 1.1 * (a.ai ? clamp(0.94 + (lead - a.x) / 4200, 0.84, 1.02) : 1), k = ice ? 1.7 : 11; if (go && G.t > a.cd) { const l = Math.hypot(a.mx, a.my); a.dx = l > 0.1 ? a.mx / l : 1; a.dy = l > 0.1 ? a.my / l : 0; a.dash = G.t + 0.19; a.cd = G.t + 1.1; sfx('dash', a.x); } if (a.dash > G.t) { a.vx7 = a.dx * 600; a.vy7 = a.dy * 600; } else { const e = 1 - Math.exp(-k * dt); a.vx7 = (a.vx7 || 0) + (a.mx * sp * (ice ? 1.25 : 1) - (a.vx7 || 0)) * e; a.vy7 = (a.vy7 || 0) + (a.my * sp - (a.vy7 || 0)) * e; }
    a.x += a.vx7 * dt; a.y += a.vy7 * dt; a.w = Math.hypot(a.mx, a.my) > 0.1 ? a.w + dt * 11 : 0; if (Math.abs(a.mx) > 0.1) a.face = a.mx > 0 ? 1 : -1; if (ice && T60) vfx(() => { if (Math.random() < 0.3) part(a.x - 14, a.y, -rand(40, 120), -rand(10, 60), 0.3, rand(5, 9), pick(['#fff', '#c8f0ff'])); }); PLAYS.race(S, a); return 1; }
  if (S.k === 'bomb' && a.out) { if (!a.bz) a.w = 0; return 1; } return 0;
}
const playSpd = (S, a) => S.k === 'bomb' && S.H === a ? 1.14 : S.k === 'tag' && a.gh ? a.gh > 1 ? 0.84 : 0.97 : S.k === 'hide' ? 0.98 : 1;
// ---- 電腦 ----
Object.assign(PLAYB, {
  paint(S, a) {
    if (a.bt <= 0 || !a.q) { a.bt = rand(0.25, 0.55); a.q = null; let m = 1e9; for (const c of S.C) { const d = Math.hypot(c.x - a.x, c.y - a.y); if (d < 420 && d * 0.45 < m) { m = d * 0.45; a.q = [c.x, c.y]; } } for (let c = 0; c < S.g.length; c++) { if (S.g[c] === a.tm) continue; const x = S.x + (c % 16 - 7.5) * PK6, y = S.y + (Math.floor(c / 16) - 3.4) * PK6, d = Math.hypot(x - a.x, y - a.y) + rand(0, 90) + (S.g[c] < 0 ? 0 : 40); if (d < m) { m = d; a.q = [x, y]; } } const v = nearA(a, S.A); if (v && !(v.imm > G.t) && Math.hypot(v.x - a.x, v.y - a.y) < 110 && G.t > a.cd && chance(0.12)) { playGo(a, v.x, v.y); a.go = 1; return; } }
    if (a.q) { if (playGo(a, a.q[0], a.q[1], 9)) a.q = null; } else a.mx = a.my = 0;
  },
  bomb(S, a, dt) {
    if (a === S.H) { const m = nearA(a, liveA(S).filter(b => !(b.imm > G.t))); if (m) { playGo(a, m.x + m.mx * 30, m.y + m.my * 30, 2); if (a.bt <= 0) { a.bt = rand(0.3, 0.7); if (G.t > a.cd && Math.hypot(m.x - a.x, m.y - a.y) < 170 && chance(0.4 + S.fu * 0.4)) a.go = 1; } } return; }
    const f = S.H || { x: S.x, y: S.y }, dx = a.x - f.x, dy = (a.y - f.y) * 1.4, l = Math.hypot(dx, dy) || 1; a.ph = (a.ph || a.tm * 1.7) + dt * 1.3; const k = S.H ? clamp(300 / l, 0.15, 1.3) : 0.2; let vx = dx / l * k + Math.cos(a.ph) * 0.45 + (S.x - a.x) / 420, vy = dy / l * k * 0.8 + Math.sin(a.ph * 1.2) * 0.45 + (S.y - a.y) / 190; const m = Math.hypot(vx, vy) || 1; a.mx = vx / Math.max(1, m); a.my = vy / Math.max(1, m); if (S.H && l < 105 && G.t > a.cd && a.bt <= 0) { a.bt = rand(0.3, 0.9); if (chance(0.35)) a.go = 1; }
  },
  hide(S, a) {
    const k = S.K; if (a !== k) { const d = Math.hypot(k.x - a.x, k.y - a.y); if (a.see && a.bt <= 0) { a.bt = rand(0.5, 1); if (chance(0.45)) { a.go = 1; const q = Math.atan2(a.y - k.y, a.x - k.x) + rand(-0.9, 0.9); a.ax = Math.cos(q); a.ay = Math.sin(q); a.mvT = G.t + 0.8; } } else if (d > 300 && a.bt <= 0) { a.bt = rand(1.2, 3); if (chance(0.3)) { const q = rand(0, TAU); a.ax = Math.cos(q); a.ay = Math.sin(q); a.mvT = G.t + rand(0.4, 0.9); } } if (a.mvT > G.t) { a.mx = a.ax; a.my = a.ay; } else a.mx = a.my = 0; return; }
    if (a.down > G.t) return; for (const h of S.A) { if (h === a || h.out || !h.it) continue; const w = Math.atan2(h.y - a.y, h.x - a.x) - a.la, d = Math.hypot(h.x - a.x, h.y - a.y); if (d < 290 && Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < 0.6 && (h.see || h.w || h.pk < 0) && !a.sure && a.bt <= 0 && chance(h.see ? 0.03 : 0.012)) { a.sure = h.it; a.tg = h.it; } }
    if (a.sure && (a.sure.gone || Math.hypot(a.sure.x - a.x, a.sure.y - a.y) > 420)) a.sure = null; if (!a.tg || a.tg.gone) { const L = S.P.filter(q => !q.gone && !a.vis.includes(q)); if (!L.length) { a.vis = []; return; } let m = 1e9; for (const q of L) { const d = Math.hypot(q.x - a.x, q.y - a.y) + rand(0, 120); if (d < m) { m = d; a.tg = q; } } a.wt = 0; }
    const t = a.tg, d = Math.hypot(t.x - a.x, t.y - a.y), r = a.sure ? 66 : 120; if (d > r) { playGo(a, t.x, t.y); return; } const u = playGo(a, t.x, t.y, 1); a.la = Math.atan2(t.y - a.y, t.x - a.x); a.face = t.x > a.x ? 1 : -1; a.mx = a.my = 0; a.wt += u ? 0.016 : S.dt || 0.016; if (a.sure) { if (a.wt > 0.15 && G.t > a.cd) { a.go = 1; a.tg = a.sure = null; } } else if (a.wt > 1.05) { a.vis.push(t); a.wt = 0; if (t.who && chance(0.55) || !t.who && chance(0.13)) a.sure = t; else a.tg = null; }
  },
  tag(S, a, dt) {
    const F = S.A.filter(o => !o.gh), H = S.A.filter(o => o.gh); if (a.gh) { if (a.bt <= 0 || !a.tg || a.tg.gh) { a.bt = rand(0.4, 0.9); let m = 1e9; for (const o of F) { const d = Math.hypot(o.x - a.x, o.y - a.y) + H.filter(q => q !== a && q.tg === o).length * 90 + rand(0, 60); if (d < m) { m = d; a.tg = o; } } if (a.tg && G.t > a.cd && Math.hypot(a.tg.x - a.x, a.tg.y - a.y) < 125 && chance(a.gh > 1 ? 0.05 : 0.1)) a.go = 1; } if (a.tg) playGo(a, a.tg.x + a.tg.mx * 40, a.tg.y + a.tg.my * 40, 2); return; }
    if (a.bt <= 0 || a.ax === undefined) { // 看十二個方向,走過去之後離鬼最遠、又不會被逼到牆角的那一個
      a.bt = rand(0.12, 0.26); const ox = a.ax, oy = a.ay; let m = -1e9, c = 1e9; for (const g of H) c = Math.min(c, Math.hypot(g.x - a.x, g.y - a.y)); for (let i = 0; i < 12; i++) { const q = i * TAU / 12 + rand(-0.15, 0.15), x = a.x + Math.cos(q) * 105, y = a.y + Math.sin(q) * 105, X1 = clamp(x, S.x - S.hw + 24, S.x + S.hw - 24), Y1 = clamp(y, S.y - S.hh + 32, S.y + S.hh - 12); let v = -Math.hypot(x - X1, y - Y1) * 1.4 - Math.hypot((X1 - S.x) / S.hw, (Y1 - S.y) / S.hh) * 60 + rand(0, 24) + (a.ax === undefined ? 0 : (Math.cos(q) * ox + Math.sin(q) * oy) * 46); for (const g of H) { const d = Math.hypot(g.x - X1, g.y - Y1); v -= Math.max(0, 330 - d) * 1.1; } for (const [tx, ty] of S.TR) if (Math.hypot(tx - X1, ty - Y1) < 50) v -= 60; if (v > m) { m = v; a.ax = Math.cos(q); a.ay = Math.sin(q); } }
      a.lz = c > 340 ? 0.35 : 1; if (c < 100 && G.t > a.cd && chance(0.6)) { a.mx = a.ax; a.my = a.ay; a.go = 1; } } a.mx = a.ax * a.lz; a.my = a.ay * a.lz;
  },
  race(S, a) {
    if (a.fin || a.z > 0) return; const L = [0, 1, 2, 3]; if (a.bt <= 0 || a.ly === undefined) { a.bt = rand(0.12, 0.3); let m = 1e9; for (const i of L) { const y = S.ln(i); let v = Math.abs(y - a.y) * 0.5 + rand(0, 26); for (const b of S.box) if (!b.hit && b.x > a.x - 10 && b.x < a.x + 230 && Math.abs(b.y - y) < 20) v += 300; for (const r of S.C) if (r.x > a.x - 20 && r.x < a.x + 330 && Math.abs(r.y - y) < 20) v += 260; for (const p of S.pad) if (p.x > a.x + 10 && p.x < a.x + 260 && Math.abs(p.y - y) < 20) v -= 130; if (v < m) { m = v; a.ly = y; } } if (chance(0.07)) a.ly = S.ln(randi(0, 3)); if (G.t > a.cd && chance(0.05)) a.go = 1; }
    const dy = a.ly - a.y; a.my = Math.abs(dy) > 7 ? clamp(dy / 30, -0.85, 0.85) : 0; a.mx = 1; const l = Math.hypot(a.mx, a.my); a.mx /= l; a.my /= l;
  }
});
// ---- 場地 ----
function ground6(cx, cy, w, h, c1, c2, k = 56) { prect(cx - w / 2 - 14, cy - h / 2 - 14, w + 28, h + 28, OUT); prect(cx - w / 2 - 9, cy - h / 2 - 9, w + 18, h + 18, '#f4ecd8'); prect(cx - w / 2 - 3, cy - h / 2 - 3, w + 6, h + 6, OUT); prect(cx - w / 2, cy - h / 2, w, h, c1); for (let j = 0; j * k < h; j++) for (let i = 0; i * k < w; i++) if ((i + j) & 1) prect(cx - w / 2 + i * k, cy - h / 2 + j * k, Math.min(k, w - i * k), Math.min(k, h - j * k), c2); }
const PLAYD = {
  paint(S) { const K = PK6; ground6(S.x, S.y, S.hw * 2, S.hh * 2, '#d8d0e8', '#c8bedc', K); for (let i = 0; i < S.g.length; i++) { const o = S.g[i]; if (o < 0) continue; const x = S.x - S.hw + (i % 16) * K, y = S.y - S.hh + Math.floor(i / 16) * K, u = Math.min(1, (G.t - S.gt[i]) * 6), d = (1 - u) * K * 0.5; prect(x + d, y + d, K - d * 2, K - d * 2, PDK[o]); prect(x + d + 2, y + d + 2, K - d * 2 - 4, K - d * 2 - 7, NPC[o]); if (u >= 1) { X.globalAlpha = 0.4; prect(x + 7, y + 7, 13, 4, '#fff'); X.globalAlpha = 1; } } },
  bomb(S) { const x = S.x, y = S.y, R = S.hw, r = S.hh; pel(x, y + 10, R + 24, r + 24, OUT); pel(x, y + 4, R + 20, r + 20, '#f4ecd8'); pel(x, y, R + 6, r + 6, OUT); for (let i = 0; i < 4; i++) pel(x, y, R * (1 - i * 0.24), r * (1 - i * 0.24), i % 2 ? '#ffe9c8' : '#ff9a8a'); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; pel(x + Math.cos(a) * (R + 13), y + 2 + Math.sin(a) * (r + 13), 6, 6, (i + Math.floor(G.t * 4)) % 2 ? '#ffd12e' : '#ff5a7a', OUT, 1); } },
  hide(S) { ground6(S.x, S.y, S.hw * 2, S.hh * 2, '#6a5a94', '#625288', 70); },
  tag(S) { ground6(S.x, S.y, S.hw * 2, S.hh * 2, '#8ad07a', '#80c670', 60); },
  race(S) { // 只畫看得到的那一段
    const z = G.cam.z, l = Math.max(S.xa - 130, G.cam.x - VW / 2 / z - 60), r = Math.min(S.xb + 130, G.cam.x + VW / 2 / z + 60), t = S.y - S.hh, w = r - l, h = S.hh * 2; if (w <= 0) return; prect(l, t - 14, w, h + 28, OUT); prect(l, t - 9, w, h + 18, '#f4ecd8'); prect(l, t, w, h, '#e0a868'); for (let i = 0; i < 4; i++) { if (i % 2) prect(l, t + i * RLH, w, RLH, '#d89c5c'); if (i) for (let x = Math.floor(l / 48) * 48; x < r; x += 48) prect(x, t + i * RLH - 2, 28, 4, '#fff0d0'); }
    for (const [a, b] of S.ice) { if (b < l || a > r) continue; prect(a, t, b - a, h, '#a8e4ff'); prect(a, t, 5, h, '#e8faff'); prect(b - 5, t, 5, h, '#e8faff'); for (let i = 0; i < 14; i++) { const x = a + 16 + (i * 83) % (b - a - 60), y = t + 18 + i * 24; prect(x, y, 26, 3, '#fff'); prect(x + 9, y + 7, 14, 3, '#d8f4ff'); } } if (S.xa > l) prect(S.xa - 6, t, 8, h, '#fff'); if (S.xb < r) for (let j = 0; j < 22; j++) for (let i = 0; i < 3; i++) prect(S.xb + i * 16, t + j * 16, 16, 16, (i + j) % 2 ? '#fff' : OUT);
  }
};
const DISG = { cbox: (x, y, q) => ds6('cbox', x, y, 1 / q, q), pumpkin: (x, y, q) => ds(prop('pumpkin'), x, y, 1.25 / q, 1.25 * q), barrel: (x, y, q) => ds(prop('barrel'), x, y, 1.05 / q, 1.05 * q), crate: (x, y, q) => ds(prop('crate'), x, y, 1.05 / q, 1.05 * q) };
function drawDisg(I, sh) { // 偽裝的東西。自己在畫面上看得到箭頭,同一台電腦玩的時候要動一動才知道是哪一個
  const S = G.play, a = I.who; ds(sh, I.x, I.y, 1.4, 1.1); const q = 1 + Math.sin(clamp(I.sq / 0.28, 0, 1) * Math.PI) * 0.28, mv = a && a.w > 0, hop = mv ? Math.abs(Math.sin(G.t * 13)) * 7 : 0, jx = a && a.see ? Math.sin(G.t * 70) * 3 : 0; if (mv) for (const s of [-1, 1]) pel(I.x + s * 12, I.y + 1 + (Math.sin(G.t * 13) * s > 0 ? -4 : 0), 8, 5, '#6a4a34', OUT, 1); DISG[I.k](I.x + jx, I.y - hop, q);
  if (a && (mv || a.pk < 0 || a.see || a.show > G.t)) { const ey = I.y - hop - (I.k === 'cbox' ? 22 : 24); for (const s of [-1, 1]) { pel(I.x + s * 10 + jx, ey, 7, 8, OUT); pel(I.x + s * 10 + jx, ey, 5, 6, '#fff'); pel(I.x + s * 10 + jx + 2, ey + 1, 2.4, 3, '#241830'); } } if (a && a.p && S.st < 3 && (NET ? a.p.i === NET.me : G.players.length < 2)) meArrow(I.x, I.y - 78, a.c);
}
const meArrow = (x, y0, c) => { const y = y0 + Math.sin(G.t * 5) * 3; hardPoly([x - 13, y - 13, x + 13, y - 13, x, y + 5], OUT, 1); hardPoly([x - 8, y - 10, x + 8, y - 10, x, y + 1], c, 1); };
function drawLamp(k) { if (k.down > G.t) return; const a = k.la, x0 = k.x + Math.cos(a) * 18, y0 = k.y - 20, r = 236, s = 0.38 + Math.sin(G.t * 3) * 0.02, pt = q => [x0 + Math.cos(q) * r, y0 + 16 + Math.sin(q) * r * 0.86]; hardPoly([x0, y0, ...pt(a - s), ...pt(a - s * 0.4), ...pt(a + s * 0.4), ...pt(a + s)], '#ffe97a', 0.5); hardPoly([x0, y0, ...pt(a - s * 0.5), ...pt(a), ...pt(a + s * 0.5)], '#fff8d0', 0.4); }
function drawGhostA(a, sh) { const u = Math.min(1, (G.t - a.gt) * 5), y = a.y - 8 + Math.sin(G.t * 5 + a.tm * 2) * 5, S = G.play; ds(sh, a.x, a.y, 0.9); pel(a.x, a.y, 24, 12, null, OUT, 3); pel(a.x, a.y, 24, 12, null, a.c, 2); const s = enSpr(EN.ghost.art, Math.floor(G.t * 4) % 2, EN.ghost.c, 'ghost'); if (a.dash > G.t) for (let i = 1; i < 4; i++) { X.globalAlpha = 0.4 - i * 0.1; ds(s, a.x - a.dx * i * 22, y - a.dy * i * 22, a.face * 1.05, 1.05); } X.globalAlpha = 0.94; ds(s, a.x, y, a.face * 1.05 * u, 1.05 * u); X.globalAlpha = 1; if (a.p && S.st < 3 && (!NET || a.p.i === NET.me)) meArrow(a.x, a.y - 92, a.c); }
function drawBombA(a) { const u = G.play.fu, bl = Math.sin(G.t * (10 + u * 46)) > 0.1 && u > 0.25, s = 1.2 + u * 0.7 + Math.sin(G.t * (12 + u * 30)) * 0.07, y = a.y - (a.z || 0) - 108; ds(bl ? tinted('hot6', bspr('bomb'), '#ff3a2a', 0.75) : bspr('bomb'), a.x, y, s); if (D60) vfx(() => part(a.x + 14 * s, y - 20 * s, rand(-70, 70), -rand(20, 130), 0.3, rand(5, 9), pick(['#fff3a0', '#ffd12e', '#ff7a2a']))); X.globalAlpha = 0.75; pel(a.x, a.y, 34 + u * 8, 17 + u * 4, null, '#ff5a3a', 3); X.globalAlpha = 1; }
const PLAYE = {
  paint(S, D) { for (const c of S.C) D.push([c.y, PLD, { o: c, d: (o, sh) => { ds(sh, o.x, o.y, 0.9); const b = Math.sin(G.t * 5) * 5, u = Math.min(1, (G.t - o.t) * 5), h = Math.floor(G.t * 6) % 4; pel(o.x, o.y - 26 - b, 21 * u, 21 * u, OUT); pel(o.x, o.y - 26 - b, 18 * u, 18 * u, NPC[h]); pel(o.x - 6, o.y - 33 - b, 5, 4, '#fff'); } }]); },
  bomb(S, D) { if (S.H) D.push([S.H.y + 1, PLD, { o: S.H, d: drawBombA }]); },
  hide(S, D) { for (const q of S.P) if (!q.gone) D.push([q.y, PLD, { o: q, d: drawDisg }]); if (S.K && S.st < 3) D.push([S.y - S.hh - 60, PLD, { o: S.K, d: drawLamp }]); },
  tag(S, D) { for (const [x, y] of S.TR) D.push([y, PLD, { o: [x, y], d: ([x, y], sh) => { ds(sh, x, y, 1.6, 1.3); ds(prop('tree'), x, y, 1.05); } }]); },
  race(S, D) { const vis = o => Math.abs(o.x - G.cam.x) < VW / 2 / G.cam.z + 80; for (const p of S.pad) if (vis(p)) D.push([p.y - 30, PLD, { o: p, d: p => ds6('pad', p.x, p.y, 1.1, 1.1 * (p.sq > 0 ? 0.6 + Math.sin(p.sq * 20) * 0.5 : 1)) }]); for (const b of S.box) if (!b.hit && vis(b)) D.push([b.y, PLD, { o: b, d: (b, sh) => { ds(sh, b.x, b.y, 1.4, 1.1); ds(prop('crate'), b.x, b.y, 1.1); } }]); for (const r of S.C) if (vis(r)) D.push([r.y, PLD, { o: r, d: (r, sh) => { ds(sh, r.x, r.y + 4, 1.7, 1.2); ds6('log', r.x, r.y - 24, 1.15, 1.15, r.a || 0.001); } }]); }
};
const playDraw = (S, a) => S.k === 'hide' && a.it && !a.out && a !== S.K || S.k === 'bomb' && a.gone ? null : S.k === 'tag' && a.gh ? drawGhostA : drawPlayer6;
// ---- 上面的分數 ----
function pie6(x, y, u, c) { X.fillStyle = OUT; X.beginPath(); X.arc(x, y, 25, 0, TAU); X.fill(); X.fillStyle = '#4a3f63'; X.beginPath(); X.arc(x, y, 21, 0, TAU); X.fill(); X.fillStyle = c; X.beginPath(); X.moveTo(x, y); X.arc(x, y, 21, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(u, 0, 1)); X.fill(); }
const PLAYH = {
  bomb(S, W, y) { const n = S.A.length, w = 104, x0 = W / 2 - (n * (w + 10) + 72) / 2; S.A.forEach((a, i) => { const x = x0 + i * (w + 10); box(x, y, w, 66, S.H === a ? '#8a2f2f' : 'rgba(36,28,52,.9)', 12); X.globalAlpha = a.out ? 0.35 : 1; netFace(x + w / 2, y + 26, 21, 0, a.h, a.c); X.globalAlpha = 1; txt(a.out ? '出局' : playName(a), x + w / 2, y + 55, 15, a.out ? '#ff8a8a' : '#fff'); }); const x = x0 + n * (w + 10) + 34; box(x - 34, y, 68, 66, '#51466e', 12); pie6(x, y + 33, S.H ? 1 - S.fu : 1, S.fu > 0.72 ? '#ff5a5a' : '#ffd12e'); },
  tag(S, W, y, tm, tc) { const n = S.A.length, w = 92, x0 = W / 2 - (n * (w + 8) + 84) / 2; S.A.forEach((a, i) => { const x = x0 + i * (w + 8) + (i > 2 ? 84 : 0); box(x, y, w, 66, 'rgba(36,28,52,.9)', 12); if (a.gh) ds(enSpr(EN.ghost.art, 0, EN.ghost.c, 'ghost'), x + w / 2, y + 45, 0.62); else netFace(x + w / 2, y + 26, 21, 0, a.h, a.c); txt(playName(a), x + w / 2, y + 55, 15, a.gh ? '#c8b8ff' : '#fff'); }); box(x0 + 3 * (w + 8), y, 76, 66, '#51466e', 12); txt(tm, x0 + 3 * (w + 8) + 38, y + 34, 34, tc); },
  race(S, W, y) { const w = Math.min(W - 40, 720), x = W / 2 - w / 2; box(x, y, w, 62, 'rgba(36,28,52,.92)', 12); X.fillStyle = OUT; X.fillRect(x + 30, y + 25, w - 82, 12); X.fillStyle = '#8a7ab8'; X.fillRect(x + 32, y + 27, w - 86, 8); for (let i = 0; i < 6; i++) for (const s of [0, 1]) { X.fillStyle = (i + s) % 2 ? '#fff' : OUT; X.fillRect(x + w - 46 + s * 13, y + 10 + i * 7, 13, 7); } S.A.slice().sort((a, b) => a.x - b.x || b.tm - a.tm).forEach(a => netFace(x + 36 + (w - 96) * clamp((a.x - S.xa) / (S.xb - S.xa), 0, 1), y + 31, 20, 0, a.h, a.c)); }
};
function raceCam(S, c, k) { const L = S.A.filter(a => a.p && (!NET || a.p.i === NET.me)); let x = 0; const hi = Math.max(...L.map(a => a.x)), lo = Math.min(...L.map(a => a.x)); x = L.length > 1 ? (hi + lo) / 2 : hi; const z = clamp(Math.min(VH / (S.hh * 2 + 330), VW / (hi - lo + 620)), 0.62, 1.15); c.x += (Math.min(x + (L.length > 1 ? 80 : 200) / z, S.xb + 60) - c.x) * k; c.y += (S.y - 40 - c.y) * k; c.z += (z - c.z) * k; if (!NET && L.length > 1 && hi - lo > 1250) { const a = L.find(a => a.x === lo); if (!a.fin && !(a.z > 0)) { a.x = hi - 900; a.kx = 0; a.imm = G.t + 1; sfx('blink', a.x); vfx(() => pfx('poof', a.x, a.y)); } } } // 同一台電腦:落後太多就拉近一點,才看得到自己
