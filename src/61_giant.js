// ========== 山岳巨人:大招變身、第二條血、巨人的攻擊和四招技能 ==========
// ---------- 變身:小雷圍過來 → 安靜一下 → 大落雷 → 核爆 → 石頭飛回來拼成巨人 → 跺腳、大吼 ----------
const GPAL = { // 每一款外觀自己的雷和爆炸顏色:白、淡、中、濃、深
  base: ['#ffffff', '#fff3a0', '#ffc93c', '#ff8a2a', '#e04a1e'], sakura: ['#ffffff', '#ffe4f0', '#ffb4d4', '#ff78b0', '#d83c84'], maple: ['#ffffff', '#ffeaa0', '#ffb43a', '#f56a28', '#c23420'],
  snow: ['#ffffff', '#e6f8ff', '#a4e2ff', '#52b4f4', '#2c70d0'], crystal: ['#ffffff', '#ecdcff', '#c49aff', '#7e6cff', '#4a34b8'], candy: ['#ffffff', '#dcfff4', '#90efdc', '#ff8ec6', '#d0409a'] };
const gx = x => x * ART + WTX, gy = y => y * ART + WTY, gout = u => 1 - pw((1 - Math.max(0, Math.min(1, u))), 2.6);
let gDark = 0; // 地面多暗

// 落雷:一路折下來,外圈濃、中間淡、最裡面白;尾巴越來越細
function gBoltDraw(x0, y0, x1, y1, w, sd, P, n = 11, am = 1) {
  const R = i => hash(i, sd, 7) - 0.5, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, K = []; for (let i = 0; i <= n; i++) { const o = i && i < n ? R(i) * L * 0.15 * am : 0; K.push([x0 + dx * i / n + nx * o, y0 + dy * i / n + ny * o]); }
  for (const [c, k] of [[P[3], 1], [P[1], 0.62], [P[0], 0.34]]) { const l = [], r = []; for (let i = 0; i <= n; i++) { const h = w * k * (0.55 + Math.abs(R(i + 20)) * 0.9) * (i === n ? 0.5 : 1) / 2; l.push(gx(K[i][0] + nx * h), gy(K[i][1] + ny * h)); r.unshift(gx(K[i][0] - nx * h), gy(K[i][1] - ny * h)); } for (const v of r) l.push(v); ppoly(l, c); } return K;
}
FX3.gbolt = (f, k) => { // f.w 多粗、f.br 幾條分岔、f.y0 從哪裡劈下來
  const u = 1 - k, sd = f.s + (u * f.T / 0.05 | 0), a = u < 0.4 ? 1 : 1 - ease_((u - 0.4) / 0.6), w = f.w * a, P = f.P; if (w < 1.5) return;
  wbuf(1, () => { const r = f.w * 1.9 * (u < 0.12 ? 0.5 + u * 4 : a), cx = gx(f.x), cy = gy(f.y - 2);
    if (f.br > 2) for (const [ox, s] of [[-210, 31], [170, 57]]) gBoltDraw(f.x + ox, f.y0, f.x + ox * 0.08, f.y - 6, w * 0.34, sd + s, P, 12, 0.9);
    const K = gBoltDraw(f.x + f.lean, f.y0, f.x, f.y, w, sd, P, 11, 0.95); for (let i = 0; i < f.br; i++) { const [a0, b0] = K[2 + (i * 2 + (sd & 1)) % 8], s = i & 1 ? 1 : -1, l = f.w * (1.6 + hash(i, sd, 3) * 1.8); gBoltDraw(a0, b0, a0 + s * l, b0 + l * (0.5 + hash(i, sd, 5) * 0.5), w * 0.32, sd + i * 9, P, 5, 1.2); }
    for (const [c, q, m] of [[P[3], 1, 0.34], [P[1], 0.72, 0.38], [P[0], 0.46, 0.5]]) ppoly(starP(cx, cy, 11, r * q * ART, r * q * m * ART, f.s, f.s, 0.72), c); });
};
// 一團一團的雲:外框、暗、主色、亮,四種顏色疊起來,邊緣乾淨
const gSet = {}; const gCol = (P, h) => { const k = P[3] + (h < 0.26 ? 0 : h < 0.55 ? 1 : h < 0.95 ? 2 : 3); return gSet[k] || (gSet[k] = h < 0.26 ? [P[3], P[2], P[1], P[0]] : h < 0.55 ? [P[4], P[3], P[2], P[1]] : h < 0.95 ? [mixH(P[4], 0.12), mixH(P[3], 0.28), mixH(P[2], 0.35), mixH(P[1], 0.45)] : [mixH(P[3], 0.4), mixH(P[2], 0.5), mixH(P[1], 0.55), '#ffffff']); };
function gPuffs(L, P) { // L:[x, y, 半徑, 熱度]
  for (const [x, y, r] of L) if (r > 3) pel(x, y, r + 3.4, r * 0.94 + 3.4, OUTG); for (const [x, y, r, h] of L) if (r > 3) pel(x, y, r, r * 0.94, gCol(P, h)[1]); for (const [x, y, r, h] of L) if (r > 4) pel(x - r * 0.1, y - r * 0.15, r * 0.87, r * 0.79, gCol(P, h)[2]); for (const [x, y, r, h] of L) if (r > 7) pel(x - r * 0.24, y - r * 0.36, r * 0.5, r * 0.4, gCol(P, h)[3]);
}
let OUTG = '#7a2a18';
function gMush(z) { // 蕈狀雲:底下一圈往外推,中間往上衝,頂上兩邊一直往外翻;最後散成小朵消失
  const t = z.t, P = z.P, x = z.x, y = z.y0, up = gout(t / 1.15), die = ease_((t - 1.15) / 0.9), cy = y - 80 - 350 * up, Rx = 100 + 200 * up + 90 * die, Ry = 50 + 46 * up, gr = Math.min(1, t * 7), L = [], S = []; OUTG = t < 0.5 ? P[4] : mixH(P[4], Math.min(0.45, (t - 0.5) * 0.4));
  for (let i = 0; i < 13; i++) { const a = (i + hash(i, 3) * 0.6) * TAU / 13, d = 60 + 420 * gout(t / 1.1), r = 58 * pw(Math.max(0, 1 - t / 1.25), 0.7) * (0.75 + hash(i, 5) * 0.5) * gr; S.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.4 - r * 0.4, r, t + 0.3]); }
  if (t > 0.5) for (let i = 0; i < 17; i++) { const v = t - 0.5, a = (i + hash(i, 31) * 0.7) * TAU / 17, d = 90 + 560 * gout(v / 1.05), r = 74 * pw(Math.max(0, 1 - v / 1.1), 0.75) * (0.6 + hash(i, 33) * 0.6) * Math.min(1, v * 9); S.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.42 - r * 0.4, r, v * 1.1 + 0.12]); }
  for (let i = 0; i < 9; i++) { const q = (i / 9 + t * 0.6) % 1, w = (40 + 34 * Math.abs(q - 0.4) * 1.6) * gr * pw(1 - die, 0.8); L.push([x + Math.sin(q * 9 + t * 3) * 12, lerp(y - 4, cy + 26, q), w, t + 0.22 * (1 - q)]); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.6; L.push([x + Math.cos(a) * Rx * 0.34, cy + Math.sin(a) * Ry * 0.5 - 8, (60 + 34 * up) * gr * pw(1 - die, 0.75), t + hash(i, 7) * 0.12]); }
  for (const s of [-1, 1]) L.push([x + s * Rx * 0.52, cy - 4, (62 + 36 * up) * gr * pw(1 - die, 0.75), t + 0.05]); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 2.6, q = 1 - die; L.push([x + s * (Rx * 0.56 + Math.cos(a) * Rx * 0.42 + die * 70 * hash(i, s + 9)), cy + Math.sin(a) * Ry * 0.85 - die * 40 * hash(i, 4), (46 + 30 * up) * gr * (0.8 + hash(i, s + 5) * 0.4) * pw(q, 0.75), t + hash(i, s + 11) * 0.16]); }
  L.sort((a, b) => a[1] - b[1]); S.sort((a, b) => a[1] - b[1]);
  wbuf(1, () => { const cx = gx(x), c0 = gy(y - 40); if (t < 0.3) { const g = (0.82 + 0.18 * Math.min(1, t * 20)) * (1 - ease_((t - 0.13) / 0.17)); for (const [c, q, m] of [[P[3], 1, 0.46], [P[1], 0.84, 0.5], [P[0], 0.66, 0.56]]) ppoly(starP(cx, c0, 18, 680 * q * g * ART, 680 * q * m * g * ART, 0.2, 5, 0.78), c); }
    if (t > 0.5 && t < 0.86) { const g = Math.min(1, (t - 0.5) * 16) * (1 - ease_((t - 0.62) / 0.24)); for (const [c, q, m] of [[P[3], 1, 0.4], [P[1], 0.82, 0.44], [P[0], 0.6, 0.5]]) ppoly(starP(cx, gy(y - 14), 20, 470 * q * g * ART, 470 * q * m * g * ART, 0.4, 9, 0.5), c); } gPuffs(L, P); gPuffs(S, P);  });
}
function gRings(z) { // 貼著地面往外推的震波:核爆一次、後面更大的一次
  for (const [t0, R, w0, sd] of z.L) { const u = (z.t - t0) / 0.72; if (u <= 0 || u >= 1) continue; const r = (50 + R * gout(u)) * ART, w = w0 * pw(1 - u, 1.2), cx = gx(z.x), cy = gy(z.y), N = 44;
    wbuf(1, () => { for (const [c, m, d] of [[z.P[3], 1.7, 0.9], [z.P[1], 1.15, 0.55], [z.P[0], 0.62, 0]]) { const O = [], I = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU, h = hash(i % N, sd), h2 = hash(i % N, sd + 1), q = r * (1 + (h - 0.5) * 0.045) - w * d * 0.5, v = w * m * (0.35 + h2 * 0.95), C = Math.cos(a), S = Math.sin(a) * 0.46; O.push(cx + C * q, cy + S * q); I.push(cx + C * (q - v), cy + S * (q - v)); } for (let i = 0; i < N; i++) ppoly([O[i * 2], O[i * 2 + 1], O[i * 2 + 2], O[i * 2 + 3], I[i * 2 + 2], I[i * 2 + 3], I[i * 2], I[i * 2 + 1]], c); } }); }
}
FX3.groar = (f, k) => { // 吼聲:一圈一圈斷開的弧線往外推
  const u = 1 - k, r = (70 + f.r * gout(u)) * ART, w = 15 * pw(1 - u, 0.9), cx = gx(f.x), cy = gy(f.y), N = 9; if (w < 0.6) return;
  wbuf(1, () => { for (const [c, m, dr] of [[f.c, 1, 2.5], ['#ffffff', 0.62, 0]]) for (let i = 0; i < N; i++) { const a0 = (i + f.s) * TAU / N, L = TAU / N * (0.6 + hash(i, f.s * 10 | 0) * 0.25), P = [], q = (g, s) => { const a = a0 + L * g, h = r + dr + s * w * m * Math.sin(Math.PI * g) * 0.5; P.push(cx + Math.cos(a) * h, cy + Math.sin(a) * h * 0.92); }; for (let g = 0; g <= 8; g++) q(g / 8, 1); for (let g = 8; g >= 0; g--) q(g / 8, -1); ppoly(P, c); } });
};

