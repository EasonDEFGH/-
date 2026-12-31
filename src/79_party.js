// ---------- 小遊戲:搶金幣、躲避球、踢足球。大家跑得一樣快、力氣一樣大,跟等級和裝備沒有關係;人不夠的位子由電腦補 ----------
const PLAYG = {
  coin: { n: '搶金幣', T: 50, st: 6, c: '#8a6414', s: ['天上一直掉金幣,撿最多的人贏', '衝刺撞人,他的金幣會掉一地'], b: '衝刺' },
  dodge: { n: '躲避球', T: 40, st: 16, c: '#8a3a4a', s: ['碰到球就撿起來,再按一次丟出去', '邊跑邊按是閃開;站著按是接球,可以救隊友回來', '先贏兩局的隊伍贏'], b: '丟球' },
  soccer: { n: '踢足球', T: 90, st: 0, c: '#2f6a3a', s: ['碰到球就能帶著跑,衝刺撞球就是射門', '衝刺也能把別人撞倒', '先進三球的隊伍贏'], b: '衝刺' }
}, PLAYK = Object.keys(PLAYG), PHW = 430, PHH = 188, PTC = ['#ff8a5a', '#5cb4ff'], PTN = ['橘隊', '藍隊'], PSPD = 236;
const playTeam = (n, tm) => { const m = n < 3 ? 0 : 1 + tm % 3; return Array.from({ length: n }, (_, i) => n < 3 ? tm % 2 ? 0 : i : i === 0 || i === m ? 0 : 1); }; // 誰跟誰一隊。tm:換過幾次隊伍
function startPlay(k, tm = 0) {
  const g = PLAYG[k]; if (!g) return; clearWorld(); G.run = null; if (G.ui) { G.ui = null; ui.stack = []; } G.scene = 'base'; G.map = newMap(30, 23, STAGES[g.st]); const r = addRoom(G.map, 'play', 15, 11.5); r.state = 'clear'; r.seen = true; G.room = r; placePlayers(r.cx, r.cy); if (NET) NET.sumo = null; music('fight');
  const S = G.play = { k, st: 0, t: 3.4, T: g.T, A: [], C: [], sc: [0, 0], rd: 1, x: r.cx, y: r.cy + 34, sp: 0, ch: 0 }, P = G.players, team = k !== 'coin', tms = playTeam(P.length, tm), L = P.map((p, j) => ({ p, h: p.h, tm: team ? tms[j] : p.i })), pool = shuffle(HEROK.filter(h => !P.some(p => p.h === h)));
  while (L.length < 4) L.push({ ai: 1, h: pool.pop(), tm: team ? L.filter(a => a.tm === 0).length < 2 ? 0 : 1 : [0, 1, 2, 3].find(i => !L.some(a => a.tm === i)) }); L.sort((a, b) => a.tm - b.tm); const N = [0, 0];
  for (const a of L) { a.j = team ? N[a.tm]++ : 0; Object.assign(a, { x: 0, y: 0, mx: 0, my: 0, kx: 0, ky: 0, n: 0, w: 0, face: 1, cd: 0, dash: 0, down: 0, imm: 0, cat: 0, bt: rand(0, 0.3), c: team ? PTC[a.tm] : NPC[a.tm] }); S.A.push(a); } playPut(S);
  zone({ x: S.x, y: S.y, r: 0, T: 1e9, k: 'sumo', big: 900, up() { }, dr: drawCourt }); S.F = Array.from({ length: 11 }, (_, i) => ({ h: pool[i % pool.length], x: S.x + (i - 5) * 84 + rand(-12, 12), y: S.y - PHH - 34 + rand(-6, 6), w: rand(0, 6) })); G.cam.x = S.x; G.cam.y = S.y - 26;
}
function playPut(S) { // 站到開始的位置
  S.A.forEach((a, i) => { const s = a.tm ? 1 : -1, [x, y] = S.k === 'coin' ? [i % 2 ? 260 : -260, i > 1 ? 100 : -100] : S.k === 'dodge' ? [s * (a.j ? 300 : 210), a.j ? 86 : -76] : [s * (a.j ? 300 : 120), a.j ? 24 : -30]; a.x = S.x + x; a.y = S.y + y; a.face = x > 0 ? -1 : 1; a.kx = a.ky = a.down = a.dash = a.cat = a.cd = a.w = 0; a.out = 0; a.ball = null; playSync(a); });
  if (S.k === 'dodge') S.C = [-1, 1].map(s => ({ x: S.x, y: S.y + s * 96, z: 0, vx: 0, vy: 0, vz: 0, st: 0, H: [] })); if (S.k === 'soccer') S.C = [{ x: S.x, y: S.y, z: 0, vx: 0, vy: 0, vz: 0, r: 0, H: [] }];
}
const playSync = a => { if (a.p) { a.p.x = a.x; a.p.y = a.y; a.p.face = a.face; a.p.walk = a.w; } };
function playMove(p, dt, mx, my, K) { const S = G.play, a = S.A.find(a => a.p === p); if (!a) return; a.mx = mx; a.my = my; if (anyPressed(K.dash) || anyPressed(K.act) || anyPressed(K.atk) || p.botDash) a.go = 1; p.botDash = false; p.near = p.nearItem = null; p.mx = p.my = 0; }
function playTick(dt) {
  const S = G.play; S.t -= dt; for (const a of S.A) if (a.p && !G.players.includes(a.p)) { a.p = null; a.ai = 1; } // 有人離開:電腦接手
  if (S.st === 0) { const n = Math.ceil(S.t); if (n !== S.n) { S.n = n; if (n > 0 && n < 4) sfx('k_drmm'); } if (S.t <= 0) { S.st = 1; S.go = G.t + 0.7; sfx('k_drms'); } }
  else if (S.st === 1) { S.T -= dt; if (S.T < 5 && Math.ceil(S.T) !== S.n) { S.n = Math.ceil(S.T); if (S.n > 0) sfx('x_tick'); } }
  else if (S.st === 2) { if (S.t <= 0) { S.st = 0; S.t = 1.6; S.n = 0; if (S.k === 'dodge') S.T = PLAYG.dodge.T; playPut(S); } }
  else if (S.t <= 0) { playBack(); return; }
  for (const a of S.A) { if (a.ai && S.st === 1 && !a.out) { a.bt -= dt; PLAYB[S.k](S, a, dt); } playStep(S, a, dt); } const L = S.A.filter(a => !a.out);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 30) { const m = (30 - d) / 2; a.x -= dx / d * m; a.y -= dy / d * m; b.x += dx / d * m; b.y += dy / d * m; } if (d < 40 && S.st === 1 && S.k !== 'dodge') { if (a.dash > G.t) playBump(S, a, b); else if (b.dash > G.t) playBump(S, b, a); } }
  PLAYT[S.k](S, dt); for (const a of S.A) playSync(a);
}
function playStep(S, a, dt) { // 走路、衝刺、被撞倒
  const go = a.go; a.go = 0; if (a.kx || a.ky) { const f = Math.exp(-5 * dt); a.x += a.kx * dt; a.y += a.ky * dt; a.kx *= f; a.ky *= f; if (Math.abs(a.kx) + Math.abs(a.ky) < 20) a.kx = a.ky = 0; }
  if (a.out) { const s = a.tm ? 1 : -1, x = S.x + s * (PHW + 52), y = S.y + (a.j ? 60 : -60), d = Math.hypot(x - a.x, y - a.y); if (d > 5 && !(a.down > G.t)) { const v = Math.min(260, d * 8); a.x += (x - a.x) / d * v * dt; a.y += (y - a.y) / d * v * dt; a.w += dt * 11; } else a.w = 0; a.face = -s; return; }
  if (a.down > G.t || S.st !== 1) { a.w = 0; } else {
    if (a.dash > G.t) { a.x += a.dx * 640 * dt; a.y += a.dy * 640 * dt; } else { const l = Math.hypot(a.mx, a.my), v = PSPD * (a.ai ? 0.9 : 1) * (a.cat > G.t ? 0.2 : 1); a.x += a.mx * v * dt; a.y += a.my * v * dt; a.w = l > 0.1 ? a.w + dt * 11 : 0; if (Math.abs(a.mx) > 0.1) a.face = a.mx > 0 ? 1 : -1; }
    if (go) { const l = Math.hypot(a.mx, a.my); if (a.ball) playThrow(S, a); else if (G.t > a.cd) { if (S.k === 'dodge' && l < 0.2) { a.cat = G.t + 0.42; a.cd = G.t + 0.8; sfx('swing', a.x); } else { a.dx = l > 0.1 ? a.mx / l : a.face; a.dy = l > 0.1 ? a.my / l : 0; a.dash = G.t + 0.19; a.cd = G.t + 0.95; sfx('dash', a.x); } } } }
  const L = S.k === 'dodge' ? a.tm ? 16 : -PHW + 18 : -PHW + 18, R = S.k === 'dodge' ? a.tm ? PHW - 18 : -16 : PHW - 18; a.x = clamp(a.x, S.x + L, S.x + R); a.y = clamp(a.y, S.y - PHH + 24, S.y + PHH - 8);
}
function playBump(S, a, b) { // a 衝刺撞到 b
  if (b.imm > G.t || S.k === 'soccer' && a.tm === b.tm) return; const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d; b.imm = G.t + 1.5; b.down = G.t + 0.6; b.dash = 0; b.kx = ux * 430; b.ky = uy * 430; a.dash = 0; a.kx = -ux * 120; a.ky = -uy * 120; sfx('b_smack', b.x); hitstop(0.05); vfx(() => { spk5(b.x, b.y - 28, 84, 'gold'); burst(b.x, b.y - 24, 8, ['#fff', '#ffe14d'], 300, 7, 0.4); }); if (S.k === 'coin') coinDrop(S, b);
}
function playScore(S, t, s) { // 一隊得分
  S.sc[t]++; S.ch = G.t + 1.8; const end = S.sc[t] >= (S.k === 'soccer' ? 3 : 2) || S.gold; S.st = 2; S.t = 1.9; S.msg = [s, PTC[t]]; sfx('x_tada'); if (end) playEnd(S, a => a.tm === t);
}
function playEnd(S, win) { // 結束:贏的人戴皇冠、大家領金幣
  S.st = 3; S.t = 6; S.ch = G.t + 9; S.W = S.A.filter(win); if (NET) NET.own = 1; /* 各領各的 */ const n = G.players.length; for (const a of S.A) { a.down = a.dash = a.cat = 0; a.win = S.W.includes(a); if (a.p) { a.p.crown = a.win ? 1 : 0; asP(a.p, () => { const v = Math.round((50 + SV.clear.flat().filter(Boolean).length * 10) * (a.win ? 1 : 0.35) * (n > 1 ? 1 : 0.7)); a.rw = v; SV.coins += v; if (NET || a.p === G.players[0]) SV.stat.play++; if (a.win) SV.stat.playw++; }); } }
  sfx('win'); saveGame(); vfx(() => { for (const a of S.W) { pfx('confetti', a.x - 40, a.y); pfx('confetti', a.x + 40, a.y, 1, 0, 1); } });
}
function playBack() { enterBase(); const r = G.room; plSpread(r.x + 1240, r.y + 440, 40, 0, 1); G.cam.x = r.x + 1240; G.cam.y = r.y + 410; }
function playCam(dt) { const S = G.play, c = G.cam, k = Math.min(1, dt * 6), z = clamp(Math.min(VW / (PHW * 2 + (S.k === 'dodge' ? 190 : 120)), VH / (PHH * 2 + 300)), 0.6, 1.25); c.x += (S.x - c.x) * k; c.y += (S.y - 34 - c.y) * k; c.z += (z - c.z) * k; }

