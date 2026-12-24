// ---------- 駭客大招:綠色光籠從天上關下來,怪物在裡面掙扎,最後一起炸開 ----------
const CGT = 2.8, CGC = ['#0c5a3e', '#3df090', '#d9ffe9'], CGR = ['#6a1030', '#ff4a6a', '#fff'];
const caged = e => e.cg && e.cg.t < e.cg.T;
function hackUlt(p, A) {
  const x = p.x, y = p.y, L = foes(x, y, 620, 80), C = []; G.es.length = 0; pfx('glitch', x, y - 30, 1.6); G.flash = 0.2; sfx('zap'); ringFx(x, y, 620, '#3df090', 0.5, 8);
  const z = zone({ x, y, r: 620, T: CGT + 0.1, k: 'cage', p, big: 760, C, up(z) { // 籠子落地、快炸開時往裡吸
    for (const c of C) { const e = c.e, t = z.t - c.d; if (e.dead || t < 0.24) continue; if (!c.l) { c.l = 1; if (!z.s) { z.s = 1; shake(7); sfx('door'); sfx('forge'); } burst(e.x, e.y, Q === FXL[0] ? 2 : 6, CGC, 200, 6, 0.3); }
      if (CGT - z.t < 0.55 && chance(Q === FXL[0] ? 0.1 : 0.3)) { const a = rand(0, TAU), r = c.w * 2.2; part(e.x + Math.cos(a) * r, e.y - e.h * 0.4 + Math.sin(a) * r, -Math.cos(a) * r * 4, -Math.sin(a) * r * 4, 0.22, 7, pick(['#fff', '#ff8aa0', '#3df090'])); } }
  }, dr(z) { drawCages(z, 0); } });
  L.forEach(e => { if (e.boss) { e.slowT = Math.max(e.slowT || 0, 4); fxAdd({ k: 'virus', e, T: CGT }); return; } e.stunT = Math.max(e.stunT || 0, CGT + 0.7); e.cg = z; C.push({ e, d: 0.06 + Math.hypot(e.x - x, e.y - y) / 620 * 0.3, w: Math.min(74, e.r + 16), h: e.h + 16, s: rand(0, 9), l: 0 }); });
  fxAdd({ k: 'cagef', z, x, y, T: CGT + 0.1 });
  later(CGT, () => { z.t = z.T; shake(16); hitstop(0.1, 0.05); G.flash = 0.25; sfx('boom'); let n = 0; for (const e of L.filter(e => !e.dead).sort((a, b) => dist(a, p) - dist(b, p))) { const h = e.h * 0.4; if (n < 10) boomX(e.x, e.y - h, 82, 'blue'); if (n < 6) pfx('glitch', e.x, e.y - 20, 0.9); if (n++ < 24 && !e.boss) fxAdd({ k: 'cages', x: e.x, y: e.y - h, r: Math.min(74, e.r + 16), T: 0.6, s: rand(0, 9) }); hitEnemy(e, A * 12.7, p, { np: 1, a: angTo(p, e), kb: 380 }); } const t = toughest(p, 620); if (t) { boomX(t.x, t.y - 26, 165, 'blue'); slamFx(t.x, t.y, 150, 'mint', { hv: 1 }); hitC(t.x, t.y, 120, A * 18, p, { kb: 420 }); } });
}
function arcL(x, y, w, d, a0, a1, c, q) { const P = [], N = a1 - a0 > 4 ? 22 : 8; for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N); P.push(x + Math.cos(a) * w, y + Math.sin(a) * d); } pline(P, c, q); }
function drawCages(z, front) { // front=0 畫怪物後面那一半,1 畫前面那一半
  const lo = Q === FXL[0], end = CGT - z.t; if (z.t >= z.T) return; X.globalAlpha = 1; wbuf(1, () => { for (const c of z.C) {
    const e = c.e, t = z.t - c.d; if (e.dead || Math.abs(e.x - G.cam.x) > VW || Math.abs(e.y - G.cam.y) > VH) continue;
    if (t < 0.1) { if (front && t > -0.16) { const k = clamp((t + 0.16) / 0.16, 0, 1), k0 = Math.max(0, k - 0.45), X0 = z.x, Y0 = z.y - 26, X1 = e.x, Y1 = e.y - e.h * 0.4; pline([lerp(X0, X1, k0), lerp(Y0, Y1, k0), lerp(X0, X1, k), lerp(Y0, Y1, k)], CGC[1], 1); prect(lerp(X0, X1, k) - 5, lerp(Y0, Y1, k) - 5, 10, 10, CGC[2]); } if (t < 0) continue; }
    const u = Math.min(1, t / 0.24), hot = end < 0.55 && Math.sin(end * 60) > -0.2, K = hot ? CGR : CGC, sc = end < 0.55 ? 1 - 0.16 * (1 - end / 0.55) : 1, rt = (t + c.s) % 0.6, x = e.x + (u === 1 && rt < 0.16 ? Math.sin(rt * 80) * 3 : 0), by = e.y + 5 - 260 * (1 - u * u), w = c.w * sc, d = w * 0.42, h = c.h * sc, ty = by - h, ap = ty - d * 1.15, a0 = front ? 0 : Math.PI, n = front ? 3 : 2;
    const bars = (q, col) => { for (let i = 0; i <= n; i++) { const a = a0 + (i + (front ? 0 : 0.5)) * Math.PI / n; if (!front && i === n) break; const bx = x + Math.cos(a) * w, s = Math.sin(a) * d; pline([bx, by + s, bx, ty + s, x + Math.cos(a) * w * 0.66, ty + s * 0.66 - d * 0.75, x, ap], col, q); } arcL(x, by, w, d, a0, a0 + Math.PI, col, q); arcL(x, ty, w, d, a0, a0 + Math.PI, col, q); };
    if (front) bars(3, K[0]); bars(1, front ? K[1] : hot ? '#b03050' : '#1f9c62'); if (!front) continue;
    if (u === 1 && !lo) arcL(x, lerp(by, ty, 0.5 + 0.46 * Math.sin(t * 5 + c.s)), w, d, 0, Math.PI, K[2], 1); if (u === 1 && t < 0.42) arcL(x, by, w * (1 + (t - 0.24) * 5), d * (1 + (t - 0.24) * 5), 0, TAU, CGC[2], 1); pel(x, ap - 3, 6, 6, K[2], K[0], 1);
  } });
}
FX3.cagef = f => drawCages(f.z, 1);
FX3.cages = (f, k) => { const t = (1 - k) * f.T; X.globalAlpha = 1; wbuf(Math.min(1, k * 3), () => { for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + hash(i, f.s) * 0.6, v = 190 + hash(i + 20, f.s) * 260, l = 10 + 16 * k, r = a + t * (6 + 9 * hash(i + 40, f.s)) * (i % 2 ? 1 : -1), x = f.x + Math.cos(a) * (f.r * 0.7 + v * t), y = f.y + Math.sin(a) * (f.r * 0.6 + v * t * 0.7) + 420 * t * t - 60 * t, c = Math.cos(r) * l, s = Math.sin(r) * l; pline([x - c, y - s, x + c, y + s], CGC[0], 3); pline([x - c, y - s, x + c, y + s], i % 3 ? CGC[1] : CGC[2], 1); } }); };
// 每把武器記住自己的名字,出聲時才知道要用哪一種聲音
for (const k in WPN) { WPN[k].sk = 'w_' + k; if (WPN[k].also) WPN[k].also.sk = 'w_' + k; } SMAP.w_sunf = SMAP.w_sunf2 = SMAP.w_o_florist;