// ---------- 飛出去的東西:碎石、被炸飛的怪物 ----------
const GFLY = [];
function gFlyTick(dt) { let j = 0; for (const o of GFLY) { o.t -= dt; if (o.t <= 0) continue; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.vz -= (o.g || 1500) * dt; o.rot += o.sp * dt; if (o.z < 0) { o.z = 0; if (o.mon) { continue; } o.vz = o.vz < -160 ? -o.vz * 0.34 : 0; o.vx *= 0.55; o.vy *= 0.55; o.sp *= 0.5; } GFLY[j++] = o; } GFLY.length = j; }
function gFlyDraw() { for (const o of GFLY) { const q = o.mon ? o.sc : o.t < 0.14 ? 0.5 : o.t < 0.28 ? Math.min(0.75, o.sc) : o.sc; ds(o.s, o.x, o.y - o.z, q, q, g8(o.rot)); } }
FX3.garc = (f, k) => { const u = 1 - k, a = f.r * ease_(u * 3.6), b = f.r * ease_((u - 0.32) / 0.68) * 0.96, j = f.s + (u * 15 | 0); if (a - b < 3) return; wbuf(1, () => { for (let i = 0; i < 7; i++) { const g = (i + hash(i, f.s) * 0.7) * TAU / 7, L = 0.7 + hash(i, f.s + 3) * 0.5, P = []; for (let n = 0; n < 6; n++) { const d = lerp(b, a, n / 5) * L, z = (hash(i * 7 + n, j) - 0.5) * (n ? 20 : 8); P.push(f.x + Math.cos(g) * d - Math.sin(g) * z, f.y + (Math.sin(g) * d + Math.cos(g) * z) * 0.55); } for (const [m, c] of [[2.3, f.P[3]], [1.4, f.P[1]], [0.7, f.P[0]]]) ribbon(P, q => Math.max(0.3, m * Math.sin(Math.PI * (0.12 + q * 0.88)) * (0.4 + 0.6 * k)), c); } }); };
FX3.gdust = (f, k) => { const u = 1 - k, d = f.r * (0.45 + 0.85 * gout(u)), L = []; for (let i = 0; i < f.n; i++) { const a = (i + hash(i, f.s) * 0.7) * TAU / f.n, r = f.r * 0.42 * (0.65 + hash(i, f.s, 2) * 0.6) * pw(1 - u, 0.7); L.push([f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * f.q - u * 14, r, 2]); } L.sort((a, b) => a[1] - b[1]); OUTG = mixH(f.P[3], 0.35); wbuf(1, () => gPuffs(L, f.P)); };
const gRocks = (p, n, box, v, up) => vfx(() => { for (let i = 0; i < n; i++) { const x = rand(box[0], box[2]) * GSC, z = -rand(box[1], box[3]) * GSC, a = Math.atan2(rand(-1, 1), x || 1); if (GFLY.length > 150) return; GFLY.push({ s: grock(p.gk, randi(0, 7)), x: p.x + x, y: p.y + rand(-26, 34), z: Math.max(4, z), vx: x * rand(0.4, 1.5) + rand(-v, v), vy: rand(-60, 60), vz: rand(-40, up), rot: rand(0, 6), sp: rand(-7, 7), sc: pick([0.75, 1, 1, 1.5]), t: rand(0.95, 1.5) }); } });
// ---------- 聲音:變身的每一段都跟動畫對好時間,所以快慢固定不飄 ----------
const GSP = []; // 正在播的
// ---------- 變身的聲音:每一段都跟動畫對好時間,所以快慢固定不飄 ----------
function gply(n, v, dl = 0, rv = 0) { const B = SNB[n]; if (!B || !AC || VOL.mute) return; const s = AC.createBufferSource(), g = AC.createGain(), o = { s, g, n }; s.buffer = B.b; g.gain.value = v; s.connect(g); g.connect(sfxGain); if (rv && sndVerb) { const q = AC.createGain(); q.gain.value = rv; g.connect(q); q.connect(sndVerb); } s.start(AC.currentTime + dl, B.o); GSP.push(o); s.onended = () => { const i = GSP.indexOf(o); if (i >= 0) GSP.splice(i, 1); }; }
function gHush(t = 0.1) { if (AC) for (const o of GSP) { o.g.gain.setTargetAtTime(0, AC.currentTime, t / 3); try { o.s.stop(AC.currentTime + t * 2); } catch (e) { } } }
const GVOL = { chg: 0.8, bolt: 1, nuke: 0.8, asm: 0.62, step: 0.27, stomp: 0.85, roar: 0.86, brk: 0.95 };
function gSay(k, i = 0) { // 變身時(i=1)雷響完先安靜一瞬間,核爆才會更重
  if (k === 'chg') gply('tch', GVOL.chg); else if (k === 'bolt') { gply('tlt', GVOL.bolt, 0, i ? 0 : 0.1); const o = GSP[GSP.length - 1]; if (i && o && o.n === 'tlt') { const g = o.g.gain, t = AC.currentTime; g.setTargetAtTime(0, t + 0.11, 0.018); g.setTargetAtTime(GVOL.bolt * 0.7, t + 0.5, 0.2); } } else if (k === 'nuke') gply('tnk', GVOL.nuke); else if (k === 'asm') gply('tas', GVOL.asm); else if (k === 'step') gply(i ? 'ts2' : 'ts1', GVOL.step); else if (k === 'stomp') gply('ts1', i ? 0.5 : GVOL.stomp); else if (k === 'roar') gply('tro', GVOL.roar, 0, 0.16); else if (k === 'brk') gply('tbk', GVOL.brk);
  else if (AC && SNB.lt1) { SX.v = 1; SX.x = i % 2 ? 0.35 : -0.35; if (k === 'zap') ply(any(LT), 0.2 + i * 0.04, 1.2, 0, 0.05); else if (k === 'hop') { SX.x = 0; ply('whm1', 0.45, 1.25); ply(any(HT), 0.25, 0.9, 0.02); } }
}
const gHit = (k, x) => { if (!AC || !SNB.rk1) return; SX.v = 0.6; SX.x = 0; // 巨人的攻擊:清脆的石頭聲;會一直聽到,所以比變身小聲很多
  if (k === 'pound') { ply(any('ts1 ts2'), 0.3, 1.15); ply(any('crk1 crk2'), 0.3, 1.1, 0.02); } else if (k === 'spk') { SX.x = x || 0; ply(any('rk1 rk2'), 0.2, 1.25); } else if (k === 'arm') ply('whb', 0.34, 0.8); else if (k === 'sweep') { ply('whx', 0.6, 0.85); ply('rsr', 0.4, 0.9, 0.05); ply(any('crk1 crk2'), 0.3, 0.9, 0.12); }
  else if (k === 'heave') { ply('ts1', 0.62); ply('crk1', 0.42, 0.85, 0.02); ply('roll', 0.5, 0.8, 0.1); } else if (k === 'burst') { SX.x = x || 0; ply(any('rk1 rk2'), 0.42, 0.85); ply('bmS1', 0.26, 0.9); } else if (k === 'leap') { ply('ts2', 0.4, 0.9); ply('whx', 0.6, 0.7, 0.03); } else if (k === 'fall') ply('jet', 0.3, 0.7); else if (k === 'land') { ply('ts1', 0.95, 0.85); ply('bmL', 0.55, 0.85); ply('crk2', 0.5, 0.75, 0.04); ply('rk1', 0.4, 0.7, 0.16); } else if (k === 'hurt') ply(any('rk1 rk2'), 0.3, 1.1); };
SMAP.g_mount = { hit: 'h_heavy', crate: 'b_rock', boom: 'b_rock', die: 'die' };

