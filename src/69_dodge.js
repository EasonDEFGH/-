// ---------- 閃避反擊:快被打中的那一瞬間衝刺 ----------
// p.dgA:這次衝刺「剛好閃過」算到什麼時候、p.dg0:從哪裡衝出來的、p.ctr:下一下重擊留到什麼時候
const DGW = 0.24, dgStart = p => { p.dgS = G.t; p.dgA = G.t + DGW; p.dg0 = { x: p.x, y: p.y, rl: p.rl, h: p.h, f: p.face }; };
const dgTele = (o, p) => p.dgA > G.t && p.dg0 && inTele(o, p.dg0) && dodged(p); // 衝出紅圈,紅圈才炸:也算
function dodged(p) {
  if (!(p.dgA > G.t) || p.dgN > G.t || p.gi || p.tf || p.down || G.scene !== 'run' || G.run.won) return; p.dgN = G.t + 1.1; p.ctr = G.t + 3; p.inv = Math.max(p.inv, 0.5); p.dgT = 3; p.dashCd = Math.min(p.dashCd, 0.55);
  const solo = G.players.length === 1 && !NET, x = p.x, y = p.y, o = p.dg0; if (solo) { slowAll(1); hitstop(0.13); } else p.fast = Math.max(p.fast || 0, 1.6); // 很多人一起玩:只有自己變快
  const T = SVS()[NET ? p.i : 0].tut; if (!T.dg) { T.dg = 1; if (!NET || p.i === NET.me) toast('剛好閃過!下一下攻擊變成重擊', '#ffe14d'); }
  const B = G.es.filter(b => !b.big && !b.nk && Math.hypot(b.x - x, b.y - y + 22) < 210).slice(0, 26); sfx('k_tstop', x); if (B.length) sfx('q_kniv', x);
  vfx(() => { const c = B.length ? ['#fff', '#9fe4ff', '#4aa8ff'] : ['#fff', '#ffe14d', '#ffb62e']; spk5(x, y - 26, 120, B.length ? 'ice' : 'gold'); shok(x, y, B.length ? 220 : 160, c, 0.26, 12); fxAdd({ k: 'dgsil', x: o.x, y: o.y, h: o.h, f: o.f, p, T: 0.55 }); });
  if (!B.length) return; const L = foes(x, y, 760, 10); B.forEach((b, i) => { b.life = 0; const bx = b.x, by = b.y, va = Math.atan2(-b.vy, -b.vx); vfx(() => fxAdd({ k: 'dgkn', x: bx, y: by, s: i, T: 0.3 + i * 0.018 })); later(0.3 + i * 0.018, () => { const e = L.filter(e => !e.dead)[i % Math.max(1, L.filter(e => !e.dead).length)], a = e ? Math.atan2(e.y - e.h * 0.4 - by, e.x - bx) : va; if (i % 4 === 0) sfx('w_knife', bx); shoot(p, bx, by, a, 900, { d: p.s.atk * 1.4, sp: 'knif', r: 14, sc: 0.85, life: 0.95, kb: 220, home: 7, hr: 420, lk: 1, pierce: 1, tc: ['#fff', '#6fd0ff', '#2f6be0'], on: (q, z) => vfx(() => spk5(q.x, q.y - q.h * 0.4, 52, 'ice', 0.2)) }); }); });
}
function dgHit(e, d, p) { // 重擊:這一下很痛,旁邊的也被掃到
  p.ctr = 0; const A = p.s.atk, x = e.x, y = e.y - e.h * 0.45, a = angTo(p, e), big = e.boss || e.elite; sfx('x_iai', x); sfx('b_smack', x); hitstop(0.12, 0.06); shake(9);
  vfx(() => { for (const [q, r, w] of [[a + 0.42, 330, 32], [a - 0.5, 300, 26]]) fxAdd({ k: 'bigcut', x, y, a: q, r, w, C: ['#ff9a1a', '#fff3a0'], T: 0.4 }); spk5(x, y, 190, 'gold'); shok(x, e.y, 210, ['#fff', '#ffe9a0', '#ff9a2a'], 0.42, 20); for (let i = 0; i < 22; i++) { const q = a + rand(-0.9, 0.9), v = rand(260, 660); part(x, y, Math.cos(q) * v, Math.sin(q) * v * 0.7, rand(0.3, 0.6), rand(6, 12), pick(['#fff', '#ffe14d', '#ff9a2a'])); } }); if (!e.fly) craterAt(x, e.y + 4, 62, 1);
  later(0.02, () => { eachNear(x, e.y, 135, q => { if (q !== e) hitEnemy(q, A * 2, p, { np: 1, a: angTo(e, q), kb: 420 }); }); if (!e.dead && !big && !e.still) { e.kx += Math.cos(a) * 620; e.ky += Math.sin(a) * 620; e.stunT = Math.max(e.stunT || 0, 0.7); } });
  return d * 1.4 + A * 4;
}
FX3.dgsil = (f, k) => { const s = tinted('dg' + f.h, heroSpr(f.h, 0), '#bfe8ff', 1), g = 1 + (1 - k) * 0.16; X.globalAlpha = Math.min(0.85, k * 1.3); ds(s, f.x, f.y, f.f * g, g); X.globalAlpha = 1; };
FX3.dgkn = (f, k) => { const t = f.T - f.t, u = Math.min(1, t / 0.08); ds(bspr('knif'), f.x, f.y, 0.85 * u, 0.85, t * 26 + f.s || 0.001); };
function dgAura(p, y) { // 重擊準備好了:武器旁邊有金色的閃光
  if (!(p.ctr > G.t) || p.down) return; const Z = rlZ(p), g = Math.min(1, (p.ctr - G.t) * 4), x = p.x + p.face * 20 * Z, v = y - 30 * Z; for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * TAU / 3, r = 20 + 5 * Math.sin(G.t * 9 + i * 2), s = (3 + 3 * Math.abs(Math.sin(G.t * 11 + i * 1.7))) * g, u = x + Math.cos(a) * r, w = v + Math.sin(a) * r * 0.8; prect(u - s * 1.6, w - 1.4, s * 3.2, 2.8, '#ffe14d'); prect(u - 1.4, w - s * 1.6, 2.8, s * 3.2, '#ffe14d'); prect(u - 2, w - 2, 4, 4, '#fff'); }
  if (D60 && chance(0.4)) part(x + rand(-14, 14), v + rand(-10, 20), 0, -90, 0.3, 6, pick(['#ffe14d', '#fff3a0', '#ffb62e']));
}
const slowTint = () => { const k = Math.min(1, ((G.fsT || 0) - G.t) * 4); if (k <= 0 || G.scene !== 'run') return; X.globalAlpha = 0.13 * k; X.fillStyle = '#5aa8ff'; X.fillRect(0, 0, VW, VH); X.globalAlpha = 1; };