// ---- 搶金幣 ----
const coinAdd = (S, x, y, z, v = 1, own = -1) => { S.C.push({ x: clamp(x, S.x - PHW + 22, S.x + PHW - 22), y: clamp(y, S.y - PHH + 30, S.y + PHH - 14), z, vz: 0, v, own, t: G.t }); };
function coinDrop(S, b) { const n = Math.min(b.n, clamp(Math.ceil(b.n * 0.3), 1, 7)); b.n -= n; for (let i = 0; i < n; i++) { const a = i * TAU / Math.max(1, n) + rand(-0.3, 0.3); coinAdd(S, b.x + Math.cos(a) * rand(50, 105), b.y + Math.sin(a) * rand(40, 75), 60 + i * 9, 1, b.tm); } }
const PLAYT = {
  coin(S, dt) {
    if (S.st === 1) { const rain = S.T < 12; if (rain && !S.rain) { S.rain = 1; banner('金幣大雨!', '', '#ffe14d', 1.4); sfx('legend'); } if ((S.sp -= dt) <= 0 && S.C.length < 46) { S.sp = rain ? 0.13 : S.T > 34 ? 0.4 : 0.3; S.cn = (S.cn || 0) + 1; coinAdd(S, S.x + rand(-PHW, PHW), S.y + rand(-PHH, PHH), 430, S.cn % 13 === 0 ? 5 : 1); } }
    for (const c of S.C) if (c.z > 0 || c.vz) { c.vz += 1500 * dt; c.z -= c.vz * dt; if (c.z <= 0) { c.z = 0; c.vz = c.vz > 260 ? -c.vz * 0.32 : 0; } }
    if (S.st === 1) { for (const a of S.A) if (!(a.down > G.t)) for (const c of S.C) if (!c.got && c.z < 30 && !(c.own === a.tm && G.t - c.t < 0.7) && Math.hypot(c.x - a.x, c.y - a.y) < 27) { c.got = 1; a.n += c.v; sfx(c.v > 1 ? 'y5gem' : 'coin', a.x); vfx(() => burst(c.x, c.y - 14, c.v > 1 ? 9 : 4, c.v > 1 ? ['#e2faff', '#7fe0ff', '#fff'] : ['#fff6c4', '#ffd12e'], 210, 6, 0.3)); } S.C = S.C.filter(c => !c.got); if (S.T <= 0) { const m = Math.max(...S.A.map(a => a.n)); playEnd(S, a => a.n === m); } }
  },
  dodge(S, dt) {
    for (const b of S.C) { const o = b.own; if (b.st === 1) { if (!o || o.ball !== b) { b.st = 0; b.own = null; } else { b.x += (o.x + o.face * 20 - b.x) * Math.min(1, dt * 18); b.y += (o.y + 1 - b.y) * Math.min(1, dt * 18); b.z = 30; if (S.st === 1 && G.t - o.hT > 5) playThrow(S, o); } continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.st === 0) { const f = Math.exp(-2.6 * dt); b.vx *= f; b.vy *= f; b.vz += 1300 * dt; b.z -= b.vz * dt; if (b.z <= 0) { b.z = 0; b.vz = b.vz > 150 ? -b.vz * 0.45 : 0; } }
      const ex = Math.abs(b.x - S.x) > PHW - 14, ey = b.y > S.y + PHH - 10 || b.y < S.y - PHH + 24; if (ex || ey) { b.x = clamp(b.x, S.x - PHW + 14, S.x + PHW - 14); b.y = clamp(b.y, S.y - PHH + 24, S.y + PHH - 10); if (ex) b.vx *= -0.45; if (ey) b.vy *= -0.45; if (b.st === 2) { b.st = 0; b.vz = 0; sfx('b_ball', b.x); } }
      if (S.st !== 1) continue; for (const a of S.A) { if (a.out || a.down > G.t) continue; const d = Math.hypot(b.x - a.x, b.y - a.y); if (b.st === 2 && a.tm !== b.tm && d < 30) { if (a.cat > G.t && !a.ball) { playCatch(S, a, b); break; } if (a.dash > G.t - 0.07) continue; playOut(S, a, b, 1); break; } if (b.st === 0 && !a.ball && b.z < 34 && d < 31) { playHold(a, b); sfx('item', a.x); break; } } if (S.st !== 1) return; }
    if (S.st === 1) { const n = [0, 1].map(t => S.A.filter(a => a.tm === t && !a.out).length); if (!n[0] || !n[1]) playScore(S, n[0] ? 0 : 1, PTN[n[0] ? 0 : 1] + '贏了這一局!'); else if (S.T <= 0) { if (n[0] !== n[1]) playScore(S, n[0] > n[1] ? 0 : 1, '時間到,' + PTN[n[0] > n[1] ? 0 : 1] + '剩下比較多人!'); else if (++S.rd > 5) playEnd(S, S.sc[0] === S.sc[1] ? () => true : a => a.tm === (S.sc[0] > S.sc[1] ? 0 : 1)); else { S.st = 2; S.t = 1.9; S.msg = ['時間到,這一局平手!', '#fff']; } } }
  },
  soccer(S, dt) {
    const b = S.C[0]; b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.exp(-1.15 * dt); b.vx *= f; b.vy *= f; b.r += b.vx * dt / 14; b.vz += 1300 * dt; b.z -= b.vz * dt; if (b.z <= 0) { b.z = 0; b.vz = b.vz > 120 ? -b.vz * 0.5 : 0; }
    if (b.y > S.y + PHH - 12 || b.y < S.y - PHH + 24) { b.y = clamp(b.y, S.y - PHH + 24, S.y + PHH - 12); b.vy *= -0.85; if (Math.abs(b.vy) > 60) sfx('b_ball', b.x); } const s = b.x > S.x ? 1 : -1, ov = Math.abs(b.x - S.x) - (PHW - 12);
    if (S.st === 1 && ov > 0) { if (Math.abs(b.y - S.y) < 72) { if (ov > 14) { const t = s > 0 ? 0 : 1; b.vx = s * 60; b.vy = 0; vfx(() => { shok(b.x, b.y, 220, ['#fff', '#ffe14d', '#ff8a2a'], 0.5, 20); popX(b.x, b.y - 20, 120, 'conf', 1); }); shake(5); playScore(S, t, PTN[t] + '進球了!'); } } else { b.x = S.x + s * (PHW - 12); b.vx = -s * Math.max(90, Math.abs(b.vx) * 0.85); sfx('b_ball', b.x); } } else if (S.st > 1) b.x = clamp(b.x, S.x - PHW - 34, S.x + PHW + 34);
    if (S.st === 1) for (const a of S.A) { if (a.down > G.t || a.kc > G.t) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > 32) continue;
      if (a.dash > G.t) { let q = Math.atan2(a.dy, a.dx); const g = Math.atan2(S.y - b.y, S.x + (a.tm ? -1 : 1) * (PHW + 10) - b.x), w = Math.atan2(Math.sin(g - q), Math.cos(g - q)); if (Math.abs(w) < 0.75) q += w * 0.6; b.vx = Math.cos(q) * 940; b.vy = Math.sin(q) * 940; b.vz = -170; a.kc = G.t + 0.35; sfx('k_kick', a.x); hitstop(0.05); vfx(() => spk5(b.x, b.y - 12, 96, 'gold')); }
      else { const l = Math.hypot(a.mx, a.my), ux = dx / d, uy = dy / d, v = l > 0.1 ? 285 : 90; b.vx = (ux * 0.55 + a.mx * 0.75) * v; b.vy = (uy * 0.55 + a.my * 0.75) * v; a.kc = G.t + 0.1; } }
    if (S.st === 1 && S.T <= 0 && !S.gold) { if (S.sc[0] !== S.sc[1]) playEnd(S, a => a.tm === (S.sc[0] > S.sc[1] ? 0 : 1)); else { S.gold = 1; S.T = 30; banner('平手!', '下一球決勝負', '#ffe14d', 1.8); sfx('legend'); } } else if (S.st === 1 && S.T <= 0) playEnd(S, () => true);
  }
};
const playHold = (a, b) => { a.ball = b; a.hT = G.t; a.th = rand(0.5, 1.4); b.own = a; b.st = 1; b.vx = b.vy = b.vz = 0; };
function playThrow(S, a) { // 丟給最近的對手,有按方向就偏向那一邊
  const b = a.ball; if (!b || G.t - a.hT < 0.2) return; const E = S.A.filter(e => e.tm !== a.tm && !e.out), l = Math.hypot(a.mx, a.my); let t = null, m = 1e9; for (const e of E) { const w = Math.atan2(e.y - a.y, e.x - a.x) - Math.atan2(a.my, a.mx), v = Math.hypot(e.x - a.x, e.y - a.y) + (l > 0.1 ? Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) * 260 : 0); if (v < m) { m = v; t = e; } } if (!t) return;
  const T = Math.hypot(t.x - b.x, t.y - b.y) / 640, k = t.w ? 0.55 * T * PSPD : 0, q = Math.atan2(t.y + t.my * k - b.y, t.x + t.mx * k - b.x) + (a.ai ? rand(-0.09, 0.09) : 0); a.ball = null; b.own = null; b.st = 2; b.tm = a.tm; b.by = a; b.vx = Math.cos(q) * 640; b.vy = Math.sin(q) * 640; b.z = 30; b.H.length = 0; b.id = (b.id || 0) + 1; a.face = b.vx > 0 ? 1 : -1; a.cd = G.t + 0.35; a.thr = G.t + 0.2; sfx('w_toss', a.x);
}
function playOut(S, a, b, hit) { a.out = 1; a.down = G.t + 0.8; a.dash = a.cat = 0; if (a.ball) { a.ball.st = 0; a.ball.own = null; a.ball = null; } if (hit) { const q = Math.atan2(b.vy, b.vx); a.kx = Math.cos(q) * 420; a.ky = Math.sin(q) * 260; b.st = 0; b.vx *= -0.3; b.vy = rand(-120, 120); b.vz = -260; } sfx('b_smack', a.x); sfx('b_ball', a.x); hitstop(0.08, 0.04); shake(4); vfx(() => { spk5(a.x, a.y - 34, 110, 'gold'); shok(a.x, a.y, 120, ['#fff', '#ffd12e', '#ff8a2a'], 0.32, 14); }); }
function playCatch(S, a, b) { // 接到了:救一個隊友回來;沒有人要救,就換丟的人出局
  const by = b.by; playHold(a, b); a.cat = 0; const m = S.A.find(o => o.out && o.tm === a.tm); sfx('legend', a.x); sfx('b_ball', a.x); vfx(() => { shok(a.x, a.y, 120, ['#fff', '#9fe4ff', '#2a7ac8'], 0.35, 12); popX(a.x, a.y - 30, 60, 'blue', 1); }); if (m) { m.out = 0; m.down = 0; m.x = S.x + (m.tm ? 1 : -1) * (PHW - 60); m.y = S.y; m.imm = G.t + 1; vfx(() => pfx('poof', m.x, m.y)); num(a.x, a.y - 100, '接到了!救回隊友', '#6fe87a', 1); } else if (by && !by.out && by.tm !== a.tm) { num(a.x, a.y - 100, '接到了!', '#6fe87a', 1); playOut(S, by, b); }
}