// ---------- 打敵人 ----------
const GDM = 1.45, GPV = { armL: [-214, -400], armR: [214, -400] }; // GDM:所有傷害一起調;GPV:手臂轉動的中心(肩膀)
const gBig = p => !!(p.gi || p.tf && (p.tf.big || p.tf.k === 'out' && p.tf.t < 0.95)), gFight = () => G.en.length > 0 || G.spawns.length > 0;
const gAtk = p => p.s.atk * (1 + (p.pas && p.pas.ult || 0) * 0.15) * (1 + p.s.ultd / 100) * (1 + 0.04 * gLv('gn_atk')) * GDM, gCdOf = (p, k) => GSK[k].cd * (1 - 0.04 * gLv('gn_cd')) * (1 - Math.min(50, p.s.cdr) / 100);
const gState = () => ({ t: rand(0, 9), w: 0, wk: 0, st: -1, ro: -1, at: -1, av: 1, ai: 0, aa: 0, sw: -1, si: 0, rk: -1, ra: 0, jp: -1, ht: 0, sm: 0, ask: -9, ext: 0, wait: 0, q: null });
function gFling(e, a, v) { // 被打倒的怪物整隻飛出去
  if (GFLY.length > 110) return; GFLY.push({ mon: 1, s: foeS0(e), x: e.x, y: e.y, z: 6 + (e.z || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4, vz: rand(480, 720), rot: 0, sp: (Math.cos(a) > 0 ? 1 : -1) * rand(9, 14), sc: e.sc, g: 900, t: 1.5 });
}
// 範圍傷害。o:{kb 擊退, stun 暈多久, fall 越遠越輕, set 打過的不再打, f 篩選, a 固定方向, pw 打倒時飛多快}
function gHitArea(p, x, y, R, m, o = {}) {
  const A = gAtk(p) * m; for (const e of G.en.slice()) {
    if (e.dead || e.under) continue; const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy * 1.2); if (d > R + e.r || o.set && o.set.has(e) || o.f && !o.f(e, dx, dy)) continue; if (o.set) o.set.add(e);
    const a = o.a != null ? o.a : Math.atan2(dy, dx || 0.01); hitEnemy(e, A * (o.fall ? 1 - 0.45 * Math.min(1, d / R) : 1), p, { np: 1, a, kb: o.kb || 0, stun: o.stun }); if (e.dead && !e.boss) gFling(e, a, (o.pw || 560) * rand(0.8, 1.2));
  } hitProps(x, y, R * 0.75, p);
}
function gHurt(p, d, src) { // 巨人挨打:扣的是第二條血,人的血不會少
  d = Math.max(1, d * 60 / (60 + Math.max(0, p.s.def)) * treeHurt(src) * (1 - Math.min(65, p.s.red) / 100)) * (1 - 0.04 * gLv('gn_skin')); d = Math.min(d, p.gmhp * 0.2);
  p.ghp -= d; p.focT = 0; p.inv = 0.3; p.gs.ht = 0.12; num(p.x + rand(-70, 70), p.y - rand(210, 290), '-' + fmt(d), '#ffb02e', 1); gHit('hurt'); gRocks(p, 2, [-150, -420, 150, -220], 90, 160); if (p.ghp <= 0) { p.ghp = 0; gOut(p); } return true;
}
const gOnKill = p => { const l = gLv('gn_kill'), s = p.gs; if (!l || !p.gi || p.tf || s.ext >= 5) return; const v = Math.min(5 - s.ext, l * 0.03); s.ext += v; p.gtm = Math.min(p.gtmx + 5, p.gtm + v); };

// ---------- 巨人的姿勢(l 腳、b 身體、h 頭、a 手 [左右, 上下, 轉幾度]、s 肩膀、z 離地多高) ----------
const GPOSE = () => ({ l: [0, 0], b: 0, bx: 0, h: 0, a: [[0, 0, 0], [0, 0, 0]], s: 0, ro: 0, z: 0 });
function gPose(p) {
  const s = p.gs, o = GPOSE(), t = s.t, B = Math.sin(t * 2.1); o.b = B * 3.4; o.s = Math.sin(t * 2.1 + 0.3) * 4; o.h = Math.sin(t * 2.1 + 0.5) * 5; for (const i of [0, 1]) o.a[i][1] = Math.sin(t * 2.1 + 0.9) * 7;
  if (s.w > 0) { const q = Math.sin(s.wk * Math.PI), i = Math.floor(s.wk) % 2; o.l[i] = -34 * q * s.w; o.b -= 9 * q * s.w; o.bx = (i ? -6 : 6) * q * s.w; o.a[i][1] += 16 * q * s.w; o.a[1 - i][1] -= 18 * q * s.w; }
  if (s.st >= 0) { const q = s.st; if (q < 0.3) { const u = gout(q / 0.26); o.l[1] = -84 * u; o.b -= 14 * u; o.a[0][1] -= 46 * u; o.a[1][1] -= 46 * u; o.h -= 10 * u; } else { const u = Math.exp(-(q - 0.3) * 9); o.b += 13 * u; o.h += 20 * u; o.s += 14 * u; o.a[0][1] += 22 * u; o.a[1][1] += 22 * u; } }
  if (s.ro >= 0) { const q = s.ro, i = q < 0.24 ? 0 : Math.min(1, (q - 0.24) / 0.09) * (1 - ease_((q - 2.35) / 0.3)), n = q < 0.24 ? gout(q / 0.24) : Math.max(0, 1 - (q - 0.24) * 9); o.h += 16 * n - 38 * i + (i > 0.5 ? (Math.floor(q * 28) % 2 ? 3 : -2) : 0); o.b += 7 * n - 5 * i; o.s += 6 * n - 12 * i; for (const k of [0, 1]) { o.a[k][0] += (k ? 1 : -1) * (24 * i - 8 * n); o.a[k][1] += 10 * n - 34 * i; } o.ro = i > 0.4 ? 1 : 0; }
  const arm = (i, r, dy) => { o.a[i][2] += r * (i ? -1 : 1); o.a[i][1] += dy; };
  if (s.at >= 0) { const q = s.at, i = s.ai, u = q < 0.15 ? gout(q / 0.15) : q < 0.21 ? 1 - pw((q - 0.15) / 0.06, 2) : 0, d = q < 0.21 ? 0 : Math.exp(-(q - 0.21) * 10); arm(i, 2.5 * u, 44 * d - 22 * u); o.b += 19 * d - 13 * u; o.bx += (i ? 1 : -1) * (17 * d - 15 * u); o.h += 15 * d - 5 * u; o.s += 8 * d - 6 * u; o.a[1 - i][1] += 12 * d - 8 * u; }
  if (s.sw >= 0) { const q = s.sw, k = s.sb, L = 1.75, M = -1.3, r = q < 0.2 ? L * gout(q / 0.2) : q < 0.38 ? lerp(L, M, ease_((q - 0.2) / 0.18)) : !k ? M * (1 - ease_((q - 0.46) / 0.24)) : q < 0.5 ? M : q < 0.68 ? lerp(M, L, ease_((q - 0.5) / 0.18)) : L * (1 - ease_((q - 0.74) / 0.24)), n = q < 0.2 ? -1 : q < 0.38 || k && q < 0.68 ? 1 : 0; arm(s.si, r, 0); s.lean = (s.lean || 0) + (n - (s.lean || 0)) * (1 - pw(0.75, clamp((G.t - (s.lt || 0)) * 60, 0, 6))); s.lt = G.t; /* 照時間慢慢轉過去,不管螢幕一秒畫幾格 */ o.bx += (s.si ? -1 : 1) * 24 * s.lean; o.b += 9 * Math.abs(s.lean); o.h += 5 * Math.abs(s.lean); }
  if (s.rk >= 0) { const q = s.rk, u = q < 0.26 ? gout(q / 0.24) : q < 0.36 ? 1 - pw((q - 0.26) / 0.1, 2.4) : 0, d = q < 0.36 ? 0 : Math.exp(-(q - 0.36) * 8); for (const i of [0, 1]) arm(i, 2.55 * u, 56 * d - 30 * u); o.b += 16 * d - 12 * u; o.h += 20 * d - 12 * u; o.s += 10 * d - 10 * u; }
  if (s.jp >= 0) { const q = s.jp, u = q < 0.22 ? gout(q / 0.2) : 0, d = q < 1 ? 0 : Math.exp(-(q - 1) * 7); o.z = q < 0.22 ? 0 : q < 0.5 ? 1150 * pw((q - 0.22) / 0.28, 1.6) : q < 0.85 ? 1e5 : q < 1 ? 1150 * (1 - (q - 0.85) / 0.15) : 0; if (q >= 0.22 && q < 1) { for (const i of [0, 1]) arm(i, q < 0.5 ? 0.5 : 1.9, 0); o.l[0] += q < 0.5 ? 14 : -26; o.l[1] += q < 0.5 ? 14 : -10; } o.b += 34 * u + 30 * d; o.h += 22 * u + 30 * d; o.s += 18 * u + 20 * d; for (const i of [0, 1]) arm(i, 0.55 * u + 0.3 * d, 20 * u + 26 * d); }
  return o;
}
function gDraw(p, sh, vis, hot) { // vis(名字):這一塊拼好多久了(沒拼好回傳負的);hot:整隻發亮
  const o = gPose(p), k = p.gk, x = p.x, y = p.y, P = GPAL[k], at = (n, dx, dy, r) => {
    const t = vis ? vis(n === 'roar' ? 'head' : n) : 9; if (t < 0) return; let s = gpart(k, n), d = t < 0.1 ? -20 * pw(1 - t / 0.1, 2) : t < 0.2 ? 3 * (1 - (t - 0.1) / 0.1) : 0; if (t < 0.075) s = tinted('gh1' + k + n, s, P[1], 0.94); else if (t < 0.19) s = tinted('gh2' + k + n, s, P[2], 0.5); else if (hot) s = tinted('gh3' + k + n, s, P[1], 0.3);
    const j = r ? Math.round(r / TAU * ROT) : 0; if (j) { const a = j * TAU / ROT, [u, v] = GPV[n], c = Math.cos(a), q = Math.sin(a); ds(s, x + (dx + u - c * u + q * v) * GSC, y + (dy + d + v - q * u - c * v) * GSC - o.z, GSC, GSC, a); } else ds(s, x + dx * GSC, y + (dy + d) * GSC - o.z, GSC);
  };
  const V = vis ? Math.max(vis('legL'), vis('legR')) : 9; if (V > 0) { const q = o.z > 9e4 ? 0.35 : 1 - Math.min(0.65, o.z / 1500); X.globalAlpha = 0.8 * q; ds(sh, x, y, 7.4 * q, 5 * q); X.globalAlpha = 1; } if (o.z > 9e4) return o;
  at('legL', 0, o.l[0]); at('legR', 0, o.l[1]); at('body', o.bx, o.b); at('armL', o.bx + o.a[0][0], o.b + o.a[0][1], o.a[0][2]); at('armR', o.bx + o.a[1][0], o.b + o.a[1][1], o.a[1][2]); at('shL', o.bx + o.a[0][0] * 0.4, o.b + o.s); at('shR', o.bx + o.a[1][0] * 0.4, o.b + o.s); at(o.ro ? 'roar' : 'head', o.bx, o.b + o.h); at('scarf', o.bx, o.b + o.s * 0.6);
  if (!vis || vis('head') > 0.3) for (let i = 0; i < 12; i++) { const [a, b] = GAIR[i], t = p.gs.t * (0.5 + (i % 3) * 0.12) + i * 1.7; ds(gbit(k, i % 4), x + (a + Math.sin(t) * 26) * GSC, y + (b + Math.cos(t * 0.8) * 20) * GSC - o.z, GSC); }
  return o;
}
const GAIR = [[-300, -520], [-120, -650], [140, -640], [300, -540], [-340, -330], [350, -330], [-370, -200], [372, -190], [-250, -30], [250, -30], [-190, -600], [210, -600]];

