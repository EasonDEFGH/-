// ---------- 像素地板和牆壁:每一格 24×24 點,一點一點排出來 ----------
// 牆是立體的:上面看得到牆頂,下面是比一個人還高的正面,再往下在地上留一道影子。
const CH = 4, CHMAX = 150, TP = TILE * ART, CN = CH * TP, TIM = new ImageData(CN, CN), TO = new Uint32Array(TIM.data.buffer);
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const NOISE = (x, y, q) => { const u = x / q, v = y / q, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return lerp(lerp(hash(i, j, q), hash(i + 1, j, q), s), lerp(hash(i, j + 1, q), hash(i + 1, j + 1, q), s), t); };
let TX0 = 0, TY0 = 0, CLA = 0, CLB = 0, CLC = 0, CLD = 0, TWR = 0; // 這一大塊的左上角、可以畫的範圍;TWR:畫會重複的圖案,超出邊界就繞回來
const HC = {}, hc = s => typeof s === 'number' ? s : HC[s] || (HC[s] = rgbaOf(s));
function tset(x, y, c) { if (TWR) { TO[(y % CN + CN) % CN * CN + (x % CN + CN) % CN] = c; return; } if (x >= CLA && x < CLB && y >= CLC && y < CLD) TO[(y - TY0) * CN + x - TX0] = c; }
function tclip(x, y, w, h) { CLA = Math.max(TX0, x); CLB = Math.min(TX0 + CN, x + w); CLC = Math.max(TY0, y); CLD = Math.min(TY0 + CN, y + h); }
function tbox(x, y, w, h, c) { c = hc(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) tset(x + i, y + j, c); }
function tmul(x, y, k) { if (x < CLA || x >= CLB || y < CLC || y >= CLD) return; const i = (y - TY0) * CN + x - TX0, c = TO[i]; TO[i] = (0xff000000 | Math.min(255, (c >> 16 & 255) * (k + 0.05)) << 16 | (c >> 8 & 255) * k << 8 | (c & 255) * k) >>> 0; } // 變暗(影子帶一點紫)
const STP = {}; function stamp(x, y, s, pal, flip) { const R = STP[s] || (STP[s] = s.split('/')), w = R[0].length; for (let j = 0; j < R.length; j++) for (let i = 0; i < w; i++) { const c = pal[R[j][flip ? w - 1 - i : i]]; if (c) tset(x + i, y + j, hc(c)); } }
function tdisc(x, y, r, c) { c = hc(c); for (let j = -Math.floor(r); j <= r; j++) { const n = Math.floor(Math.sqrt(r * r - j * j)); for (let i = -n; i <= n; i++) tset(x + i, y + j, c); } }
const JAG = [0, 0, 1, 1, 0, -1, 0, 0, 1, 0, 0, -1, -1, 0, 1, 0], jag = i => JAG[(i % 16 + 16) % 16], each = fn => { for (let v = 0; v < TP; v++) for (let u = 0; u < TP; u++) fn(u, v); };
// 一塊石板:左上亮邊、右下暗邊、外面一圈縫
function slab(x, y, w, h, tone, P) {
  tbox(x, y, w, h, P.seam); tbox(x + 1, y + 1, w - 2, h - 2, tone); tbox(x + 2, y + 1, w - 4, 1, P.hi); tbox(x + 1, y + 2, 1, h - 4, P.hi); tbox(x + 2, y + h - 2, w - 4, 1, P.lo); tbox(x + w - 2, y + 2, 1, h - 4, P.lo); for (const [a, b] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) tset(x + a, y + b, hc(P.seam));
}
function slabs(x, y, X, Y, P, big = 1) { // 石板地:兩格乘兩格一組,有大有小,才不會像棋盤
  const r = big ? hash(x >> 1, y >> 1, 5) : 0, i = x & 1, j = y & 1, wide = r > 0.4 && r < 0.6 || r > 0.8 && r < 0.9 && !j, tall = r >= 0.6 && r <= 0.8 || r >= 0.9 && !i, id = wide ? hash(x >> 1, y, 9) : tall ? hash(x, y >> 1, 8) : hash(x, y, 7), tone = P.t[Math.floor(id * P.t.length)];
  if (wide) slab(X - i * TP, Y, TP * 2, TP, tone, P); else if (tall) slab(X, Y - j * TP, TP, TP * 2, tone, P); else if (id * 97 % 1 < 0.15) for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) slab(X + u * 12, Y + v * 12, 12, 12, P.t[Math.floor(hash(x * 2 + u, y * 2 + v, 6) * P.t.length)], P); else slab(X, Y, TP, TP, tone, P);
}
function bricks(X, Y, y0, h, bw, bh, P, sd = 0) { // 磚牆:一排一排錯開
  for (let v = y0; v < y0 + h; v++) { const r = Math.floor(v / bh), m = v - r * bh; for (let u = 0; u < TP; u++) { const q = X + u + (r & 1 ? bw >> 1 : 0), b = Math.floor(q / bw), n = q - b * bw, t = hash(b, r + Y, 3 + sd); tset(X + u, Y + v, hc(m === bh - 1 || n === bw - 1 ? P.seam : m === 0 ? P.hi : m === bh - 2 && bh > 5 || n === bw - 2 ? P.lo : t < 0.2 ? P.lo : t > 0.84 ? P.hi : P.b)); } }
}
function planks(X, Y, y0, h, P, bh = 8) { // 木板
  for (let v = y0; v < y0 + h; v++) for (let u = 0; u < TP; u++) { const r = Math.floor(v / bh), m = v % bh, o = Math.floor(hash(r + Y, 3, 2) * 48), q = X + u + o, n = q % 48, t = hash(Math.floor(q / 48), r + Y, 4); tset(X + u, Y + v, hc(m === bh - 1 || n === 47 ? P.seam : m === 0 ? P.hi : m === bh - 2 ? P.lo : (n === 2 || n === 44) && m === 3 ? P.seam : m === 3 && hash(q >> 3, r + Y, 7) > 0.7 ? P.lo : t < 0.35 ? P.b2 || P.b : P.b)); }
}
function cobble(X, Y, y0, h, cw, ch, P, sd = 0) { // 大大小小的圓石頭
  tbox(X, Y + y0, TP, h, P.seam); const c0 = CLC, c1 = CLD; CLC = Math.max(CLC, Y + y0); CLD = Math.min(CLD, Y + y0 + h);
  for (let j = Math.floor((Y + y0) / ch) - 1; j <= Math.floor((Y + y0 + h) / ch) + 1; j++) for (let i = Math.floor(X / cw) - 1; i <= Math.floor((X + TP) / cw) + 1; i++) { const a = hash(i, j, 11 + sd), b = hash(i, j, 12 + sd), x = i * cw + (j & 1 ? cw >> 1 : 0) + Math.floor(a * 3) - 1, y = j * ch + Math.floor(b * 2), w = cw - Math.floor(b * 3), g = ch - Math.floor(a * 2), t = a < 0.3 ? P.b2 || P.lo : P.b; tbox(x + 1, y, w - 3, g - 1, t); tbox(x, y + 1, w - 1, g - 3, t); tbox(x + 1, y, w - 4, 1, P.hi); tbox(x, y + 1, 1, g - 4, P.hi); tbox(x + 2, y + g - 2, w - 4, 1, P.lo); tbox(x + w - 2, y + 2, 1, g - 4, P.lo); } CLC = c0; CLD = c1;
}
function leaves(X, Y, y0, h, P, cw = 7, ch = 5) { // 一叢一叢的葉子
  tbox(X, Y + y0, TP, h, P.d); const c0 = CLC, c1 = CLD; CLC = Math.max(CLC, Y + y0); CLD = Math.min(CLD, Y + y0 + h);
  for (let j = Math.floor((Y + y0) / ch) - 1; j <= Math.floor((Y + y0 + h) / ch) + 1; j++) for (let i = Math.floor(X / cw) - 1; i <= Math.floor((X + TP) / cw) + 1; i++) { const a = hash(i, j, 21), x = i * cw + (j & 1) * 3 + Math.floor(a * 3), y = j * ch + Math.floor(hash(i, j, 22) * 3); stamp(x, y, a < 0.5 ? '.hh.../hhbbb./bbbbbd/.bbdd.' : '..hh../.hbbb./hbbbbd/.bbdd.', a > 0.9 ? { h: P.h2 || P.h, b: P.h, d: P.b } : P, a > 0.75); } CLC = c0; CLD = c1;
}
function drips(X, Y, P, base, amp) { // 從牆頂垂下來的雪、糖霜
  for (let u = 0; u < TP; u++) { const q = X + u, c = Math.floor(q / 6), n = q - c * 6, a = hash(c, Y, 31), d = base + Math.floor(a * amp) - (n === 0 || n === 5 ? 2 : n === 1 || n === 4 ? (a > 0.4 ? 1 : 0) : 0); for (let v = 0; v < d; v++) tset(q, Y + v, hc(v >= d - 1 ? P.lo : v === d - 2 ? P.b2 || P.b : v === 0 ? P.hi : P.b)); if (P.sh) tset(q, Y + d, hc(P.sh)); }
}
const CRK = ['a......../.aa....../...a...../...aa.a../.....a.../.....aa../.......a.', '...a.../...a.../..a..../..aa.../....a../...aa.a/...a.a./..a....', '......a./.....a../a...a.../.aaa..../...a..../...a..../..a.....'], crack = (X, Y, q, d, l) => { const R = CRK[Math.floor(q * 97) % 3], f = q * 41 % 1 > 0.5; stamp(X, Y + 1, R, { a: l }, f); stamp(X, Y, R, { a: d }, f); }, spot = (x, y, i, w, h) => [Math.floor(2 + hash(x, y, 40 + i) * (TP - w - 3)), Math.floor(2 + hash(x, y, 60 + i) * (TP - h - 3))];
const blades = (x, y, X, Y, n, P) => { for (let i = 0; i < n; i++) { const [a, b] = spot(x, y, i, 7, 5), q = hash(x, y, 80 + i); stamp(X + a, Y + b, q < 0.35 ? 'a..a./.a.a./..a..' : q < 0.65 ? '.a.b./a.a.b/.....' : q < 0.85 ? '..b../a.b.a/.a.a.' : 'b.a/.a.', P, q > 0.5); } };
// 每種場景的畫法:floor 地板、path 走道和小路、front 牆的正面、top 牆頂、sky 牆外面(96 點一個循環);rim 牆頂亮邊、out 外框
const TART = {
  grass: { rim: '#8fd070', out: '#1d3a26', bg: '#2b5236',
    floor(x, y, X, Y, h) {
      each((u, v) => { const a = Math.floor((X + u + jag(Y + v)) / TP), b = Math.floor((Y + v + jag(X + u + 5)) / TP); tset(X + u, Y + v, hc((a + b) & 1 ? '#84c060' : '#8cc868')); });
      blades(x, y, X, Y, 1 + Math.floor(h * 3.4), { a: '#67a24b', b: '#a8de7e' });
      if (h > 0.8) { const [a, b] = spot(x, y, 9, 8, 8), c = [['#ffffff', '#d5e6f0', '#ffc93a'], ['#ffe45e', '#f0b93a', '#f08a2a'], ['#ffb4d6', '#ee86b4', '#ffe27a']][Math.floor(h * 90) % 3]; const P = { a: c[0], b: c[1], o: c[2], g: '#67a24b' }; if (h > 0.91) stamp(X + a, Y + b, '..aa../..aa../aaooaa/bbooaa/..ab../g.bb.g/.ggg..', P, h > 0.96); else for (let i = 0; i < 2; i++) { const [e, f] = spot(x, y, 11 + i, 4, 5); stamp(X + e, Y + f, '.a./aoa/.b./g.g', P); } }
    },
    path(x, y, X, Y, h, m) {
      const P = { t: ['#dcc18c', '#d6b983', '#e2ca98'], hi: '#f0dcae', lo: '#c2a46e', seam: '#a5865a' }; slabs(x, y, X, Y, P); if (h > 0.88) crack(X + 7, Y + 7, h, '#b8995f', '#e8d2a0');
      const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1; for (let i = 0; i < TP; i++) { const d = 2 + jag(X + i) , e = 2 + jag(Y + i + 7); if (side(0, -1)) { tbox(X + i, Y, 1, d, '#84c060'); tset(X + i, Y + d, hc('#67a24b')); } if (side(0, 1)) { tbox(X + i, Y + TP - d, 1, d, '#8cc868'); } if (side(-1, 0)) { tbox(X, Y + i, e, 1, '#84c060'); tset(X + e, Y + i, hc('#67a24b')); } if (side(1, 0)) tbox(X + TP - e, Y + i, e, 1, '#8cc868'); }
    },
    front(x, y, X, Y, h) { const L = { h: '#5fa04c', b: '#458540', d: '#2f6535', h2: '#79bb5c' }; leaves(X, Y, 0, 18, L); bricks(X, Y, 18, 6, 12, 6, { b: '#b98d5e', hi: '#dab17c', lo: '#97704a', seam: '#6b4c33' }); tbox(X, Y + 17, TP, 1, '#214c2b'); if (h > 0.62) for (let i = 0; i < 3; i++) { const [a, b] = spot(x, y, i, 3, 11); stamp(X + a, Y + b, '.a./aoa/.a.', { a: h > 0.82 ? '#ffb4d6' : '#ffffff', o: '#ffd23a' }); } },
    top(x, y, X, Y) { leaves(X, Y, 0, TP, { h: '#7cc05e', b: '#5ba04a', d: '#418441', h2: '#96d472' }, 8, 6); },
    sky() { tbox(0, 0, CN, CN, '#2b5236'); for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const x = i * 16 + (j & 1) * 8 + Math.floor(hash(i, j, 1) * 4), y = j * 14 + Math.floor(hash(i, j, 2) * 3); tdisc(x, y + 1, 8, '#22452d'); tdisc(x, y, 7, '#30593b'); tdisc(x - 1, y - 2, 4, '#386543'); stamp(x - 3, y - 5, 'aa./a..', { a: '#437350' }); } } },
  grave: { rim: '#9a90c2', out: '#1a1630', bg: '#1c1930',
    floor(x, y, X, Y, h) {
      slabs(x, y, X, Y, { t: ['#69628a', '#635c83', '#706991'], hi: '#7f78a1', lo: '#555077', seam: '#443f62' }); if (h > 0.89) crack(X + 6, Y + 7, h, '#4c4669', '#7f78a1');
      else if (h < 0.13) { const [a, b] = spot(x, y, 1, 8, 6); stamp(X + a, Y + b, '..aa.../.abbaa./aabbbaa/.aaaba./..a.a..', { a: '#4f7f70', b: '#69a088' }); } else if (h < 0.17) { const [a, b] = spot(x, y, 2, 7, 5); stamp(X + a, Y + b, 'ww....ww/wwwwwwww/.eewwwee/ww....ww/ee....ee', { w: '#cdc6da', e: '#544d73' }); }
    },
    path(x, y, X, Y) { cobble(X, Y, 0, TP, 9, 8, { b: '#8d82a3', b2: '#81769a', hi: '#aba1bf', lo: '#746a8c', seam: '#554d6e' }); },
    front(x, y, X, Y, h) {
      bricks(X, Y, 0, TP, 12, 6, { b: '#6a6190', hi: '#8278a8', lo: '#574f7a', seam: '#37315a' }); if (h > 0.86) { stamp(X + 7, Y + 5, '..oooooo../.oddddddo./odddffdddo/oddfyyfddo/oddfyyfddo/odddffdddo/oddddddddo/oddccccddo/oddccccddo/oooooooooo', { o: '#37315a', d: '#241f3e', f: '#ff9a3a', y: '#ffe27a', c: '#e8e0d0' }); }
      else if (h < 0.3) { const a = Math.floor(h * 50); stamp(X + a, Y, 'aabaaba/.ab.aa./.a..a../.a...../.a.....', { a: '#4f7f70', b: '#69a088' }); }
    },
    top(x, y, X, Y) { tbox(X, Y, TP, TP, '#4a4370'); slabs(x, y, X, Y, { t: ['#4c4573', '#484170'], hi: '#5a5283', lo: '#423b66', seam: '#3a335c' }, 0); },
    sky() { tbox(0, 0, CN, CN, '#1c1930'); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) if (hash(i, j, 3) < 0.4) { const x = i * 24 + (j & 1) * 12, y = j * 12; tbox(x + 1, y + 1, 22, 10, '#201d37'); tbox(x + 2, y + 1, 20, 1, '#28243f'); } } },
  cave: { rim: '#b48e70', out: '#1c110c', bg: '#1d130e',
    floor(x, y, X, Y, h) {
      each((u, v) => { const n = NOISE(X + u + 999, Y + v + 999, 22) + NOISE(X + u + 77, Y + v + 77, 9) * 0.35; tset(X + u, Y + v, hc(n > 0.86 ? '#9f8064' : n < 0.42 ? '#866a53' : '#927560')); });
      for (let i = 0; i < 2 + h * 2; i++) { const [a, b] = spot(x, y, i, 6, 4), q = hash(x, y, 80 + i); if (q < 0.3) stamp(X + a, Y + b, '.hh../hbbd./.ddd.', { h: '#bfa184', b: '#a5866b', d: '#6c5341' }, q > 0.15); else if (q < 0.6) stamp(X + a, Y + b, 'hb/dd', { h: '#b1937a', b: '#a5866b', d: '#6c5341' }); } if (h > 0.45 && h < 0.52) crack(X + 7, Y + 7, h * 12, '#6f5543', '#a5866b');
      if (h > 0.95) stamp(X + 8, Y + 6, '..aaa../.aabaa./aabbaab/ccccccc/..www../..wwe..', { a: '#d8508a', b: '#ffb0d0', c: '#8a2f62', w: '#f0e2d0', e: '#c8b09a' });
    },
    path(x, y, X, Y) { planks(X, Y, 0, TP, { b: '#b08a5c', b2: '#a57f52', hi: '#cba676', lo: '#8f6d45', seam: '#5f452e' }); },
    front(x, y, X, Y, h) {
      cobble(X, Y, 0, TP, 13, 9, { b: '#77584a', b2: '#6b4e41', hi: '#987260', lo: '#5a4035', seam: '#38251d' }); if (h > 0.88) stamp(X + 5, Y + 6, '......h....../.....hbd...../..h..hbd...../.hbd.hbbd..h../.hbdhhbbd.hbd./hbbdhbbbdhbbd./hbbdhbbbdhbbbd/dbbbdbbbddbbbd', { h: '#d6fff6', b: '#5fd8cc', d: '#2f8f98' });
      else if (h < 0.16) stamp(X + 2, Y, 'aaaaaaaaaa/a.a.a.a.a./.a..a..a../a.a.a.a.../..a...a.../.a..a...../a.a......./.a......../a.........', { a: '#d8d2dc' }, h > 0.08);
    },
    top(x, y, X, Y) { each((u, v) => { const n = NOISE(X + u + 333, Y + v + 333, 10); tset(X + u, Y + v, hc(n > 0.66 ? '#5f473a' : n < 0.3 ? '#4a362c' : '#543e33')); }); },
    sky() { tbox(0, 0, CN, CN, '#1d130e'); for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) if (hash(i, j, 3) < 0.45) { const x = i * 14 + (j & 1) * 7, y = j * 12; tbox(x + 1, y, 8, 6, '#251a14'); tbox(x, y + 1, 10, 4, '#251a14'); tbox(x + 2, y, 5, 1, '#30231b'); } } },
  snow: { rim: '#ffffff', out: '#2c4c76', bg: '#456a94',
    floor(x, y, X, Y, h) {
      const N = (a, b) => NOISE(X + a + 555, (Y + b) * 1.7 + 555, 24), I = (a, b) => NOISE(X + a + 901, (Y + b) * 1.5 + 901, 27) > 0.83; each((u, v) => { const n = N(u, v), ice = I(u, v); tset(X + u, Y + v, hc(ice ? !I(u, v - 1) ? '#86bcdf' : !I(u, v + 1) ? '#ffffff' : ((X + u + Y + v) % 26 + 26) % 26 < 3 || ((X + u + Y + v) % 26 + 26) % 26 === 5 ? '#dcf4fd' : '#aedaf1' : n < 0.36 ? N(u, v - 1) >= 0.36 ? '#c3d9ea' : '#d2e4f1' : n > 0.72 ? '#f1f8fc' : '#e4f0f8')); });
      for (let i = 0; i < h * 3 - 0.8; i++) { const [a, b] = spot(x, y, i, 6, 4), q = hash(x, y, 80 + i); if (I(a, b) || I(a + 3, b + 2)) continue; if (q < 0.35) stamp(X + a, Y + b, '.a./aaa/.a.', { a: '#ffffff' }); else if (q < 0.6) stamp(X + a, Y + b, '.ww./wwww/bbbb', { w: '#ffffff', b: '#bfd6e8' }); else tset(X + a, Y + b, hc('#bfd6e8')); }
    },
    path(x, y, X, Y) { slabs(x, y, X, Y, { t: ['#b9d4e8', '#b1cde3', '#c2dbec'], hi: '#dcebf6', lo: '#9bbad4', seam: '#82a4c4' }); },
    front(x, y, X, Y, h) { bricks(X, Y, 0, TP, 16, 8, { b: '#86b6dc', hi: '#b0d8f0', lo: '#6a9ac6', seam: '#4d7aa8' }); for (const a of [4, 5, 13]) for (let i = 0; i < 5; i++) if (h > 0.4) tset(X + a + i, Y + 21 - i - (a > 9 ? 6 : 0), hc('#d3eefb')); drips(X, Y, { b: '#f4fafd', b2: '#e2eef7', hi: '#ffffff', lo: '#c4dbec', sh: '#5f8fbd' }, 5, 4); if (h > 0.7) { const a = Math.floor((h - 0.7) * 50); stamp(X + a + 2, Y + 6, 'wab.wab/wab.wab/.a..wab/.a...a./.....a.', { w: '#ffffff', a: '#d3eefb', b: '#8fc4e6' }); } },
    top(x, y, X, Y) { each((u, v) => { const n = NOISE(X + u + 222, Y + v + 222, 14); tset(X + u, Y + v, hc(n > 0.62 ? '#ffffff' : n < 0.3 ? '#dceaf5' : '#eef6fb')); }); },
    sky() { tbox(0, 0, CN, CN, '#456a94'); for (let i = 0; i < 16; i++) { const x = Math.floor(hash(i, 1, 1) * 96), y = Math.floor(hash(i, 2, 1) * 96), w = 6 + Math.floor(hash(i, 3, 1) * 14); tbox(x, y, w, 1, '#4e749f'); tbox(x + 3, y + 2, w - 4, 1, '#3f638c'); } } },
  lava: { rim: '#c06a5a', out: '#1a0b10', bg: '#963214',
    floor(x, y, X, Y, h) {
      slabs(x, y, X, Y, { t: ['#6c515a', '#664b54', '#725760'], hi: '#80636d', lo: '#573f48', seam: '#432f37' });
      if (h > 0.88) stamp(X + 4, Y + 6, h > 0.94 ? 'ab............/.ab....ba..../..abb.bcb.ba./...bccb.bccb./....bb...bb../.....b......./....ba.......' : '......ba....../.....bc......./..ba.bcb....../.bccccbcba..../ab..bb..bccb../.........bbba./..........a...', { a: '#a8402a', b: '#ff7a2a', c: '#ffd45a' }); else if (h < 0.09) crack(X + 7, Y + 7, h * 9, '#4b353e', '#80636d');
    },
    path(x, y, X, Y) { cobble(X, Y, 0, TP, 12, 8, { b: '#8f6c66', b2: '#84625d', hi: '#ab867d', lo: '#735450', seam: '#4d3634' }); },
    front(x, y, X, Y, h) {
      bricks(X, Y, 0, TP, 12, 6, { b: '#80484a', hi: '#a4625c', lo: '#663739', seam: '#371b20' });
      if (h > 0.84) for (let v = 0; v < TP - 2; v++) { const a = 11 + jag(v * 3 + x), w = v < 4 ? 4 : v > 17 ? 6 : 3; tbox(X + a - (w >> 1) - 1, Y + v, w + 2, 1, '#b8381a'); tbox(X + a - (w >> 1), Y + v, w, 1, '#ff7a2a'); tbox(X + a - (w >> 1) + 1, Y + v, Math.max(1, w - 2), 1, '#ffd45a'); }
      else if (h < 0.12) stamp(X + 6, Y + 6, '.o.....o./ooo...ooo/oooooooo./.oeeoeeo./.oeyoyeo./.ooooooo./..otototo/..ooooo..', { o: '#4b262b', e: '#2a1116', y: '#ffb13d', t: '#e8d8c8' });
    },
    top(x, y, X, Y) { each((u, v) => { const n = NOISE(X + u + 111, Y + v + 111, 9); tset(X + u, Y + v, hc(n > 0.7 ? '#5a343b' : n < 0.28 ? '#43262e' : '#4d2d34')); }); },
    sky() { tbox(0, 0, CN, CN, '#963214'); each2((x, y) => { const n = wnoise(x, y, 5, 7); return n < 0.9 ? '#ee8233' : n < 2.2 ? '#c24c1d' : n > 7 ? '#7d2912' : 0; }); } },
  sea: { rim: '#8cc6ea', out: '#0f2540', bg: '#11395a',
    floor(x, y, X, Y, h) {
      each((u, v) => { const n = worley(X + u, Y + v, 19, 5); tset(X + u, Y + v, hc(n < 1 ? '#87d3cf' : n < 2 ? '#7bcaca' : n > 8 ? '#69bbbf' : '#70c1c4')); });
      const [a, b] = spot(x, y, 1, 9, 8); if (h > 0.93) stamp(X + a, Y + b, '...a.../...a.../aaaaaaa/.aabaa./..aaa../.aa.aa./.a...a.', { a: '#ff8a6a', b: '#ffb79a' }); else if (h > 0.87) stamp(X + a, Y + b, '.aabaa./abababa/abababa/.ababa./..aba../.ccccc.', { a: '#fff2dc', b: '#e8bfa0', c: '#4f9aa2' }); else if (h > 0.8) stamp(X + a, Y + b, '.g..../.gg..g/..g.gg/g.g.g./gggg../.ggg..', { g: '#3f9a78' }, h > 0.84); else if (h < 0.12) stamp(X + a, Y + b, '.hh../hbbd./.ddd.', { h: '#a8dcd6', b: '#7fb0b0', d: '#4a8e98' });
    },
    path(x, y, X, Y) { planks(X, Y, 0, TP, { b: '#a88f6e', b2: '#9c8463', hi: '#c6ad88', lo: '#877050', seam: '#57452f' }); },
    front(x, y, X, Y, h) {
      planks(X, Y, 0, TP, { b: '#4579ad', b2: '#3e6fa1', hi: '#6a9fd0', lo: '#355f8d', seam: '#1f416a' }, 6); if ((x % 4 + 4) % 4 === 1) stamp(X + 6, Y + 5, '...oooooo.../..oyyyyyyo../.oyybbbbyyo./oyybwwbbbyyo/oybbwbbbbbyo/oybbbbbbbbyo/oybbbbbbdbyo/oyybbbbddyyo/.oyybbbbyyo./..oyyyyyyo../...oooooo...', { o: '#1f416a', y: '#e0b95a', b: '#8fe0f8', w: '#ffffff', d: '#5cb4dc' });
      else if (h > 0.75) { const [a, b] = spot(x, y, 2, 6, 7); stamp(X + a, Y + b + 3, '.aa.../abba../abba.a/.aa.ab', { a: '#dfe9ee', b: '#9db4c4' }); }
    },
    top(x, y, X, Y, h) { planks(X, Y, 0, TP, { b: '#31598a', b2: '#2d527f', hi: '#3c6799', lo: '#2a4c76', seam: '#234169' }, 8); if (h > 0.72) stamp(X + 5, Y + 6, h > 0.86 ? 'a..a..a/a.aa.aa/aaba.a./.abaaa./..aba../..aa...' : '..g.g../g.g.g.g/gggggg./.gghgg./..ggg..', { a: '#ff7a94', b: '#ffb0c0', g: '#3fae86', h: '#7fdcae' }); },
    sky() { tbox(0, 0, CN, CN, '#11395a'); for (let i = 0; i < 18; i++) { const x = Math.floor(hash(i, 1, 1) * 96), y = Math.floor(hash(i, 2, 1) * 96), w = 5 + Math.floor(hash(i, 3, 1) * 10); tbox(x, y, w, 1, '#174768'); tbox(x + w, y + 1, 4, 1, '#174768'); } for (let i = 0; i < 6; i++) stamp(Math.floor(hash(i, 5, 1) * 96), Math.floor(hash(i, 6, 1) * 96), '.a./a.a/.a.', { a: '#1f5478' }); } },
  candy: { rim: '#ffd9ea', out: '#5a2242', bg: '#a9447a',
    floor(x, y, X, Y, h) {
      const p = (x + y) & 1; slab(X, Y, TP, TP, p ? '#ffd4e4' : '#ffe6f0', { hi: p ? '#ffe9f2' : '#fff7fb', lo: p ? '#f7bfd6' : '#fbd3e3', seam: '#efaecb' });
      if (h > 0.55) for (let i = 0; i < 1 + (h * 40) % 3; i++) { const [a, b] = spot(x, y, i, 5, 5), q = hash(x, y, 80 + i), c = ['#ff6aa8', '#58c4f5', '#ffc838', '#8adf72', '#b98aff'][Math.floor(q * 50) % 5]; stamp(X + a, Y + b, q < 0.35 ? 'aa/' + '.a' : q < 0.7 ? 'aaa' : 'a/a/a', { a: c }); } if (h < 0.045) stamp(X + 5, Y + 7, 'c....aaaa....c/cc.aawwaaaa.cc/cccabwaaabaccc/cccaabbbbaaccc/cc.abaaaaba.cc/c....bbbb....c', { a: '#ff6aa8', b: '#d8447f', w: '#ffd0e4', c: '#ffa6cb' });
    },
    path(x, y, X, Y) { each((u, v) => { const a = u % 12, b = v % 12; tset(X + u, Y + v, hc(a === 0 || b === 0 ? '#ffe6ba' : a === 11 || b === 11 ? '#c8924c' : a === 1 || b === 1 ? '#c8924c' : a === 2 || b === 2 ? '#dba75f' : '#efc786')); }); },
    front(x, y, X, Y, h) { bricks(X, Y, 0, TP, 12, 8, { b: '#a5643e', hi: '#c98a5e', lo: '#87492b', seam: '#5c2f1b' }); if (h > 0.72) stamp(X + 8, Y + 11, '..www../.wrrrw./wrwwwrw/wrwrwrw/wrwwrrw/.wrrrw./..www..', { w: '#ffffff', r: h > 0.86 ? '#ff5a94' : '#58c4f5' }); drips(X, Y, { b: '#ff9fca', b2: '#ff8ebf', hi: '#ffc6e0', lo: '#e477ab', sh: '#6b371f' }, 6, 7); },
    top(x, y, X, Y) { tbox(X, Y, TP, TP, '#ffa6ce'); for (let i = 0; i < 4; i++) { const [a, b] = spot(x, y, i, 4, 4), q = hash(x, y, 90 + i); stamp(X + a, Y + b, q < 0.4 ? 'aa/.a' : q < 0.7 ? 'aaa' : 'a/a', { a: ['#ffffff', '#58c4f5', '#ffd84a', '#8adf72', '#ff5a94'][Math.floor(q * 50) % 5] }); } },
    sky() { tbox(0, 0, CN, CN, '#a9447a'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 24 + (j & 1) * 12, y = j * 24 + 12; stamp(x, y, '..aaaa../.a....a./a..aa..a/a.a..a.a/a.a....a/a..aaaa.', { a: '#b5528a' }, hash(i, j, 1) > 0.5); } } },
  metal: { rim: '#a2b1d0', out: '#121726', bg: '#1a2030',
    floor(x, y, X, Y, h) {
      const P = { t: ['#7c879d', '#768198', '#838ea4'], hi: '#96a2b7', lo: '#667189', seam: '#525d74' }; slabs(x, y, X, Y, P);
      if (h > 0.955) { slab(X, Y, TP, TP, '#6f7a91', P); for (let i = 5; i < 20; i += 4) { tbox(X + 4, Y + i, 16, 2, '#3a4358'); tbox(X + 4, Y + i + 2, 16, 1, '#96a2b7'); } } else if (h > 0.925) { slab(X, Y, TP, TP, '#7c879d', P); each((u, v) => { if (u > 2 && u < 21 && v > 6 && v < 17) tset(X + u, Y + v, hc((u + v) % 8 < 4 ? '#e8b53a' : '#454c60')); }); tbox(X + 3, Y + 6, 18, 1, '#525d74'); tbox(X + 3, Y + 17, 18, 1, '#96a2b7'); } else for (const [a, b] of [[4, 4], [18, 4], [4, 18], [18, 18]]) { tset(X + a, Y + b, hc('#aab5c8')); tset(X + a + 1, Y + b + 1, hc('#5b667d')); }
    },
    path(x, y, X, Y) { each((u, v) => { const a = (X + u) % 12, b = (Y + v) % 12, k = a < 6 === b < 6, p = a % 6, q = b % 6, on = k ? p + q === 5 || p + q === 4 && p && q : p === q || p === q + 1 && q; tset(X + u, Y + v, hc(on && p < 5 && q < 5 ? (k ? p + q === 4 : p === q + 1) ? '#bcb7a2' : '#a7a28d' : '#89846f')); }); for (const i of [0, 23]) if (!(X / TP + (i ? 1 : 0) & 3)) { tbox(X + i, Y, 1, TP, '#5c594b'); } if (!(y & 3)) tbox(X, Y, TP, 1, '#5c594b'); },
    front(x, y, X, Y, h) {
      const P = { hi: '#8292b6', lo: '#4a5472', seam: '#2a314a' }, k = (x % 3 + 3) % 3; slab(X, Y + 1, TP, 19, '#606d90', P); tbox(X, Y + 20, TP, 4, '#454e6a'); tbox(X, Y + 20, TP, 1, '#8292b6'); for (const [a, b] of [[3, 4], [20, 4], [3, 16], [20, 16]]) tset(X + a, Y + b, hc('#a9b6d4'));
      if (k === 0) { tbox(X + 6, Y + 6, 12, 9, '#2a314a'); for (let i = 7; i < 15; i += 3) { tbox(X + 7, Y + i, 10, 1, '#8292b6'); tbox(X + 7, Y + i + 1, 10, 1, '#4a5472'); } } else if (k === 1 && h > 0.35) { stamp(X + 8, Y + 5, '.oooooo./oggggggo/ogwggggo/oggggggo/oggggggo/.oooooo./..ossoo./...oo...', { o: '#2a314a', g: h > 0.7 ? '#ff5a4a' : '#5ef0c8', w: '#ffffff', s: '#8292b6' }); } else if (k === 2) { tbox(X + 5, Y + 1, 5, 19, '#2a314a'); tbox(X + 6, Y + 1, 3, 19, '#b9834a'); tbox(X + 6, Y + 1, 1, 19, '#e2b070'); tbox(X + 4, Y + 9, 7, 3, '#8292b6'); tbox(X + 4, Y + 11, 7, 1, '#4a5472'); }
    },
    top(x, y, X, Y) { slab(X, Y, TP, TP, '#434c66', { hi: '#525d7a', lo: '#3a4259', seam: '#333a50' }); tset(X + 4, Y + 4, hc('#6f7c9c')); tset(X + 19, Y + 19, hc('#6f7c9c')); },
    sky() { tbox(0, 0, CN, CN, '#1a2030'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 24, y = j * 24, q = hash(i, j, 4); tbox(x + 1, y + 1, 22, 22, '#1e2536'); tbox(x + 2, y + 1, 20, 1, '#252d40'); if (q < 0.25) tset(x + 6, y + 8, hc('#5ef0c8')); else if (q < 0.45) { tbox(x + 5, y + 12, 14, 1, '#2a3349'); tbox(x + 5, y + 14, 9, 1, '#2a3349'); } } } },
};
// 細胞紋(水波、岩漿):離兩個最近的點差多少,差越小越靠近交界
const WLX = new Float32Array(9), worley = (x, y, q, s, mod = 0) => { const i = Math.floor(x / q), j = Math.floor(y / q); let a = 1e9, b = 1e9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const I = mod ? ((i + u) % mod + mod) % mod : i + u, J = mod ? ((j + v) % mod + mod) % mod : j + v, dx = (i + u + 0.15 + hash(I, J, s) * 0.7) * q - x, dy = (j + v + 0.15 + hash(I, J, s + 1) * 0.7) * q - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.sqrt(b) - Math.sqrt(a); };
const wnoise = (x, y, n, s) => worley(x, y, CN / n, s, n), each2 = fn => { for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) { const c = fn(x, y); if (c) tset(x, y, hc(c)); } };
const OUTSKY = {}; function skyOf(d) { // 牆外面的圖案:96×96 點一個循環,空的地方全部共用同一張
  let s = OUTSKY[d]; if (s) return s; const c = document.createElement('canvas'); c.width = c.height = CN; TWR = 1; TART[d].sky(); TWR = 0; c.getContext('2d').putImageData(TIM, 0, 0); return OUTSKY[d] = { c, d: TO.slice() };
}
function chunk(m, cx, cy) {
  const key = (cy + 50) * 1000 + cx + 50; let c = m.chunks.get(key); if (c) { m.chunks.delete(key); m.chunks.set(key, c); return c; }
  const A = TART[m.th.deco], sky = skyOf(m.th.deco); let any = 0; for (let y = cy * CH - 2; y < cy * CH + CH + 2 && !any; y++) for (let x = cx * CH - 1; x < cx * CH + CH + 1; x++) if (tileAt(m, x, y)) { any = 1; break; }
  if (!any) { m.chunks.set(key, sky.c); return sky.c; }
  TX0 = cx * CN; TY0 = cy * CN; TO.set(sky.d); for (let y = cy * CH; y < cy * CH + CH; y++) for (let x = cx * CH; x < cx * CH + CH; x++) drawTile(m, x, y, A, sky);
  if (m.chunks.size >= CHMAX) { const k = m.chunks.keys().next().value; c = m.chunks.get(k); m.chunks.delete(k); if (c === sky.c) c = null; } if (!c) { c = document.createElement('canvas'); c.width = c.height = CN; } c.getContext('2d').putImageData(TIM, 0, 0); m.chunks.set(key, c); return c;
}
const isFront = (m, x, y) => !tileAt(m, x, y) && tileAt(m, x, y + 1) > 0; // 正面朝著玩家的牆
function isTop(m, x, y) { // 看得到牆頂的地方:房間外面一圈,正面牆的上面再加一格
  if (tileAt(m, x, y) || tileAt(m, x, y + 1)) return false; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) if (tileAt(m, x + i, y + j)) return true; return false;
}
function drawTile(m, x, y, A, sky) {
  const t = tileAt(m, x, y), X = x * TP, Y = y * TP, h = hash(x, y); tclip(X, Y, TP, TP);
  if (t) {
    if (t >= 2) A.path(x, y, X, Y, h, m); else A.floor(x, y, X, Y, h);
    const up = !tileAt(m, x, y - 1), lf = !tileAt(m, x - 1, y), ul = !tileAt(m, x - 1, y - 1); if (up || lf || ul) for (let v = 0; v < TP; v++) for (let u = 0; u < TP; u++) { const a = up ? v < 6 ? 0.74 : v < 8 ? 0.88 : 1 : ul && !lf && v < 6 && u < 3 ? 0.88 : 1, b = lf ? u < 2 ? 0.74 : u < 4 ? 0.88 : 1 : 1, k = Math.min(a, b); if (k < 1) tmul(X + u, Y + v, k); }
    return;
  }
  if (isFront(m, x, y)) {
    A.front(x, y, X, Y, h); const thin = tileAt(m, x, y - 1), L = tileAt(m, x - 1, y), R = tileAt(m, x + 1, y); if (thin) { tbox(X, Y, TP, 7, A.rim); tbox(X, Y, TP, 1, A.out); tclip(X, Y + 2, TP, 5); A.top(x, y, X, Y, h); tclip(X, Y, TP, TP); }
    for (let u = 0; u < TP; u++) { tmul(X + u, Y + TP - 3, 0.8); tmul(X + u, Y + TP - 2, 0.8); } tbox(X, Y + TP - 1, TP, 1, A.out); if (isTop(m, x - 1, y)) for (let v = 0; v < TP - 1; v++) for (let u = 0; u < 3; u++) tmul(X + u, Y + v, 0.72); if (L) tbox(X, Y, 1, TP, A.out); if (R || isTop(m, x + 1, y)) tbox(X + TP - 1, Y, 1, TP, A.out); return;
  }
  if (isTop(m, x, y)) {
    A.top(x, y, X, Y, h); const N = isTop(m, x, y - 1), S = isTop(m, x, y + 1), W = isTop(m, x - 1, y), E = isTop(m, x + 1, y);
    if (!S) tbox(X, Y + TP - 1, TP, 1, A.rim); if (!W) tbox(X + 1, Y, 1, TP, A.rim); if (!E) tbox(X + TP - 2, Y, 1, TP, A.rim); if (!N) tbox(X, Y + 1, TP, 1, A.rim); if (!N) tbox(X, Y, TP, 1, A.out); if (!W) tbox(X, Y, 1, TP, A.out); if (!E) tbox(X + TP - 1, Y, 1, TP, A.out);
    for (const [a, b, i, j] of [[N && W, -1, -1], [N && E, 1, -1], [S && W, -1, 1], [S && E, 1, 1]].map(q => [q[0], 0, q[1], q[2]])) if (a && !isTop(m, x + i, y + j)) { const p = i < 0 ? X : X + TP - 1, q = j < 0 ? Y : Y + TP - 1; tset(p - i, q, hc(A.rim)); tset(p, q - j, hc(A.rim)); tset(p - i, q - j, hc(A.rim)); tset(p, q, hc(j > 0 && tileAt(m, x + i, y + j + 1) ? A.rim : A.out)); } return;
  }
  if (isTop(m, x, y - 1)) { // 牆的外側:往下慢慢看不見
    A.front(x, y, X, Y, 0.5); const L = isTop(m, x - 1, y - 1), R = isTop(m, x + 1, y - 1); for (let v = 0; v < TP; v++) for (let u = 0; u < TP; u++) { const gone = v > 19 || v > 16 && (u + v & 1) || v > 13 && !(u + v & 3 || v & 1); if (gone) tset(X + u, Y + v, sky.d[((Y + v) % CN + CN) % CN * CN + ((X + u) % CN + CN) % CN]); else tmul(X + u, Y + v, v > 9 ? 0.5 : 0.64); } if (!L) tbox(X, Y, 1, 14, A.out); if (!R) tbox(X + TP - 1, Y, 1, 14, A.out);
  }
}
// 每一幀最多先做一塊快走到的地板,或一張等一下會用到的旋轉圖,避免走一走突然頓一下
const warmQ = [];
function prewarm(m, x0, x1, y0, y1) {
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if ((x < x0 || x > x1 || y < y0 || y > y1) && !m.chunks.has((y + 50) * 1000 + x + 50)) { chunk(m, x, y); return; }
  if (warmQ.length) warmQ.pop()(); else for (const p of G.players) warmUlt(p); // 範圍變大時大道具也跟著變大,閒下來先算好
}
function warmShots(p) { for (const ev of [0, 1]) { const W = WPN[ownId(p.h, ev)]; for (const w of [W, W.also, ev ? 0 : p.W2]) if (w && w.spr && ART_B[w.spr]) for (let r = 0; r < ROT; r++) warmQ.push(() => pix(bspr(w.spr), (w.sc || 1) * ART, (w.sc || 1) * ART, r * TAU / ROT)); } }