// ---- 電腦怎麼玩:每 0.2 秒左右想一次,會看漏也會丟歪 ----
const playGo = (a, x, y, r = 8) => { const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy); if (d < r) { a.mx = a.my = 0; return 1; } a.mx = dx / d; a.my = dy / d; return 0; };
const PLAYB = {
  coin(S, a) {
    if (a.bt <= 0) { a.bt = rand(0.14, 0.32); let m = 1e9; a.tg = null; for (const c of S.C) { if (c.z > 150) continue; const d = Math.hypot(c.x - a.x, c.y - a.y) / (c.v > 1 ? 2.2 : 1) + (S.A.some(o => o !== a && o.tg === c) ? 110 : 0) + rand(0, 40); if (d < m) { m = d; a.tg = c; } } a.v = S.A.find(o => o !== a && o.n > 3 && !(o.imm > G.t) && Math.hypot(o.x - a.x, o.y - a.y) < 135) || null; if (a.v && G.t > a.cd && chance(0.2)) { playGo(a, a.v.x, a.v.y); a.go = 1; return; } }
    if (a.tg && !a.tg.got) playGo(a, a.tg.x, a.tg.y); else playGo(a, S.x + Math.sin(G.t * 0.7 + a.tm * 2) * 170, S.y + Math.cos(G.t * 0.9 + a.tm) * 80, 20);
  },
  dodge(S, a) {
    const s = a.tm ? 1 : -1; for (const b of S.C) if (b.st === 2 && b.tm !== a.tm && b.id !== a.see) { const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy); if (d < 235 && (dx * b.vx + dy * b.vy) / d / 640 > 0.93) { a.see = b.id; const r = rand(0, 1); if (r < 0.52 && !a.ball) { a.mx = 0; a.my = a.y > S.y ? -1 : 1; a.go = 1; a.bt = 0.35; return; } if (r < 0.66 && !a.ball) { a.wt = G.t + Math.max(0, d / 640 - 0.2); a.bt = 0.5; } } }
    if (a.wt && G.t >= a.wt) { a.wt = 0; a.mx = a.my = 0; a.go = 1; return; } if (a.wt) { a.mx = a.my = 0; return; } if (a.bt > 0 && !a.tx) return;
    if (a.ball) { if (G.t - a.hT > a.th) { a.go = 1; return; } if (a.bt <= 0) { a.bt = rand(0.4, 0.8); a.tx = S.x + s * rand(50, 150); a.ty = S.y + rand(-120, 130); } playGo(a, a.tx, a.ty, 16); return; }
    let g = null, m = 1e9; for (const b of S.C) if (b.st === 0 && (b.x - S.x) * s > -20) { const d = Math.hypot(b.x - a.x, b.y - a.y), o = S.A.find(o => o !== a && o.ai && o.tm === a.tm && !o.out && !o.ball && Math.hypot(b.x - o.x, b.y - o.y) < d); if (!o && d < m) { m = d; g = b; } } if (g) { playGo(a, g.x, g.y, 4); a.tx = 0; return; }
    if (a.bt <= 0 || !a.tx) { a.bt = rand(0.5, 1); a.tx = S.x + s * rand(190, 390); a.ty = S.y + rand(-140, 150); } playGo(a, a.tx, a.ty, 16);
  },
  soccer(S, a) {
    const b = S.C[0], s = a.tm ? -1 : 1, gx = S.x + s * PHW, M = S.A.filter(o => o.tm === a.tm && o !== a)[0], bd = o => Math.hypot(b.x - o.x, b.y - o.y) + (o.down > G.t ? 200 : 0), back = M && (M.ai ? a.j === 1 : bd(M) < bd(a) + 40), dz = (b.x - S.x) * s;
    if (back && !(dz < -120 && bd(a) < bd(M))) { playGo(a, S.x - s * (PHW - 70) + s * Math.max(0, dz + 200) * 0.35, S.y + clamp((b.y - S.y) * 0.75, -95, 95), 10); if (bd(a) > 70) return; }
    const an = Math.atan2(S.y + Math.sin(G.t * 1.7 + a.tm) * 46 - b.y, gx - b.x), bx = b.x - Math.cos(an) * 26, by = b.y - Math.sin(an) * 26, beh = (a.x - b.x) * s < -6; if (!beh) { playGo(a, b.x - s * 46, b.y + (a.y > b.y ? 38 : -38), 6); return; } playGo(a, bd(a) < 44 ? b.x + Math.cos(an) * 30 : bx, bd(a) < 44 ? b.y + Math.sin(an) * 30 : by, 3);
    if (bd(a) < 38 && G.t > a.cd && a.bt <= 0) { a.bt = rand(0.2, 0.5); const near = Math.abs(gx - b.x); if (chance(near < 330 ? 0.55 : back ? 0.8 : 0.12)) { a.mx = Math.cos(an); a.my = Math.sin(an); a.go = 1; } } else if (a.bt <= 0 && G.t > a.cd) { const v = S.A.find(o => o.tm !== a.tm && !(o.imm > G.t) && Math.hypot(o.x - a.x, o.y - a.y) < 70 && bd(o) < 44); a.bt = rand(0.25, 0.6); if (v && chance(0.25)) { playGo(a, v.x, v.y, 1); a.go = 1; } }
  }
};