// ---------- 時間表 ----------
const GT = { bolt: 0.82, nuke: 1.02, asm: 1.46, stomp: 3.02, roar: 3.42, end: 3.42 }, GLAND = { legL: 0.28, legR: 0.42, body: 0.54, armL: 0.81, armR: 0.84, shL: 1.0, shR: 1.03, head: 1.13, scarf: 1.15 };
const GRKN = { legL: 5, legR: 5, body: 13, armL: 7, armR: 7, shL: 5, shR: 5, head: 9 };
function gBolt(p, big) { const P = GPAL[p.gk], y0 = G.cam.y - VH / 2 / G.cam.z - 40; if (big) { fxAdd({ k: 'gbolt', x: p.x, y: p.y, y0, lean: -60, w: 78, br: 6, P, s: randi(1, 90), T: 0.34 }); fxAdd({ k: 'garc', x: p.x, y: p.y + 2, r: 330, T: 0.6, s: randi(0, 99), P }); G.flash = 0.16; shake(12); } }
function gNuke(p) { const P = GPAL[p.gk]; zone({ x: p.x, y: p.y, r: 0, T: 1.35, k: 'gring', big: 1400, P, L: [[0, 760, 15, 3], [0.56, 900, 22, 8]], up() { }, dr: gRings }); zone({ x: p.x, y: p.y - 14, y0: p.y, r: 0, T: 2.15, k: 'gmush', tall: 1, big: 1400, P, up() { }, dr: gMush }); G.flash = 0.36; hitstop(0.09, 0.08); shake(18); for (let i = 0; i < 40; i++) { const a = rand(0, TAU), v = rand(300, 1100); part(p.x, p.y - 40, Math.cos(a) * v, Math.sin(a) * v * 0.6 - rand(0, 500), rand(0.4, 0.9), rand(7, 15), P[1 + i % 3], 0, 700); } }
function gAsm(f) { // 被炸到空中的石頭,一塊一塊飛回來
  f.rk = []; for (const n in GRKN) { const [x0, y0, x1, y1] = GPART[n], c = Q === FXL[0] ? 0.5 : 1; for (let i = Math.ceil(GRKN[n] * c); i--;) { const a = rand(0, TAU), R = rand(230, 470); f.rk.push({ i: randi(0, 7), hx: Math.cos(a) * R, hy: -rand(30, 560) + Math.sin(a) * 40, tx: rand(x0 + 20, x1 - 20) * GSC, ty: rand(y0 + 20, y1 - 10) * GSC, t1: GLAND[n] - rand(0, 0.07), sc: pick(GRS), r: rand(0, 6), sp: rand(-5, 5) }); } }
}
function gRkDraw(p, f, t) { const P = GPAL[p.gk], tn = GT.nuke - GT.asm; for (const r of f.rk) { if (t > r.t1 || t - tn < 0.15) continue; const T0 = r.t1 - 0.3, o = gout((t - tn - 0.09) / 0.42), hx = r.hx * o, hy = lerp(-60, r.hy, o) + Math.sin(t * 5 + r.r) * 5; let x = hx, y = hy; if (t > T0) { const u = pw((t - T0) / 0.3, 2.4); x = lerp(hx, r.tx, u); y = lerp(hy, r.ty, u); if (u > 0.05) { const dx = r.tx - hx, dy = r.ty - hy, d = Math.hypot(dx, dy) || 1, l = Math.min(110, d * u * 0.7), nx = -dy / d * 9 * r.sc, ny = dx / d * 9 * r.sc; wPix(); ppoly([gx(p.x + x + nx), gy(p.y + y + ny), gx(p.x + x - dx / d * l), gy(p.y + y - dy / d * l), gx(p.x + x - nx), gy(p.y + y - ny)], P[2]); wBase(); } } ds(grock(p.gk, r.i), p.x + x, p.y + y, r.sc, r.sc, g8(r.r + t * r.sp)); } }
const gEye = p => { const P = GPAL[p.gk]; for (const k of [-1, 1]) fxAdd({ k: 'geye', o: p, dx: k * 40 * GSC, dy: -512 * GSC, c: GLOOK[p.gk][1].eye, T: 0.42 }); };
FX3.geye = (f, k) => { const g = Math.sin(Math.min(1, (1 - k) * 1.6) * Math.PI * 0.9 + 0.1) * 74, cx = gx(f.o.x + f.dx), cy = gy(f.o.y + f.dy); if (g < 4) return; wPix(); for (const [c, q] of [[f.c, 1], ['#ffffff', 0.62]]) { ppoly([cx - g * q * ART, cy, cx, cy - g * q * 0.13 * ART, cx + g * q * ART, cy, cx, cy + g * q * 0.13 * ART], c); ppoly([cx, cy - g * q * 0.62 * ART, cx + g * q * 0.1 * ART, cy, cx, cy + g * q * 0.62 * ART, cx - g * q * 0.1 * ART, cy], c); } wBase(); };
const gLand = (p, n) => { const [x0, y0, x1, y1] = GPART[n], cx = p.x + (x0 + x1) / 2 * GSC, cy = p.y + (n.startsWith('leg') ? 0 : (y0 + y1) / 2 * GSC); shake(n === 'body' || n === 'head' ? 10 : 5); const leg = n.startsWith('leg'); fxAdd({ k: 'gdust', x: cx, y: cy + (leg ? 6 : 0), r: n === 'body' ? 150 : leg ? 74 : 84, q: leg ? 0.4 : 0.85, n: n === 'body' ? 11 : 7, P: GPAL[p.gk], T: 0.46, s: randi(0, 99) }); burst(cx, cy, 8, GPAL[p.gk], 420, 9, 0.4, 0, 500); };
const gCh = [[0.05, 252, 0.5], [0.17, 214, 2.7], [0.28, 178, 4.9], [0.37, 140, 1.4], [0.44, 104, 3.6], [0.5, 70, 5.6]]; // 小雷:什麼時候、離多遠、哪個方向
const GEV = { // 每一段動畫什麼時間發生什麼事
  in: [[0, () => { gSay('chg'); }], ...gCh.map(([t, r, a], i) => [t, p => { const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.55, P = GPAL[p.gk]; fxAdd({ k: 'gbolt', x, y, y0: G.cam.y - VH / 2 / G.cam.z - 40, lean: rand(-90, 90), w: 17 + i * 2, br: 2, P, s: randi(1, 90), T: 0.2 }); fxAdd({ k: 'garc', x, y: y + 2, r: 80, T: 0.4, s: randi(0, 99), P }); burst(x, y - 4, 5, P, 300, 7, 0.35, 0, 500); if (i < 4) gSay('zap', i); gHitArea(p, x, y, 95, 1.6, { stun: 0.6 }); }]),
    [GT.bolt, p => { gSay('bolt', 1); gBolt(p, 1); gHitArea(p, p.x, p.y, 200, 5, { stun: 1 }); }], [GT.nuke, (p, f) => { gSay('nuke'); gNuke(p); gAsm(f); f.big = 1; G.es.length = 0; gHitArea(p, p.x, p.y, 600, 15, { fall: 1, kb: 900, pw: 950 }); }], [GT.nuke + 0.56, p => { shake(18); gHitArea(p, p.x, p.y, 800, 5, { kb: 600, pw: 900 }); }], [GT.asm, () => gSay('asm')], ...Object.keys(GRKN).map(n => [GT.asm + GLAND[n], p => gLand(p, n)]),
    [GT.asm + GLAND.head, p => { shake(15); gRing(p, p.x, p.y, 330, 10); }], [GT.asm + 1.3, p => gEye(p)], [GT.stomp - 0.3, p => { p.gs.st = 0; p.gs.sm = 0; }], [GT.roar - 0.02, p => { p.gs.ro = 0; gSay('roar'); const l = gLv('gn_roar'); if (l) for (const e of G.en) if (!e.boss && !e.still && !e.under && Math.hypot(e.x - p.x, e.y - p.y) < 720) e.stunT = Math.max(e.stunT || 0, 0.5 + l * 0.5); }]],
  out: [[0, () => { gHush(0.12); gSay('brk'); shake(7); }], ...[['head', 0.3], ['scarf', 0.32], ['shL', 0.46], ['shR', 0.52], ['armL', 0.64], ['armR', 0.7], ['body', 0.86], ['legL', 1.04], ['legR', 1.08]].map(([n, t]) => [t, (p, f) => { f.br[n] = 1; if (!GRKN[n]) return; gRocks(p, GRKN[n] * (Q === FXL[0] ? 1 : 2), GPART[n], 130, 260); shake(n === 'body' ? 9 : 5); const [x0, y0, x1, y1] = GPART[n]; fxAdd({ k: 'gdust', x: p.x + (x0 + x1) / 2 * GSC, y: p.y + (y0 + y1) / 2 * GSC, r: n === 'body' ? 170 : 96, q: 0.85, n: n === 'body' ? 12 : 8, P: GPAL[p.gk], T: 0.55, s: randi(0, 99) }); const l = gLv('gn_fall'); if (l) gHitArea(p, p.x + (x0 + x1) / 2 * GSC, p.y, 230, l * 0.625, { kb: 260 }); }]),
    [0.9, (p, f) => { f.hop = 1; }], [1.42, p => { fxAdd({ k: 'puff', x: p.x, y: p.y + 18, sc: 0.9, T: 0.4, s: 3 }); gSay('hop'); }]],
};
const GLEN = { in: GT.end, out: 1.5 };
function gStart(p, k) { // 開始變身(in)或變回人(out)
  if (k === 'in') { p.gk = gLookOf(GHERO[p.h]); p.gs = gState(); p.gcd = {}; p.gat = 0.4; p.gmhp = p.ghp = p.s.hp * 2.6 * (1 + 0.12 * gLv('gn_hp')); p.gtmx = p.gtm = 12 + gLv('gn_time'); p.gi = 0; }
  p.hold = null; p.dashT = p.air = 0; p.tf = { k, t: 0, i: 0, ev: GEV[k].slice().sort((a, b) => a[0] - b[0]), rk: [], br: {} }; const s = p.gs; for (const q of ['st', 'ro', 'at', 'sw', 'rk', 'jp']) s[q] = -1; s.w = 0; s.q = null;
}
function gOut(p) { if (p.gi && !p.tf) gStart(p, 'out'); }
function gBack(p) { // 變回人:站到不會卡住的地方,一小段時間打不到
  p.gi = 0; p.tf = null; for (let i = 0; i < 14; i++) if (!moveEnt(p, 0.01, 0, p.r)) break; p.inv = Math.max(p.inv, 2); p.cd = 0.2; const l = gLv('gn_heal'); if (l && !p.down) heal(p, p.s.hp * 0.08 * l);
}
function gTick(p, dt) { // 動作的時間往前走
  const s = p.gs, f = p.tf; s.t += dt; if (s.ht > 0) s.ht -= dt;
  if (s.st >= 0) { const o = s.st; s.st += dt; if (o < 0.3 && s.st >= 0.3) gStomp(p, s.sm); if (s.st > 0.75) s.st = -1; }
  if (s.ro >= 0) { const o = s.ro; s.ro += dt; if (s.ro < 2.2 && s.ro > 0.26 && Math.floor((s.ro - 0.26) / 0.24) !== Math.floor((o - 0.26) / 0.24)) gShout(p); if (s.ro > 2.7) s.ro = -1; }
  if (s.at >= 0) { const o = s.at; s.at += dt * s.av; if (o < 0.21 && s.at >= 0.21) gPound(p); if (s.at > 0.52) s.at = -1; }
  if (s.sw >= 0) { const o = s.sw; s.sw += dt; for (const [t, b] of s.sb ? [[0.21, 0], [0.51, 1]] : [[0.21, 0]]) if (o < t && s.sw >= t) gSweep(p, b); if (s.sw > (s.sb ? 1 : 0.72)) { s.sw = -1; s.lean = 0; } }
  if (s.rk >= 0) { const o = s.rk; s.rk += dt; if (o < 0.36 && s.rk >= 0.36) gThrow(p); if (s.rk > 0.75) s.rk = -1; }
  if (s.jp >= 0) gLeap(p, dt);
  if (p.gi && !f && (p.ghp < p.gmhp * 0.35 || p.gtm < 3) && chance(dt * 7)) gRocks(p, 1, [-170, -430, 170, -200], 40, 60); // 快撐不住了:身上一直掉小石頭
  if (f) { f.t += dt; while (f.i < f.ev.length && f.ev[f.i][0] <= f.t) f.ev[f.i++][1](p, f); if (f.t > GLEN[f.k]) { if (f.k === 'out') gBack(p); else { p.gi = 1; p.tf = null; } } }
}
const gRing = (p, x, y, R, w) => zone({ x, y, r: 0, T: 0.75, k: 'gring', big: 700, P: GPAL[p.gk], L: [[0, R, w, randi(1, 60)]], up() { }, dr: gRings });
function gShout(p) { fxAdd({ k: 'groar', x: p.x, y: p.y - 445 * GSC, r: 640, c: GPAL[p.gk][2], s: Math.random(), T: 0.62 }); shake(6); for (const e of G.en) { if (e.boss || e.still) continue; const a = Math.atan2(e.y - p.y, e.x - p.x); e.kx += Math.cos(a) * 150; e.ky += Math.sin(a) * 90; } }

