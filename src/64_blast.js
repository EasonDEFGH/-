// ---------- 每種東西炸開都要像它自己:雪球炸出雪、番茄爆汁、雞蛋破掉。只有炸彈、火箭、火焰、隕石才是火焰爆炸 ----------
Object.assign(BMP, { snow: ['#fff', '#f4fbff', '#d2ecff', '#94c9f5', '#4f8fde'] }); Object.assign(SLP, { snow: ['#fff', '#e8f7ff', '#8ccbff', '#3f84da'] }); FLU.milk = ['#a88660', '#ecdcc0', '#fff8ea', '#ffffff', '#ffffff']; ROCKC.snow = ['#fff', '#f0faff', '#d4ecfc', '#a8d0f0'];
const GBLAST = { snowball: 'snow', globe: 'snow', tomato: 'tomato', eggw: 'egg', wballoon: 'water', poison: 'goo', seedbag: 'seed' }; // 裝備 → 炸開的樣子(沒寫的就是火焰爆炸)
const FXWPN = { snowball: ['boomS_snow', 'boomM_snow'], globe: ['boomS_snow', 'boomM_snow'] }; // 裝了才準備的特效
const SPBLAST = { chicken: 'feather' }, DROPBL = { iceball: 'ice', evilice: 'ice', donutb: 'cream', cupcake: 'cream', cocob: 'coco', plasb: 'plasma', rockb: 'rock' }; // 子彈、從天上掉下來的、頭目丟的東西
let blLow = 0; const blQ = []; // blLow:同時炸了很多,省掉疊在一起看不到的細節
const chunks = (x, y, r, n, C, s0 = 7, s1 = 12, up = 1) => { for (let i = blLow || Q === FXL[0] ? n * 0.4 : n; i-- > 0;) { const a = rand(0, TAU), v = rand(0.9, 2.7) * r; part(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.2, Math.cos(a) * v, Math.sin(a) * v * 0.55 - rand(170, 340) * up, rand(0.45, 0.85), rand(s0, s1), C[i % C.length | 0], 0, 1050); } }; // 噴飛的碎塊,會掉下來
const puddles = (x, y, r, C, n, T) => { if (blLow) return; const L = []; for (let i = n; i--;) { const a = rand(0, TAU), d = i ? r * rand(0.4, 0.85) : 0; L.push([x + Math.cos(a) * d, y + 14 + Math.sin(a) * d * 0.6, (i ? rand(9, 15) : 20) * clamp(r / 62, 0.7, 1.6)]); } later(0.1, () => wetAt(L, C, T)); };
const drift = (x, y, r, n, m, T = 1.2) => { if (blLow > 1) return; const L = []; for (let i = blLow || Q === FXL[0] ? n >> 1 : n; i--;) L.push([rand(0, TAU), rand(0.35, 1.75), rand(0, 6), i % 3, rand(0.5, 1.6)]); fxAdd({ k: 'drift', x, y, r, L, m, T }); };
const PAPR = [[-3, -2, 6, 4, -2, -1, 4, 1], [-2, -3, 4, 6, -1, -2, 1, 4], [-3, -1, 6, 3, -2, 0, 3, 1]], FLAKE = [[-2, 0, 5, 1, 0, -2, 1, 5, -1, -1, 1, 1, 1, -1, 1, 1, -1, 1, 1, 1, 1, 1, 1, 1], [-1, 0, 3, 1, 0, -1, 1, 3], [-3, 0, 7, 1, 0, -3, 1, 7, -2, -2, 1, 1, 2, -2, 1, 1, -2, 2, 1, 1, 2, 2, 1, 1, -1, -1, 3, 3]], FEATH = [[-3, 2, 2, 1, -2, 1, 3, 1, -1, 0, 4, 1, 0, -1, 4, 1, 1, -2, 2, 1], [2, 2, 2, 1, 0, 1, 3, 1, -2, 0, 4, 1, -3, -1, 4, 1, -2, -2, 2, 1], [-2, 1, 2, 1, -1, 0, 3, 1, 0, -1, 2, 1]]; // 小雪花、羽毛(小方塊拼的)
const BLAST = {
  snow(x, y, r) { popX(x, y, r, 'snow', 1); chunks(x, y, r, 16, ROCKC.snow, 8, 15); drift(x, y, r, 15, 'flake'); puddles(x, y, r, FLU.snow, 5, 1.3); sfx('snowp', x); },
  ice(x, y, r) { iceBreak(x, y + 8, r / 78); shok(x, y, r * 1.15, ['#2f7fe0', '#a8e8ff', '#fff'], 0.28, 13); chunks(x, y, r, 7, ROCKC.blue, 7, 12); drift(x, y, r, 7, 'flake', 0.9); sfx('ice', x); },
  tomato(x, y, r) { splatFx(x, y, rand(0, TAU), r * 1.08, TAU, 'tomato', { T: 0.44, w: clamp(r * 0.075, 3.4, 7) }); shok(x, y, r * 1.05, ['#a81c2c', '#ff6a5e', '#ffd8c8'], 0.24, 11); chunks(x, y, r, 12, ['#e8323e', '#ff6a5e', '#b81c2e', '#ffe08a']); sfx('splat', x); },
  egg(x, y, r) { splatFx(x, y, rand(0, TAU), r * 1.02, TAU, 'eggb', { T: 0.44, w: clamp(r * 0.07, 3.2, 7) }); shok(x, y, r, ['#e09a1e', '#ffe88a', '#fff'], 0.24, 10); chunks(x, y, r, 11, ['#fff', '#fff4e0', '#ffc42e', '#f0dcc0']); sfx('splat', x); },
  feather(x, y, r) { BLAST.egg(x, y, r); drift(x, y - 6, r, 6, 'feath', 1.1); },
  water(x, y, r) { crown(x, y + 16, r * 0.86, 0.55); shok(x, y + 6, r * 1.15, ['#2f8fe0', '#c4f0ff', '#fff'], 0.28, 13); sfx('splat', x); },
  goo(x, y, r) { fxAdd({ k: 'boomx', x, y, r: r * 1.05, T: 0.46, P: BMP.green, s: rand(0, 9) }); shok(x, y, r * 1.1, ['#2f9a3a', '#b4f04a', '#f4ffd0'], 0.26, 11); chunks(x, y, r, 11, ['#6ed03a', '#b4f04a', '#ecffb0', '#2f9a3a']); puddles(x, y, r, ['', '', '#8fe03a', '#d8ff7a'], 4, 0.9); sfx('splat', x); },
  seed(x, y, r) { const L = []; for (let i = 0, n = blLow || Q === FXL[0] ? 4 : 6; i < n; i++) { const a = i * TAU / (n - 1) + rand(-0.3, 0.3), d = i ? r * rand(0.72, 1) : 0; L.push([Math.cos(a) * d, 14 + Math.sin(a) * d * 0.62, i ? rand(0.8, 1) : 1.25, rand(0, 0.12), i % 3]); } L.sort((a, b) => a[1] - b[1]); fxAdd({ k: 'spike', x, y, r: r * 1.1, T: 0.16, s: randi(0, 9), P: ['#fff', '#eaffb0', '#8ee04a', '#3c9a3a'] }); fxAdd({ k: 'sprt', x, y, r, L, T: 0.95 }); shok(x, y + 6, r * 1.1, ['#3c8a34', '#a4e85a', '#f4ffd0'], 0.26, 11); chunks(x, y, r, 14, ['#6ac23e', '#a4e85a', '#8a5a2c', '#3c9a3a', '#c89048']); sfx('crate', x); },
  cream(x, y, r) { splatFx(x, y, rand(0, TAU), r * 1.02, TAU, 'scoop', { T: 0.46, w: clamp(r * 0.07, 3.4, 7) }); shok(x, y, r * 1.05, ['#d85a94', '#ffc4de', '#fff'], 0.26, 12); chunks(x, y, r, 13, ['#ffa8d0', '#fff4d8', '#d89a50', '#6fd6ff', '#ffe14d']); sfx('splat', x); },
  coco(x, y, r) { splatFx(x, y, rand(0, TAU), r * 0.95, TAU, 'milk', { T: 0.42, w: clamp(r * 0.055, 3, 6) }); slamFx(x, y, r, 'gold'); chunks(x, y, r, 9, ['#6b4526', '#8a5c34', '#fff', '#4a2e1a'], 8, 14); sfx('crate', x); },
  plasma(x, y, r) { popX(x, y, r, 'pink', 1); sfx('b_zap', x); },
  rock(x, y, r) { slamFx(x, y, r, 'gold'); shok(x, y, r * 1.1, ['#a87a44', '#ecd0a0', '#fff'], 0.28, 13); chunks(x, y, r, 7, ['#8a5c34', '#6b4526', '#c2925a'], 9, 15); sfx('b_rock', x); },
};
function blast(kind, x, y, r) { // 同一個地方連續炸:合成一次,只多噴幾塊
  if (!BLAST[kind]) return boomFx(x, y, r); const t = G.t; let n = 0, m = 0; for (let i = blQ.length; i--;) { const q = blQ[i], d = t - q.t; if (d < 0 || d > 0.5) { blQ.splice(i, 1); continue; } n++; if (d < 0.2 && q.k === kind && Math.hypot(q.x - x, q.y - y) < r * 0.75) m = 1; }
  if (m) return burst(x, y, 4, BLC[kind], 300, 9, 0.4, 0, 500); blQ.push({ k: kind, t, x, y }); blLow = n > 4 ? 2 : n > 1 ? 1 : 0; BLAST[kind](x, y, r); blLow = 0;
}
const BLC = { snow: ROCKC.snow, ice: ROCKC.blue, tomato: ['#e8323e', '#ff6a5e'], egg: ['#fff4e0', '#ffc42e'], feather: ['#fff', '#ffc42e'], water: ['#fff', '#6fd0ff'], goo: ['#6ed03a', '#b4f04a'], seed: ['#6ac23e', '#8a5a2c'], cream: ['#ffa8d0', '#fff4d8'], coco: ['#8a5c34', '#fff'], plasma: ['#ff7ab0', '#fff'], rock: ['#8a5c34', '#c2925a'] };
const grassS = z => spr('blgrass' + z, 40, 44, g => { for (const o of [2.4, 0]) { const c = q => o ? '#1f5a2a' : q; po(g, [-2 - o, 0, -2 - o, -20, 2 + o, -20, 2 + o, 0], c('#7ed04a'), 0); el(g, -9, -17, 9 + o, 4.6 + o, c('#5cb83a'), 0); el(g, 9, -20, 9 + o, 4.6 + o, c('#5cb83a'), 0); el(g, 0, -26, 5.6 + o, 5.6 + o, c(z ? '#a4e85a' : '#ffe14d'), 0); } }, 0.5, 0.92);
Object.assign(FX3, {
  drift(f) { // 炸開後往外散、再慢慢飄下來:雪花、羽毛
    const t = f.T - f.t, o = 1 - Math.exp(-t * 6), S = f.m === 'feath' ? FEATH : f.m === 'paper' ? PAPR : FLAKE, sh = f.m === 'feath' || f.m === 'paper' ? '#c8a878' : '#6fa8e0'; wPix(); X.globalAlpha = 1;
    for (const [c, dy] of [[sh, 1], ['#fff', 0]]) { X.fillStyle = c; for (const [a, d, s, z, h] of f.L) { const y0 = f.y + Math.sin(a) * d * f.r * 0.6 * o, up = h * f.r * o - 46 * t * (0.7 + s * 0.08); if (up < -12 || t > f.T - s * 0.05) continue; const x = Math.round((f.x + Math.cos(a) * d * f.r * o + Math.sin(t * 4.5 + s) * 9 * Math.min(1, t * 2)) * ART + WTX), y = Math.round((y0 - up) * ART + WTY) + dy, P = S[z]; for (let i = 0; i < P.length; i += 4) X.fillRect(x + P[i], y + P[i + 1], P[i + 2], P[i + 3]); } } wBase();
  },
  sprt(f) { // 種子炸開,一棵棵小草從地上彈出來,再縮回去
    const t = f.T - f.t; X.globalAlpha = 1; for (const [x, y, s, w, z] of f.L) { const u = t - w; if (u <= 0) continue; const g = Math.round(Math.min(1, u * 7) * (1 + 0.22 * Math.sin(Math.min(1, u * 5) * Math.PI)) * Math.min(1, f.t * 6) * 5) / 5; if (g > 0.1) ds(grassS(z ? 1 : 0), f.x + x, f.y + y, s > 1.1 ? 1.25 : 1, g * (s > 1.1 ? 1.25 : 1)); }
  },
});