// ---- 畫面 ----
function drawCourt() {
  const S = G.play; if (!S) return; const x = S.x, y = S.y, w = PHW, h = PHH, k = S.k, c = k === 'coin' ? '#ffe14d' : '#ffffff'; X.globalAlpha = k === 'coin' ? 0.3 : 0.24; prect(x - w, y - h, w * (k === 'coin' ? 2 : 1), h * 2, k === 'coin' ? '#ffd12e' : PTC[0]); if (k !== 'coin') prect(x, y - h, w, h * 2, PTC[1]);
  X.globalAlpha = 1; for (const [a, b, q, r] of [[x - w - 2, y - h - 2, w * 2 + 4, 10], [x - w - 2, y + h - 8, w * 2 + 4, 10], [x - w - 2, y - h - 2, 10, h * 2 + 4], [x + w - 8, y - h - 2, 10, h * 2 + 4]]) prect(a, b, q, r, OUT); X.globalAlpha = 1; for (const [a, b, q, r] of [[x - w, y - h, w * 2, 6], [x - w, y + h - 6, w * 2, 6], [x - w, y - h, 6, h * 2], [x + w - 6, y - h, 6, h * 2]]) prect(a, b, q, r, c);
  if (k === 'coin') { pel(x, y, 74, 62, null, c, 2); pel(x, y, 60, 50, null, c, 1); X.globalAlpha = 0.9; ds(icon('gold'), x, y, 1.1); X.globalAlpha = 1; return; } prect(x - 2.5, y - h, 5, h * 2, c);
  if (k === 'soccer') { pel(x, y, 64, 55, null, c, 2); pel(x, y, 5, 5, c); for (const s of [-1, 1]) { const u = x + s * w; prect(s < 0 ? u : u - 78, y - 100, 78, 4, c); prect(s < 0 ? u : u - 78, y + 96, 78, 4, c); prect(u - s * 78 - 2, y - 100, 4, 200, c); X.globalAlpha = 0.55; prect(s > 0 ? u : u - 46, y - 76, 46, 152, PTC[s < 0 ? 0 : 1]); X.globalAlpha = 0.9; for (let i = 1; i < 4; i++) prect(u + s * i * 12 - 1, y - 76, 2, 152, '#fff'); for (let i = 1; i < 8; i++) prect(s > 0 ? u : u - 46, y - 76 + i * 19, 46, 2, '#fff'); X.globalAlpha = 1; for (const v of [y - 80, y + 74]) prect(s > 0 ? u - 4 : u - 48, v, 52, 7, '#fff', OUT); prect(u + s * 46 - 3, y - 80, 7, 161, '#fff', OUT); } }
  else for (const s of [-1, 1]) for (let i = 0; i < 9; i++) prect(x + s * (w + 28) - 2 + (i % 2) * 4, y - 110 + i * 26, 5, 14, PTC[s < 0 ? 0 : 1]);
}
const PLD = DRAW.push((o, sh) => o.d(o.o, sh)) - 1;
function playEnts(D) { const S = G.play; for (const f of S.F) D.push([f.y, PLD, { o: f, d: drawFan }]); for (const a of S.A) D.push([a.y, PLD, { o: a, d: drawPlayer6 }]); for (const c of S.C) D.push([c.y + (c.own && c.own.ball === c ? 2 : 0), PLD, { o: c, d: S.k === 'coin' ? drawCoin6 : drawBall6 }]); }
function drawFan(f, sh) { const S = G.play, on = S.ch > G.t, b = on ? Math.abs(Math.sin(G.t * 9 + f.w)) * 16 : Math.max(0, Math.sin(G.t * 2.4 + f.w)) * 3; ds(sh, f.x, f.y, 0.8); ds(heroSpr(f.h, 0), f.x, f.y - b, Math.sin(f.w) > 0 ? 0.76 : -0.76, 0.76); }
function drawPlayer6(a, sh) {
  const S = G.play, dn = a.down > G.t, s = heroSpr(a.h, a.w ? 1 + Math.floor(a.w) % 4 : 0, dn ? 2 : 0), jump = a.win && S.st === 3 ? Math.abs(Math.sin(G.t * 7 + a.tm)) * 20 : 0, me = a.p && (!NET || a.p.i === NET.me); ds(sh, a.x, a.y, 1); X.globalAlpha = a.out ? 0.4 : 1; pel(a.x, a.y, 24, 12, null, OUT, 3); pel(a.x, a.y, 24, 12, null, a.c, 2); X.globalAlpha = 1;
  if (a.dash > G.t) for (let i = 1; i < 4; i++) { X.globalAlpha = 0.4 - i * 0.1; ds(s, a.x - a.dx * i * 22, a.y - a.dy * i * 22, a.face, 1); } X.globalAlpha = a.out && !dn ? 0.75 : a.imm > G.t && !dn && G.t * 12 % 2 < 1 ? 0.6 : 1; if (dn) ds(s, a.x, a.y - 12, 1, 1, 1.45); else { const k = a.thr > G.t ? 0.18 * a.face : 0; ds(s, a.x, a.y - jump, a.face, 1, k || undefined); } X.globalAlpha = 1;
  if (dn) for (let i = 0; i < 3; i++) { const q = G.t * 6 + i * TAU / 3; ds(icon('star'), a.x + Math.cos(q) * 22, a.y - 40 + Math.sin(q) * 7, 0.26); } if (a.cat > G.t) { const k = (a.cat - G.t) / 0.42; pel(a.x + a.face * 10, a.y - 26, 30, 34, null, '#fff', 2); pel(a.x + a.face * 10, a.y - 26, 24 + k * 8, 28 + k * 8, null, '#6fd6ff', 2); }
  if (me && !a.out && S.st < 3) { const y = a.y - (NET || G.players.length > 1 ? 118 : 98) + Math.sin(G.t * 5) * 3; hardPoly([a.x - 13, y - 13, a.x + 13, y - 13, a.x, y + 5], OUT, 1); hardPoly([a.x - 8, y - 10, a.x + 8, y - 10, a.x, y + 1], a.c, 1); }
}
function drawCoin6(c, sh) { X.globalAlpha = 0.25 + 0.4 * clamp(1 - c.z / 430, 0, 1); ds(sh, c.x, c.y, 0.5); X.globalAlpha = 1; const s = c.z > 4 ? Math.abs(Math.cos(G.t * 9 + c.x)) * 0.8 + 0.2 : 1; if (c.v > 1) ds(icon('stone'), c.x, c.y - 16 - c.z, 0.62); else ds(bspr('coinb'), c.x, c.y - 12 - c.z, s * 1.15, 1.15); }
function drawBall6(b, sh) { const S = G.play; ds(sh, b.x, b.y, 0.65); const v = Math.hypot(b.vx, b.vy); if (b.fr !== FRN) { b.fr = FRN; b.H.push(b.x, b.y - 13 - b.z); if (b.H.length > 26) b.H.splice(0, 2); } if (v > 300 && b.H.length > 5) wbuf(0.95, () => trailDraw(b.H, b.x, b.y - 13 - b.z, 120, 11, S.k === 'soccer' ? ['#fff', '#fff3a0', '#ffd12e'] : ['#fff3a0', '#ff8a2a', '#e8465a'])); else if (v < 60) b.H.length = 0; if (S.k === 'soccer') ds(bspr('soccer'), b.x, b.y - 13 - b.z, 1.05, 1.05, b.r || 0.001); else { const y = b.y - 13 - b.z; pel(b.x, y, 16, 16, OUT); pel(b.x, y, 13, 13, '#e8465a'); pel(b.x + 2, y + 4, 9, 7, '#c02a48'); pel(b.x - 2, y - 1, 9.5, 9.5, '#e8465a'); pel(b.x - 4, y - 5, 5, 4, '#ffb0b0'); } }
const playName = a => a.p ? NET ? a.p.i === NET.me ? '你' : HEROES[a.h].n : G.players.length > 1 ? a.p.i + 1 + 'P' : '你' : '電腦';
function playHUD(W, H) {
  const S = G.play; if (G.ui) return; const y = 12, tc = S.st === 1 && S.T < 10 ? '#ff6a6a' : '#fff', tm = S.gold ? '決勝球' : String(Math.max(0, Math.ceil(S.T)));
  if (S.k === 'coin') { const m = Math.max(...S.A.map(a => a.n)), w = 150, x0 = W / 2 - (w * 4 + 36 + 88) / 2; S.A.forEach((a, i) => { const x = x0 + i * (w + 12) + (i > 1 ? 88 : 0); box(x, y, w, 60, 'rgba(36,28,52,.9)', 12); netFace(x + 31, y + 30, 23, 0, a.h, a.c); txt(a.n, x + 100, y + 23, 31, '#ffe14d'); txt(playName(a), x + 100, y + 47, 16, '#fff'); if (m && a.n === m) ds(icon('crownx'), x + 31, y - 1 + Math.sin(G.t * 5) * 2, 0.5); }); box(W / 2 - 40, y, 80, 60, '#51466e', 12); txt(tm, W / 2, y + 31, 36, tc); }
  else { box(W / 2 - 232, y, 464, 66, 'rgba(36,28,52,.9)', 12); for (const t of [0, 1]) { const s = t ? 1 : -1; S.A.filter(a => a.tm === t).forEach((a, i) => { const x = W / 2 + s * (200 - i * 54); X.globalAlpha = a.out ? 0.4 : 1; netFace(x, y + 27, 22, 0, a.h, a.c); X.globalAlpha = 1; txt(a.out ? '出局' : playName(a), x, y + 57, 15, a.out ? '#ff8a8a' : '#fff'); }); txt(S.sc[t], W / 2 + s * 78, y + 35, 44, PTC[t]); } txt(tm, W / 2, y + 34, S.gold ? 24 : 32, tc); }
  if (S.st === 0 && S.t > 0 && S.t < 3.4) { const n = Math.ceil(S.t); if (n < 4) txt(String(n), W / 2, H / 2 - 40, 110, '#ffe14d'); if (S.rd === 1 && !S.sc[0] && !S.sc[1]) { const L = PLAYG[S.k].s, w = Math.min(W - 40, 640), h = 26 + L.length * 31, v = H - h - 12; box(W / 2 - w / 2, v, w, h, 'rgba(36,28,52,.92)', 14); L.forEach((s, i) => txt(s, W / 2, v + 29 + i * 31, fitS(s, 23, w - 30), '#ffe9a8')); } }
  else if (S.go > G.t) txt('開始!', W / 2, H / 2 - 40, 80, '#6fe87a'); else if (S.st === 2 && S.msg) txt(S.msg[0], W / 2, H / 2 - 60, fitS(S.msg[0], 48, W - 60), S.msg[1]);
  if (S.st === 3) { const M = S.A.filter(a => a.p), all = S.W.length === 4, t = all ? '平手!大家都贏了' : S.k === 'coin' ? S.W.length > 1 ? '並列第一!' : playName(S.W[0]) === '你' ? '你贏了!' : playName(S.W[0]) + ' 贏了!' : PTN[S.W[0].tm] + '贏了!', w = Math.max(470, M.length * 150 + 60), x = W / 2 - w / 2, v = H / 2 - 120; box(x, v, w, 230, 'rgba(36,28,52,.95)', 18); txt(t, W / 2, v + 40, fitS(t, 40, w - 40), all || S.k === 'coin' ? '#ffe14d' : PTC[S.W[0].tm]); M.forEach((a, i) => { const u = W / 2 + (i - (M.length - 1) / 2) * 150; netFace(u, v + 112, 36, 0, a.h, a.c); if (a.win) ds(icon('crownx'), u, v + 68 + Math.sin(G.t * 5) * 2, 0.62); ds(icon('gold'), u - 32, v + 176, 0.5); txt('+' + a.rw, u - 10, v + 177, 24, '#ffe14d', 0); }); txt('馬上回到基地', W / 2, v + 211, 17, '#cfc6e6'); }
  if (!TOUCH && S.st < 3 && (S.st || S.rd > 1 || S.sc[0] || S.sc[1])) { const s = G.players.length > 1 && !NET ? '1P 按空白鍵・2P 按 Enter:' + PLAYG[S.k].b : '空白鍵:' + PLAYG[S.k].b, q = s + '  P 暫停'; txt(q, W / 2, H - 20, 19, '#fff'); }
}
function playPad(W, H) { // 手機:搖桿之外只要一個大按鈕
  TBTN = []; X.lineWidth = 3; X.strokeStyle = OUT; rr(X, 14, 14, 56, 56, 28, 'rgba(36,28,52,.88)'); X.fillStyle = '#fff'; X.fillRect(31, 30, 8, 24); X.fillRect(45, 30, 8, 24); TBTN.push({ x: 42, y: 42, r: 28, k: 'KeyP' });
  const S = G.play, a = S.A.find(a => a.p === ME6()), x = W - 104, y = H - 108, r = 68, k = S.k === 'dodge', b = a && a.ball, rd = a && (b || G.t > a.cd); X.globalAlpha = rd ? 1 : 0.55; X.lineWidth = 5; X.strokeStyle = rd ? b ? '#ff8a5a' : '#6fd6ff' : '#6b6480'; rr(X, x - r, y - r, r * 2, r * 2, r, 'rgba(74,58,104,.9)'); ds(icon(b ? 'atk' : 'dash'), x, y - 12, 1.25); txt(k ? b ? '丟球' : a && Math.hypot(a.mx, a.my) < 0.2 ? '接球' : '閃開' : '衝刺', x, y + r - 22, 23, '#fff'); X.globalAlpha = 1; TBTN.push({ x, y, r: r + 8, k: 'TDash' });
}
const ME6 = () => NET ? ME() : G.players[0];