// ---------- 普通攻擊:一拳敲在地上,往前長出一排石柱 ----------
const gspk = (k, i) => spr('gspk' + k + i, 96, 130, g => { // 石柱(原點在底部)
  const o = GLOOK[k][1], P = [[-34, 0, -26, -44, -15, -58, -3, -112, 14, -70, 24, -40, 34, 0], [-36, 0, -30, -30, -12, -78, 6, -120, 15, -80, 28, -52, 33, 0], [-34, 0, -22, -58, 2, -106, 10, -72, 24, -60, 36, 0]][i]; po(g, P, o.B); const n = [[-34, 0, -26, -44, -15, -58, -3, -112, -4, -60, -10, 0], [-36, 0, -30, -30, -12, -78, 6, -120, -2, -66, -12, 0], [-34, 0, -22, -58, 2, -106, -4, -56, -12, 0]][i]; po(g, n, o.H, 0); po(g, [16, 0, 12, -40, [14, 15, 10][i], [-70, -80, -72][i], [24, 28, 24][i], [-40, -52, -60][i], 33, 0], o.D, 0);
  for (const [x, y, r] of [[-30, 2, 10], [-12, 4, 9], [10, 4, 10], [30, 2, 9]]) el(g, x, y, r, r * 0.62, x > 0 ? o.D : o.B); for (const [x, y, r] of [[-26, -3, 7], [14, 0, 6]]) el(g, x, y, r, r * 0.55, o.G, 0);
}, 0.5, 0.92);
function gSpike(p, x, y, sc, i = 0) {
  const k = p.gk, v = randi(0, 2), fl = chance(0.5) ? -1 : 1; zone({ x, y, r: 0, T: 0.62, k: 'gspk', tall: 1, big: 170, up() { }, dr(z) { const t = z.t, h = Math.round((t < 0.06 ? 0.3 + t / 0.06 * 0.9 : t < 0.12 ? 1.2 - (t - 0.06) * 3.4 : t < 0.42 ? 1 : 1 - ease_((t - 0.42) / 0.18)) * 8) / 8; if (h > 0) ds(gspk(k, v), x, y + 6, sc * fl, sc * h); } });
  burst(x, y - 6, 4, GPAL[k], 260, 7, 0.32, 0, 700); if (GFLY.length < 90) GFLY.push({ s: grock(k, randi(0, 5)), x, y, z: 20, vx: rand(-150, 150), vy: rand(-50, 50), vz: rand(200, 420), rot: 0, sp: rand(-8, 8), sc: 0.5, t: 0.6 }); if (i % 2 === 0) fxAdd({ k: 'gdust', x, y: y + 2, r: 46, q: 0.45, n: 6, P: GPAL[k], T: 0.34, s: randi(0, 99) });
}
function gPound(p) {
  const s = p.gs, a = s.aa, c = Math.cos(a), q = Math.sin(a), set = new Set(), P = GPAL[p.gk], fx = p.x + (s.ai ? 154 : -154), d0 = 76 + 76 * Math.abs(c), n = 7; gHit('pound'); fxAdd({ k: 'gdust', x: fx, y: p.y + 2, r: 66, q: 0.42, n: 8, P, T: 0.36, s: randi(0, 99) });
  gHitArea(p, p.x + c * 46, p.y + q * 34, 120, 3.2, { set, kb: 130, a }); for (let i = 0; i < n; i++) { const d = d0 + i * 68, x = p.x + c * d, y = p.y + 4 + q * d; if (solidPx(x, y)) break; later(0.01 + i * 0.034, () => { if (i % 2) gHit('spk', clamp((x - G.cam.x) / 900, -0.5, 0.5)); gSpike(p, x + rand(-9, 9), y + rand(-7, 7), [0.75, 0.9, 0.75, 0.9, 1.05][Math.min(4, i)], i); gHitArea(p, x, y, 68, 3.2, { set, kb: 130, a }); }); }
}

// ---------- 四招技能 ----------
function gStomp(p, sk) { // 大腳踩(sk=0 是變身完落地的那一下)
  const x = p.x + 62, y = p.y, l = gLv('g_stomp'), R = sk ? GSK.g_stomp.c : 260; gSay('stomp', sk); slamFx(x, y, 250, 'gold', { hv: 1 }); gRing(p, x, y, sk ? 470 : 520, 17); gRocks(p, 8, [30, -40, 200, -10], 240, 420);
  gHitArea(p, x, y, R, sk ? GSK.g_stomp.m * gMul(l) : 8, { kb: 760, stun: 0.8, pw: 640 }); if (sk && l > 4) later(0.26, () => { gRing(p, x, y, 640, 12); gHitArea(p, x, y, 460, GSK.g_stomp.m * 0.6, { kb: 420, pw: 700 }); });
}
FX3.gsweep = (f, k) => { // 貼著地面橫掃:前面最厚,後面拖一條尖尖的尾巴
  const u = 1 - k, h = lerp(f.a0, f.a1, ease_(u * 2.1)), t = lerp(f.a0, f.a1, ease_((u - 0.24) / 0.66)); if (Math.abs(h - t) < 0.06) return; const w = f.w * Math.min(1, k * 2.4);
  wbuf(1, () => { for (const [m, c, o] of [[1, f.P[3], 0], [0.7, f.P[2], 0.02], [0.36, f.P[0], 0.05]]) { const L = []; for (let i = 0; i < 22; i++) { const v = i / 21, a = lerp(t, h, v), r = f.r * (0.93 + 0.07 * v + o); L.push(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.58); } ribbon(L, v => Math.max(0.4, w * m * pw(v, 1.25) * (v > 0.93 ? Math.sqrt(Math.max(0, 1 - pw((v - 0.93) / 0.07, 2))) * 0.9 + 0.1 : 1)), c); } });
};
function gSweep(p, back) { // 橫掃:手從旁邊貼著地面掃到另一邊,前面和兩側都打得到
  const s = p.gs, i = back ? 1 - s.si : s.si, P = GPAL[p.gk], a0 = i ? -0.35 : Math.PI + 0.35, a1 = i ? Math.PI + 0.3 : -0.3, R = GSK.g_sweep.c, l = gLv('g_sweep'); gHit('sweep'); shake(9);
  fxAdd({ k: 'gsweep', x: p.x, y: p.y + 6, r: 292, w: 62 * ART, a0, a1, P, T: 0.44 }); const set = new Set(), n = 7; for (let j = 0; j < n; j++) later(j * 0.022, () => {
    const a = lerp(a0, a1, (j + 0.5) / n), x = p.x + Math.cos(a) * 280, y = p.y + 6 + Math.sin(a) * 170; if (j % 2 === 0) fxAdd({ k: 'gdust', x, y, r: 60, q: 0.45, n: 7, P, T: 0.4, s: randi(0, 99) }); vfx(() => { if (GFLY.length < 100) for (let m = 0; m < 2; m++) GFLY.push({ s: grock(p.gk, randi(0, 7)), x, y, z: 8, vx: (i ? -1 : 1) * rand(120, 420), vy: rand(-60, 80), vz: rand(160, 420), rot: 0, sp: rand(-8, 8), sc: pick([0.5, 0.75]), t: rand(0.6, 1) }); });
    gHitArea(p, p.x, p.y, R, GSK.g_sweep.m * gMul(l) * (back ? 0.5 : 1), { set, kb: 900, stun: 0.3, pw: 820, f: (e, dx, dy) => { if (dy < -110) return false; let q = Math.atan2(dy / 0.75 + 30, dx); if (q < -0.9) q += TAU; const v = (q - a0) / (a1 - a0); return v < (j + 1) / n || j === n - 1; } });
    for (const b of G.es) if (Math.hypot(b.x - p.x, b.y - p.y) < R + 40 && b.y > p.y - 160) b.life = 0;
  });
}
const gboul = (k, i) => spr('gbo' + k + i, 176, 176, g => { // 會滾的大石頭
  const o = GLOOK[k][1], P = i ? [-64, -22, -40, -62, 6, -72, 50, -54, 70, -8, 60, 40, 18, 68, -34, 62, -68, 24] : [-70, -4, -52, -50, -10, -70, 42, -62, 68, -22, 66, 30, 32, 66, -18, 70, -58, 42]; po(g, P, o.B); po(g, [P[0] * 0.86, P[1] * 0.86, P[2] * 0.88, P[3] * 0.88, P[4] * 0.86, P[5] * 0.88, P[6] * 0.7, P[7] * 0.8, 4, -20, -34, 2], o.H, 0); po(g, [P[8] * 0.9, P[9] * 0.9, P[10] * 0.9, P[11] * 0.9, P[12] * 0.9, P[13] * 0.92, P[14] * 0.8, P[15] * 0.9, 6, 34, 34, 8], o.D, 0);
  ln(g, [-20, -34, -4, -10, -14, 10, 2, 28], o.D, 4); ln(g, [24, -40, 34, -18], o.D, 4); for (const [x, y, r] of i ? [[-40, 34, 15], [-24, 46, 12]] : [[34, -44, 14], [46, -30, 11]]) { el(g, x, y, r, r * 0.8, o.G, 0); el(g, x - 2, y - 3, r * 0.6, r * 0.4, o.G2, 0); }
});
function gThrow(p) { // 巨石山崩:雙手砸地,大石頭往前滾
  const s = p.gs, l = gLv('g_rocks'), n = l > 4 ? 5 : 3, P = GPAL[p.gk]; gHit('heave'); shake(12); hitstop(0.05, 0.1); for (const k of [-1, 1]) fxAdd({ k: 'gdust', x: p.x + k * 150, y: p.y + 4, r: 96, q: 0.42, n: 9, P, T: 0.44, s: randi(0, 99) }); gRing(p, p.x, p.y + 6, 300, 9); gHitArea(p, p.x, p.y, 170, 4, { kb: 500 }); for (let i = 0; i < n; i++) gBoulder(p, s.ra + (i - (n - 1) / 2) * (n > 3 ? 0.24 : 0.28), GSK.g_rocks.m * gMul(l), i);
}
function gBoulder(p, a, m, i) {
  const v = 640, c = Math.cos(a), q = Math.sin(a), k = p.gk, P = GPAL[k], set = new Set(), end = z => { if (z.end) return; z.end = 1; z.T = z.t; gHit('burst', clamp((z.x - G.cam.x) / 900, -0.6, 0.6)); gHitArea(p, z.x, z.y, 130, m * 0.5, { kb: 420 }); fxAdd({ k: 'gdust', x: z.x, y: z.y, r: 110, q: 0.6, n: 10, P, T: 0.5, s: randi(0, 99) }); vfx(() => { for (let j = 0; j < 7 && GFLY.length < 130; j++) GFLY.push({ s: grock(k, randi(0, 7)), x: z.x, y: z.y, z: 40, vx: rand(-320, 320) + c * 120, vy: rand(-90, 90), vz: rand(180, 520), rot: 0, sp: rand(-9, 9), sc: pick([0.75, 1, 1.5]), t: rand(0.8, 1.2) }); }); };
  zone({ x: p.x + c * (70 + 60 * Math.abs(c)), y: p.y + 8 + q * 60, r: 0, T: GSK.g_rocks.R / v, k: 'gbould', p, tall: 1, big: 220, d: 0, n: 0, h: 0, vz: 260, dir: c < 0 ? -1 : 1,
    up(z, hit, dt) { const w = v * dt; z.x += c * w; z.y += q * w; z.d += w; z.n += w; z.h += z.vz * dt; z.vz -= 1500 * dt; if (z.h < 0) { z.h = 0; z.vz = z.vz < -120 ? -z.vz * 0.45 : 0; } gHitArea(p, z.x, z.y, 82, m, { set, kb: 560, a }); if (z.n > 78) { z.n = 0; fxAdd({ k: 'gdust', x: z.x - c * 50, y: z.y + 4, r: 52, q: 0.45, n: 6, P, T: 0.36, s: randi(0, 99) }); } if (solidPx(z.x + c * 44, z.y + q * 40) || z.t > z.T - 0.03) end(z); },
    dr(z) { X.globalAlpha = 0.8; ds(shadowS(), z.x, z.y + 4, 3.1, 2.4); X.globalAlpha = 1; if (!z.end) ds(gboul(k, i % 2), z.x, z.y - 50 - z.h, 0.86, 0.86, z.d / 62 * z.dir || 0.001); } });
}
function gClear(p, x, y) { // 從巨人走到目標,碰到牆就停(不會跳出房間)
  const D = Math.hypot(x - p.x, y - p.y), n = Math.ceil(D / 14) || 1, b = 26; let X0 = p.x, Y0 = p.y; for (let i = 1; i <= n; i++) { const u = p.x + (x - p.x) * i / n, v = p.y + (y - p.y) * i / n; if (solidPx(u - b, v - b) || solidPx(u + b, v - b) || solidPx(u - b, v + b) || solidPx(u + b, v + b)) break; X0 = u; Y0 = v; } return [X0, Y0];
}
function gLeap(p, dt) { // 整座山砸下來:蹲下、跳到畫面外、砸在目標上
  const s = p.gs, o = s.jp, at = t => o < t && s.jp >= t; s.jp += dt; p.inv = Math.max(p.inv, 0.35);
  if (at(0.22)) { gHit('leap'); s.x0 = p.x; s.y0 = p.y; fxAdd({ k: 'gdust', x: p.x, y: p.y, r: 170, q: 0.42, n: 12, P: GPAL[p.gk], T: 0.5, s: randi(0, 99) }); gRing(p, p.x, p.y, 300, 9); gRocks(p, 6, [-160, -40, 160, -10], 160, 300); }
  if (s.jp >= 0.42 && s.jp < 1) { const u = ease_((s.jp - 0.42) / 0.4); p.x = lerp(s.x0, s.jx, u); p.y = lerp(s.y0, s.jy, u); } if (at(0.8)) gHit('fall');
  if (at(1)) { const l = gLv('g_drop'), S = GSK.g_drop; p.x = s.jx; p.y = s.jy; gHit('land'); G.flash = 0.14; hitstop(0.09, 0.07); shake(18); slamFx(p.x, p.y, S.s, 'gold', { hv: 1 }); gRing(p, p.x, p.y, 620, 20); later(0.16, () => gRing(p, s.jx, s.jy, 760, 10)); fxAdd({ k: 'gdust', x: p.x, y: p.y + 6, r: 220, q: 0.4, n: 14, P: GPAL[p.gk], T: 0.55, s: randi(0, 99) }); gRocks(p, 16, [-220, -50, 220, -5], 380, 560); gHitArea(p, p.x, p.y, S.s, S.m * gMul(l), { fall: 1, kb: 950, stun: 1, pw: 980 });
    if (l > 4) for (let i = 0; i < 14; i++) { const a = i * TAU / 14, x = p.x + Math.cos(a) * 380, y = p.y + Math.sin(a) * 280; if (!solidPx(x, y)) later(0.1 + (i % 2) * 0.05, () => { gSpike(p, x, y, 1.05, i); gHitArea(p, x, y, 90, 4, { kb: 200 }); }); } }
  if (s.jp > 1.38) s.jp = -1;
}