// ---- 攤位和選單 ----
Object.assign(ART_P, { b_play: [220, 210, g => { rr(g, -78, -112, 10, 112, 2, '#a5672b'); rr(g, 68, -112, 10, 112, 2, '#a5672b'); rr(g, -82, -56, 164, 56, 4, '#5a86d8'); rr(g, -82, -62, 164, 12, 3, '#ffe9a8'); el(g, -46, -28, 17, 17, '#e8465a'); el(g, -51, -34, 5, 4, '#ffb0b0', 0); el(g, 0, -28, 17, 17, '#ffd12e'); el(g, 0, -28, 11, 11, '#ffe98a', 0); el(g, 46, -28, 17, 17, '#fff'); po(g, [46, -37, 54, -31, 51, -21, 41, -21, 38, -31], '#26233a', 0); for (let i = 0; i < 8; i++) po(g, [-96 + i * 24, -112, -80 + i * 20, -146, -60 + i * 20, -146, -72 + i * 24, -112, -78 + i * 24, -98, -90 + i * 24, -98], i % 2 ? '#fff6e0' : '#ff5a7a'); rr(g, -66, -186, 132, 44, 6, '#ff5a7a'); gt(g, '小遊戲', 0, -163, 28, '#fff'); }] });
P.play = () => {
  const a = G.arg || (G.arg = {}), e = UE, x0 = 40 - e, W = 1200 + e * 2, hs = NET ? NET.L.map(i => NET.sv[i].p[0]) : SV.p.slice(0, SV.coop ? 2 : 1), cl = NET ? NET.L.map(i => i) : [0, 1], n = hs.length, tm = a.tm || 0, T = playTeam(n, tm), cw = (W - 56 - 36) / 3; dim(); panel(x0, 46, W, 634, '小遊戲'); backBtn(x0 + W - 178, 82); txt('大家一樣快、一樣強,跟等級和裝備沒有關係。贏了有金幣!', x0 + 34, 108, fitS('大家一樣快、一樣強,跟等級和裝備沒有關係。贏了有金幣!', 22, W - 250), '#ffe9a8', 0);
  PLAYK.forEach((k, i) => { const g = PLAYG[k], x = x0 + 28 + i * (cw + 18), y = 142, c = x + cw / 2; btn('g' + k, x, y, cw, 390, '', () => { if (NET) netAsk('startPlay', [i, tm]); else startPlay(k, tm); }, { c: g.c, flat: 1 }); X.strokeStyle = OUT; X.lineWidth = 3; rr(X, x + 14, y + 14, cw - 28, 146, 10, k === 'soccer' ? '#7cc45a' : k === 'dodge' ? '#e0a868' : '#6a5a9a');
    const v = y + 92; if (k === 'coin') { for (const [q, r, s] of [[-120, -36, 0.7], [-70, 18, 0.9], [96, -40, 0.8], [128, 22, 0.7], [44, 34, 0.6], [-26, -46, 0.6]]) ds(icon('gold'), c + q, v - 6 + r, s); ds(heroSpr(hs[0], 1), c + 10, v + 48, 1.05); } else if (k === 'dodge') { ds(heroSpr(hs[0], 1), c - 92, v + 48, 1.05); ds(heroSpr(hs[1] || 'ninja', 2), c + 92, v + 48, -1.05, 1.05); X.lineWidth = 4; rr(X, c - 18, v - 30, 36, 36, 18, '#e8465a'); X.lineWidth = 3; X.fillStyle = '#ffb0b0'; X.fillRect(c - 9, v - 22, 9, 7); } else { ds(heroSpr(hs[0], 2), c - 74, v + 48, 1.05); ds(bspr('soccer'), c + 6, v + 34, 1.5); X.strokeStyle = '#fff'; X.lineWidth = 6; X.strokeRect(c + 78, v - 52, 66, 100); X.lineWidth = 2; for (let j = 1; j < 5; j++) { X.beginPath(); X.moveTo(c + 78 + j * 13, v - 52); X.lineTo(c + 78 + j * 13, v + 48); X.moveTo(c + 78, v - 52 + j * 20); X.lineTo(c + 144, v - 52 + j * 20); X.stroke(); } }
    X.strokeStyle = OUT; X.lineWidth = 3; txt(g.n, c, y + 192, 34, '#fff'); let h = y + 232; for (const s of g.s) { const q = para(s, c, h, 20, '#fff', cw - 36, 0.5, 1.3); h += (q > 4 ? q : 26 * Math.ceil(measure(s, 20) / (cw - 36))) + 8; } });
  if (n > 1) { txt('躲避球和足球的隊伍', x0 + 34, 604, 20, '#fff', 0); [0, 1].forEach(t => { const L = hs.map((h, i) => [h, i]).filter(([, i]) => T[i] === t), x = x0 + 300 + t * 250; box(x, 556, 232, 96, t ? '#24486e' : '#7a3a22'); txt(PTN[t], x + 34, 604, 20, PTC[t]); for (let j = 0; j < 2; j++) { const q = L[j]; if (q) netFace(x + 104 + j * 78, 598, 31, cl[q[1]] % 4, q[0], PTC[t]); else txt('電腦', x + 104 + j * 78, 600, 20, '#cfc6e6'); if (q) txt(NET ? HEROES[q[0]].n : q[1] + 1 + 'P', x + 104 + j * 78, 640, 15, '#fff'); } }); btn('tm', x0 + 820, 572, 190, 64, '換隊伍', () => { a.tm = (tm + 1) % (n > 2 ? 3 : 2); }, { size: 24, c: '#3f7ab8' }); } else txt('人不夠的位子由電腦補。開兩人同玩或連線,可以跟朋友一起比', 640, 604, 22, '#cfc6e6');
};
ACH.push(['play1', '一起玩吧', '玩 1 次小遊戲', s => s.stat.play, 1, 200], ['play20', '遊戲王', '贏 20 次小遊戲', s => s.stat.playw, 20, 3000]);