// ---------- 操作 ----------
const gSk = p => GIANTS[GHERO[p.h]].sk, gHas = k => gLv(k) > 0, gShape = k => GSK[k] === GSK.g_rocks && gLv(k) > 4 ? Object.assign({}, GSK[k], { as: [-0.48, -0.24, 0, 0.24, 0.48] }) : GSK[k];
const gBusy = p => { const s = p.gs; return s.jp >= 0 || s.st >= 0 && s.st < 0.42 || s.rk >= 0 && s.rk < 0.5 || s.sw >= 0 && s.sw < (s.sb ? 0.76 : 0.46); };
// 踩和掃真的打得到的地方:踩的中心在大腳下面;手貼著地面掃,正後面掃不到
const gIn = (k, dx, dy, r = 0) => k === 'g_stomp' ? Math.hypot(dx - 62, dy * 1.2) < GSK[k].c + r : dy >= -110 && Math.hypot(dx, dy * 1.2) < GSK[k].c + r;
const gArea = (p, k) => { const L = [], R = GSK[k].c, o = k === 'g_stomp' ? 62 : 0; for (let i = 0; i < 48; i++) { const a = i * TAU / 48, y = Math.sin(a) * R / 1.2; L.push(p.x + o + Math.cos(a) * R, p.y + (o ? y : Math.max(-110, y))); } return L; };
function gDo(p, k, A) { // 放一招
  const s = p.gs, l = gLv(k); if (!l || p.gcd[k] > 0) return false; if (gBusy(p)) { s.q = { k, A, t: G.t + 0.7 }; return true; } s.at = -1; s.q = null; p.gcd[k] = gCdOf(p, k); s.wait = G.t + 0.7;
  if (k === 'g_stomp') { s.st = 0; s.sm = 1; } else if (k === 'g_sweep') { s.sw = 0; s.lean = 0; s.lt = G.t; s.sb = l > 4; s.si = Math.cos(A.a) > 0 ? 1 : 0; gHit('arm'); } else if (k === 'g_rocks') { s.rk = 0; s.ra = A.a; gHit('arm'); } else { s.jp = 0; [s.jx, s.jy] = gClear(p, A.x, A.y); s.x0 = p.x; s.y0 = p.y; } return true;
}
function gInput(p, K, dt, fight) {
  for (const k in p.gcd) if (p.gcd[k] > 0) p.gcd[k] -= dt; const s = p.gs, solo = G.players.length === 1, man = manSkill(), begin = (k, ks) => holdOn(p, k, ks, solo, gHoldGo);
  if (solo && mouse.down) G.mUse = G.t; if (s.q && !gBusy(p)) { const q = s.q; s.q = null; if (q.t > G.t) gDo(p, q.k, q.A); }
  if (man) gSk(p).forEach((k, i) => { if (gHas(k)) begin(k, K.sk[i]); else if (anyPressed(K.sk[i])) { sfx('no'); toast('「' + GNODE[k].n + '」還沒學會,到基地的技能樹解鎖', '#ff8a8a', 2); } });
  if ((!man || p.botSk) && fight && !gBusy(p) && G.t > s.wait) for (const k of ['g_drop', 'g_rocks', 'g_stomp', 'g_sweep']) { if (!gHas(k) || p.gcd[k] > 0) continue; const S = GSK[k], e = S.c ? G.en.find(e => !e.dead && !e.under && gIn(k, e.x - p.x, e.y - p.y, -10)) : nearestEnemy(p.x, p.y, S.R * 0.85); if (!e) continue; const T = S.R ? dense(p, S.R) : e; gDo(p, k, { x: T.x, y: T.y, a: Math.atan2(T.y - p.y, T.x - p.x) }); break; }
  begin('ult', K.ult); const H = p.hold; if (!H) return; if (solo && Math.hypot(mouse.fx - H.x, mouse.fy - H.y) > 0.012) H.m = true;
  if (anyPressed(K.act) || mouse.right) { p.hold = null; for (const c of K.act) delete pressed[c]; return; } if (anyKey(H.ks)) return; p.hold = null; gHoldGo(p, H);
}
function gHoldGo(p, H) {
  const s = p.gs; if (H.k === 'ult') { if (s.ask > G.t) gOut(p); else { s.ask = G.t + 1.8; toast('再按一次就變回人', '#ffe14d', 1.6); sfx('ui'); } return; }
  if (GSK[H.k] && !gDo(p, H.k, aimAt(p, H, GSK[H.k].R || 300))) sfx('no');
}
function gFistTick(p, K, dt, fight) { // 普通攻擊:自動打最近的;手動就往指的方向打
  const s = p.gs; p.gat -= dt; const man = manAtk(), ms = man && mouse.down && !G.ui && G.players.length === 1; if (!(!man || ms || p.botAtk || anyKey(K.atk)) || p.gat > 0 || gBusy(p)) return;
  const e = nearestEnemy(p.x, p.y, 560); if (!e && !man) return; let a = e ? Math.atan2(e.y - p.y, e.x - p.x) : p.mx || p.my ? Math.atan2(p.my, p.mx) : p.aim; if (ms) { const m = mouseW(); a = Math.atan2(m.y - p.y, m.x - p.x); }
  p.aim = a; const sp = 1 + (p.s.aspd + treeAspd(p)) / 100; s.at = 0; s.av = clamp(sp, 1, 1.9); s.aa = a; s.ai = Math.cos(a) > 0.25 ? 1 : Math.cos(a) < -0.25 ? 0 : 1 - s.ai; p.gat = 0.95 / sp * (man ? 0.85 : 1);
}
function gWalk(p, go, dt, v) { // 走路:一步一步踩,踩到的會受傷
  const s = p.gs; s.w += ((go ? 1 : 0) - s.w) * Math.min(1, dt * 10); if (!go && s.w <= 0.12) { s.w = 0; s.wk = Math.ceil(s.wk); return; } const o = Math.floor(s.wk); s.wk += dt / 0.56 * (go ? clamp(v / 136, 0.75, 1.6) : 1); if (Math.floor(s.wk) === o) return;
  const i = o % 2, x = p.x + (i ? 58 : -58); gSay('step', i); shake(2); fxAdd({ k: 'gdust', x, y: p.y + 4, r: 70, q: 0.4, n: 8, P: GPAL[p.gk], T: 0.4, s: randi(0, 99) }); gHitArea(p, x, p.y, 96, 0.9 * (1 + 0.3 * gLv('gn_step')), { kb: 260 });
}
function updateGiant(p, dt, K, mx, my) { // 變身中、或已經是巨人的時候,用這個代替平常的 updatePlayer
  const s = p.gs, f = Math.min(1, dt * 3.5); p.focT = (p.focT || 0) + dt; for (const k in p.scd) if (p.scd[k] > 0) p.scd[k] -= dt; /* 變成巨人的時候,人的技能冷卻也照數 */ p.tr.length = 0; p.walk = 0; p.near = p.nearItem = null; if (p.tf) mx = my = 0; p.mx = mx; p.my = my; p.gx = (p.gx || 0) + (mx - (p.gx || 0)) * f; p.gy = (p.gy || 0) + (my - (p.gy || 0)) * f;
  if (p.s.regen) p.hp = Math.min(p.s.hp, p.hp + p.s.regen * dt); if (p.tf) { p.inv = Math.max(p.inv, 0.25); p.hold = null; inSnd('g_mount', () => gTick(p, dt)); return; }
  const fight = gFight(); if (fight) p.gtm -= dt; if (p.gtm <= 0) { p.gtm = 0; if (!gBusy(p)) { gOut(p); return; } } // 有敵人的時候才倒數
  const lock = s.jp >= 0 || s.st >= 0 && s.st < 0.42 || s.rk >= 0 && s.rk < 0.5, v = lock ? 0 : 212 * 0.64 * (1 + (p.s.mspd + 6 * gLv('gn_spd')) / 100) * (p.fast > 0 ? 1.45 : 1) * (p.slow > 0 ? 0.55 : 1) * (fight ? 1 : 1.5) * (s.at >= 0 || s.sw >= 0 ? 0.6 : 1), go = v > 0 && !!(mx || my);
  if (go) { if (mx) p.face = mx > 0 ? 1 : -1; moveEnt(p, mx * v * dt, my * v * dt, p.r, 1); }
  if (s.jp < 0) for (const e of G.en) if (!e.boss && !e.still && !e.under && Math.abs(e.x - p.x) < 62 && Math.abs(e.y - p.y) < 40) { const a = Math.atan2(e.y - p.y, e.x - p.x || 0.01); moveEnt(e, Math.cos(a) * 170 * dt, Math.sin(a) * 170 * dt, e.r); } // 不讓怪物躲在腳底下
  let bd = 1e9; for (const o of G.props) if (o.use && !(o.can && !o.can(o, p))) { const d = Math.hypot(o.x - p.x, o.y - p.y) - o.r; if (d < 70 && d < bd) { bd = d; p.near = o; } } for (const q of G.picks) if (q.k === 'item' && !q.gone && q.t > 0.4) { const d = Math.hypot(q.x - p.x, q.y - p.y) - 12; if (d < 76 && d < bd) { bd = d; p.nearItem = q; p.near = null; } }
  if (!p.hold && (anyPressed(K.act) || p.botAct)) { if (p.nearItem) equipPick(p, p.nearItem); else if (p.near) p.near.use(p, p.near); } if (p.gone || G.ui) return;
  inSnd('g_mount', () => { gWalk(p, go, dt, v * Math.hypot(mx, my)); gInput(p, K, dt, fight); if (p.tf) return; gFistTick(p, K, dt, fight); gTick(p, dt); });
}

// ---------- 畫面和鏡頭 ----------
function gHuman(p, sh, hot, jx = 0) { // 變身前,人被雷光越照越白
  const P = GPAL[p.gk], tn = (k, s) => hot ? tinted('hg' + hot + p.gk + k, s, P[hot > 1 ? 0 : 2], hot > 1 ? 0.96 : 0.42) : s; ds(sh, p.x, p.y, 1); pel(p.x, p.y, 23, 11, null, NPC[p.i], 1); const w = tn('w' + p.wid, weaponSpr(p.wid)), a = p.face > 0 ? -0.7 : Math.PI + 0.7; ds(tn(p.h, heroSpr(p.h, 0)), p.x + jx, p.y, p.face, 1); ds(w, p.x + jx + Math.cos(a) * 12, p.y - 20 + Math.sin(a) * 8, 0.75, 0.75 * p.face, a);
}
function gCharge(p, t, P) { // 光一條一條被吸進身體裡
  if (t > 0.72) return; wPix(); for (let i = 0; i < 16; i++) { const u = (t * 2.3 + hash(i, 21)) % 1, a = i / 16 * TAU + hash(i, 5), d = 210 * pw(1 - u, 1.4) + 16, l = 46 * (1 - u) + 10, c = Math.cos(a), s = Math.sin(a) * 0.8, w = 3.2 * u + 0.6; if (t < 0.1) continue; const x = gx(p.x + c * d), y = gy(p.y - 26 + s * d); ppoly([x - s * w, y + c * w, x + c * l * ART, y + s * l * ART, x + s * w, y - c * w], P[i % 3 ? 1 : 0]); } wBase();
}
const foeS0 = e => e.boss ? bossSpr(e.kind, 0) : e.pu && e.k !== 'mob' ? e.h7 ? heroSpr(e.h7, 0) : bspr('prtow') : enSpr(e.def.art, 0, e.def.c, e.kind); // 怪物站著的樣子(推塔的對手是角色、砲塔)
function gGhosts(p) { // 被巨人擋住的怪物和隊友:用淡淡的影子畫在上面,才看得到牠們在哪
  const inB = o => o.y < p.y && o.y > p.y - 440 && Math.abs(o.x - p.x) < (o.y > p.y - 150 ? 130 : 220); let n = 0; X.globalAlpha = 0.4;
  for (const e of G.en) if (!e.dead && !e.under && !e.alpha && inB(e) && n++ < 24) ds(tinted('gs' + e.kind, foeS0(e), '#ff5a6a', 1), e.x, e.y - (e.z || 0), e.sc * e.face, e.sc);
  for (const q of G.players) if (q !== p && !q.down && !gBig(q) && inB(q)) ds(tinted('gs' + q.h, heroSpr(q.h, 0), NPC[q.i], 1), q.x, q.y, q.face, 1); X.globalAlpha = 1;
}
function drawGiant(p, sh) {
  const f = p.tf, P = GPAL[p.gk]; if (!f) { if (G.players.length > 1) pel(p.x, p.y + 4, 150, 44, null, NPC[p.i], 2); if (gDraw(p, sh, null, p.gs.ht > 0).z < 200) gGhosts(p); return; }
  if (f.k === 'in') { if (f.t < GT.nuke) { const h = f.t < 0.3 ? 0 : f.t < 0.62 ? 1 : 2, jx = f.t > 0.12 && f.t < 0.62 ? Math.floor(f.t * 30) % 2 ? 2.7 : -2.7 : 0; gCharge(p, f.t, P); gHuman(p, sh, h, jx); } else { const t = f.t - GT.asm; gDraw(p, sh, n => t - GLAND[n]); gRkDraw(p, f, t); } return; }
  const x = p.x; if (f.t < 0.3) p.x += Math.floor(f.t * 34) % 2 ? 2.7 : -2.7; gDraw(p, sh, n => f.br[n] ? -1 : 9, f.t < 0.3 && Math.floor(f.t * 26) % 2); p.x = x; if (f.hop) { const u = Math.min(1, (f.t - 0.9) / 0.52), z = 250 * (1 - u) + 440 * u * (1 - u); ds(sh, x, p.y, 0.5 + 0.5 * u); ds(heroSpr(p.h, 1), x, p.y - z, p.face, 1); }
}

function gCam(dt) { // 有人變身的時候:鏡頭拉遠、往上移,地面變暗。沒有的話回傳 false,用平常的鏡頭
  let D = 0, any = 0; for (const p of G.players) { const f = p.tf; if (f && f.k === 'in') D = Math.max(D, f.t < GT.nuke ? Math.min(1, f.t * 5) * 0.62 + (f.t > 0.62 ? 0.18 : 0) : Math.max(0, 0.34 - (f.t - GT.nuke) * 0.7)); if (f || p.gi) any = 1; } gDark = D < gDark - 0.3 ? D : gDark + (D - gDark) * Math.min(1, dt * 16); if (!any) return false; dramaTick(dt);
  const c = G.cam, P = G.players, big = P.some(gBig), q = P.some(p => p.tf && p.tf.k === 'in'), k = Math.min(1, dt * (q ? 11 : 6)); let x = 0, y = 0, z; for (const p of P) { x += p.x / P.length; y += (p.y - (!gBig(p) ? P.length > 1 ? 24 : 40 : P.length > 1 ? 130 : 176)) / P.length; }
  if (P.length > 1) z = big ? 0.78 : clamp(Math.min(VW / (Math.abs(P[0].x - P[1].x) + 420), VH / (Math.abs(P[0].y - P[1].y) + 330)), 0.78, 1); else { z = big ? 0.78 : q ? 1.1 : 1; if (big) { x += P[0].mx * 40; y += P[0].my * 30; } } c.x += (x - c.x) * k; c.y += (y - c.y) * k; c.z += (z - c.z) * Math.min(1, dt * (q ? big ? 10 : 2.4 : 4)); return true;
}
function gWarmQ(p) { // 開場後每一幀先準備一點點巨人的圖,變身那一刻才不會卡
  const k = gLookOf(GHERO[p.h]), P = GPAL[k], u = GSC * ART, J = []; for (const n in GPART) { J.push(() => pix(gpart(k, n), u, u)); if (n !== 'roar') for (const [t, c, a] of [['gh1', P[1], 0.94], ['gh2', P[2], 0.5]]) J.push(() => pix(tinted(t + k + n, gpart(k, n), c, a), u, u)); J.push(() => pix(tinted('gh3' + k + n, gpart(k, n), P[1], 0.3), u, u)); }
  for (const [n, d] of [['armL', 1], ['armR', -1]]) for (let j = -5; j <= 10; j++) if (j) J.push(() => pix(gpart(k, n), u, u, j * d * TAU / ROT)); for (let i = 0; i < 8; i++) for (const c of [...GRS, 1.5]) J.push(() => { for (let r = 0; r < 8; r++) pix(grock(k, i), c * ART, c * ART, r * TAU / 8 || 0.001); });
  for (let i = 0; i < 4; i++) J.push(() => pix(gbit(k, i), u, u)); for (let i = 0; i < 3; i++) for (const c of [0.75, 0.9, 1.05]) J.push(() => { for (let h = 2; h <= 10; h++) for (const m of [1, -1]) pix(gspk(k, i), c * ART * m, c * ART * h / 8); }); for (let i = 0; i < 2; i++) for (let r = 0; r < ROT; r += 4) J.push(() => { for (let m = r; m < r + 4; m++) pix(gboul(k, i), 0.86 * ART, 0.86 * ART, m * TAU / ROT || 0.001); }); warmQ.unshift(...J.reverse());
}
ULT.shepherd = p => gStart(p, 'in'); ULTC.shepherd = { c: 600 };
