// ---------- 第 9~12 關的場景:障礙物、陷阱、地板和牆壁 ----------
Object.assign(PROPS, {
  cactusp: { solid: 1, r: 18, h: 78, obs: 1 }, obelisk: { solid: 1, r: 23, h: 98, obs: 1 }, totem: { solid: 1, r: 21, h: 100, obs: 1 }, bigleaf: { solid: 1, r: 20, h: 58, obs: 1 }, column: { solid: 1, r: 25, h: 106, obs: 1 }, cloudp: { solid: 1, r: 30, h: 56, obs: 1 }, gemp: { solid: 1, r: 26, h: 80, obs: 1 }, pod: { solid: 1, r: 25, h: 92, obs: 1 },
  sunpl: { r: 28, flat: 1, h: 30, lab: '太陽石板' }, thornv: { r: 28, flat: 1, h: 30, lab: '荊棘叢' }, zapcl: { r: 28, flat: 1, h: 30, lab: '小雷雲' }, plasma: { r: 28, flat: 1, h: 30, lab: '電漿噴口' },
});
Object.assign(TART, {
  desert: { rim: '#f8dca0', out: '#4a2a14', bg: '#b87c3c',
    floor(x, y, X, Y, h) {
      each((u, v) => { const a = X + u, b = Y + v, w = b + NOISE(a + 60, b + 60, 30) * 26 + NOISE(a + 9, b + 300, 11) * 5, m = ((w % 13) + 13) % 13; tset(a, b, hc(m < 1.2 ? '#d6b274' : m < 2.4 ? '#f2d9a2' : NOISE(a + 500, b + 500, 40) > 0.62 ? '#e9cc92' : '#e4c587')); });
      const [a, b] = spot(x, y, 1, 10, 8); if (h > 0.955) stamp(X + a, Y + b, '.ww......./wwww..w.w./wowowwwwww/wwww..w.w./.ww.......', { w: '#fff6e0', o: '#7a5028' }, h > 0.98); else if (h > 0.9) stamp(X + a, Y + b, '.hh../hbbd./.ddd.', { h: '#f6e2b4', b: '#c8a068', d: '#9a7040' }); else if (h > 0.86) stamp(X + a, Y + b, '..g.../g.g.g./.ggg../..g...', { g: '#8aa050' }); else if (h < 0.05) stamp(X + a, Y + b, 'hb/dd', { h: '#f6e2b4', b: '#c8a068', d: '#9a7040' });
    },
    path(x, y, X, Y, h) {
      slabs(x, y, X, Y, { t: ['#cf9f62', '#c8965a', '#d8aa6e'], hi: '#ecc890', lo: '#a87a44', seam: '#7c5229' });
      if (h > 0.8) stamp(X + 7, Y + 8, ['.aaaaa./a.ooo.a/aooooo./.aaaaa./.a..a../a....a.', '..aa.../.a..a../..aa.../aaaaaa./..aa.../..aa.../..aa...', 'a.....a/.a.a.a./..aaa../.aaaaa./..aaa../.a...a.'][Math.floor(h * 100) % 3], { a: '#8a5c30', o: '#2f62b8' });
    },
    front(x, y, X, Y, h) {
      bricks(X, Y, 0, TP, 24, 10, { b: '#cc995c', hi: '#ecc488', lo: '#aa7844', seam: '#75491f' }); tbox(X, Y, TP, 5, '#2f62b8'); tbox(X, Y, TP, 1, '#7ab0f0'); tbox(X, Y + 5, TP, 1, '#75491f'); for (let i = 2; i < TP; i += 6) tbox(X + i, Y + 2, 2, 2, '#ffd23a');
      const k = Math.floor(h * 60) % 6, A = { a: '#7c4e22', o: '#2f62b8', r: '#c8402e', y: '#ffd23a' }; if (k < 5) stamp(X + 6, Y + 9, ['...aaaaaa.../.aaoooooaa../aaoowwoooaaa/.aaoooooaa../...aaaaaa.../..a...a...../.aa....aa.../........aaa.', '....aaa...../...a...a..../...a...a..../....aaa...../..aaaaaaa.../....yyy...../....yyy...../....yyy...../....aaa.....', '..aa......../.aaaa...a.../..aaaaaaaa../...aaaaaaaa./....aaaaa.../.....a.a..../....aa.aa...', '....rrr...../...rrrrr..../...rryrr..../....rrr...../aaa..a..aaa./.aaaaaaaaa../...aaaaa....', '...aa......./..aaaa....../..oaaa....../...aaaa...../..yyyyy...../..aaaaaa..../..aa..aa..../..aa..aa....'][k], Object.assign({ w: '#ffffff' }, A));
    },
    top(x, y, X, Y) { slabs(x, y, X, Y, { t: ['#b98850', '#b28049'], hi: '#cc9c62', lo: '#a0703c', seam: '#8a5c2e' }, 0); },
    sky() { tbox(0, 0, CN, CN, '#b87c3c'); each2((x, y) => { const w = y + Math.sin(x / CN * TAU) * 7 + Math.sin(x / CN * TAU * 2 + 1) * 3, m = ((w % 32) + 32) % 32; return m < 1.5 ? '#dcaa62' : m < 8 ? '#c68c48' : m > 25 ? '#a46a30' : 0; }); } },
  jungle: { rim: '#8fd070', out: '#0f2a1c', bg: '#123c2c',
    floor(x, y, X, Y, h) {
      slabs(x, y, X, Y, { t: ['#64806a', '#5d7863', '#6b8871'], hi: '#80a083', lo: '#4c6654', seam: '#365040' });
      each((u, v) => { const n = NOISE(X + u + 240, Y + v + 240, 26) + NOISE(X + u + 31, Y + v + 31, 7) * 0.3; if (n > 0.92) tset(X + u, Y + v, hc(n > 1.02 ? '#6fae52' : n > 0.95 ? '#5d9a48' : '#467c3c')); });
      const [a, b] = spot(x, y, 1, 9, 8); if (h > 0.93) stamp(X + a, Y + b, '.g..g..g./.gg.g.gg./..ggggg../gg.ggg.gg/.ggggggg./...ggg...', { g: '#86cc5c' }, h > 0.96); else if (h > 0.9) stamp(X + a, Y + b, '.pp.pp./ppppppp/ppyyypp/.pyyyp./ppppppp/.pp.pp.', { p: '#ff7ab0', y: '#ffe14d' }); else if (h < 0.06) crack(X + 7, Y + 7, h * 12, '#3a5444', '#86a68a');
    },
    path(x, y, X, Y) { cobble(X, Y, 0, TP, 12, 9, { b: '#b09a6c', b2: '#a48e60', hi: '#cdb988', lo: '#8a7448', seam: '#4e5a38' }); },
    front(x, y, X, Y, h) {
      bricks(X, Y, 0, TP, 24, 12, { b: '#7a8f74', hi: '#9cb294', lo: '#5f7460', seam: '#33493a' }); const k = Math.floor(h * 70) % 7;
      if (k === 0) stamp(X + 5, Y + 7, 'oooooooooooooo/obbbbbbbbbbbbo/obyyobbbbyyobo/obyyobbbbyyobo/obbbbbbbbbbbbo/obbbbbllbbbbbo/obbbbbllbbbbbo/obbrrrrrrrrbbo/obbwrwrwrwrbbo/obbrrrrrrrrbbo/obbbbbbbbbbbbo/oooooooooooooo', { o: '#33493a', b: '#93a986', y: '#ffd23a', l: '#5f7460', r: '#7a2a30', w: '#ffffff' });
      else if (k < 5) { const P = { a: '#3f8a3c', b: '#74c254', p: '#ff7ab0' }; for (const [i, l] of [[2 + k * 2, 13], [9 + k, 19], [16 + (k & 1) * 3, 11]]) for (let v = 0; v < l; v++) { tset(X + i + (v >> 2 & 1), Y + v, hc(P.a)); if (v % 4 === 1) { tset(X + i + 1 + (v >> 2 & 1), Y + v, hc(P.b)); tset(X + i + 2 + (v >> 2 & 1), Y + v + 1, hc(P.b)); } if (v % 4 === 3) { tset(X + i - 1 + (v >> 2 & 1), Y + v, hc(P.b)); tset(X + i - 2 + (v >> 2 & 1), Y + v + 1, hc(P.b)); } } }
      drips(X, Y, { b: '#4f9a46', b2: '#418641', hi: '#8ad068', lo: '#2f6a38' }, 3, 4);
    },
    top(x, y, X, Y) { leaves(X, Y, 0, TP, { h: '#5cb04e', b: '#38883f', d: '#235f33', h2: '#8ad068' }, 9, 7); },
    sky() { tbox(0, 0, CN, CN, '#123c2c'); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * 16 + (j & 1) * 8 + Math.floor(hash(i, j, 1) * 5), y = j * 16 + Math.floor(hash(i, j, 2) * 4); tdisc(x, y + 1, 9, '#0d3024'); tdisc(x, y, 7, '#184a34'); for (let q = -5; q < 6; q++) { tset(x + q, y - Math.abs(q), hc('#226044')); if (q % 2) tset(x + q, y - Math.abs(q) + 2, hc('#226044')); } if (hash(i, j, 5) > 0.88) stamp(x - 2, y - 3, '.p.p./ppppp/.pyp./ppppp/.p.p.', { p: '#c85a8a', y: '#ffd23a' }); } } },
  cloud: { rim: '#fff4c4', out: '#3a4f8a', bg: '#6cb2ee',
    floor(x, y, X, Y, h) {
      const p = (x + y) & 1; slab(X, Y, TP, TP, p ? '#f3ebda' : '#e9dfca', { hi: '#fffaf0', lo: p ? '#ddd0b6' : '#d5c7ab', seam: '#c4b392' });
      if (h > 0.9) { const c = '#eac25a'; for (let i = 0; i < 6; i++) { tset(X + 12 + i, Y + 6 + i, hc(c)); tset(X + 11 - i, Y + 6 + i, hc(c)); tset(X + 12 + i, Y + 17 - i, hc(c)); tset(X + 11 - i, Y + 17 - i, hc(c)); } tbox(X + 11, Y + 11, 2, 2, '#7ab6ee'); } else if (h < 0.06) stamp(X + 5, Y + 9, '...wwww...../.wwwwwwww.w./wwwwwwwwwwww/.bbbbbbbbbb.', { w: '#ffffff', b: '#c8dcf0' });
    },
    path(x, y, X, Y, h, m) {
      slab(X, Y, TP, TP, (x + y) & 1 ? '#8ec2f0' : '#9accf4', { hi: '#c2e2fb', lo: '#74a8dc', seam: '#6699d0' }); if (h > 0.75) stamp(X + 9, Y + 8, '...a.../...a.../.aaaaa./..aaa../..a.a../.a...a.', { a: '#fff0b0' });
      const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1; if (side(0, -1)) { tbox(X, Y, TP, 2, '#f0c84e'); tbox(X, Y + 2, TP, 1, '#b08a2e'); } if (side(0, 1)) { tbox(X, Y + TP - 3, TP, 2, '#f0c84e'); tbox(X, Y + TP - 1, TP, 1, '#b08a2e'); } if (side(-1, 0)) { tbox(X, Y, 2, TP, '#f0c84e'); tbox(X + 2, Y, 1, TP, '#b08a2e'); } if (side(1, 0)) { tbox(X + TP - 3, Y, 2, TP, '#f0c84e'); tbox(X + TP - 1, Y, 1, TP, '#b08a2e'); }
    },
    front(x, y, X, Y, h) {
      const k = (x % 3 + 3) % 3; tbox(X, Y, TP, TP, k ? '#c9d8f0' : '#f4f0ff'); if (k) { slab(X, Y + 5, TP, TP - 5, '#cfdcf3', { hi: '#e8f0fc', lo: '#aabfe2', seam: '#8fa6d0' }); if (h > 0.45) stamp(X + 7, Y + 7, '..oooooo../.osssssso./osswwsssso/oswwwwssso/osssssswwo/osssswwwwo/osssssssso/oooooooooo', { o: '#b08a2e', s: '#5aa4e8', w: '#ffffff' }); } else { tbox(X + 3, Y + 5, 18, TP - 5, '#fffdf6'); for (const u of [6, 10, 14]) tbox(X + u, Y + 6, 2, TP - 6, '#dcd8ee'); tbox(X + 17, Y + 5, 4, TP - 5, '#c4c0e0'); tbox(X, Y + 5, 3, TP - 5, '#9fb2da'); tbox(X + 21, Y + 5, 3, TP - 5, '#9fb2da'); }
      tbox(X, Y, TP, 4, '#ffd23a'); tbox(X, Y, TP, 1, '#fff4b8'); tbox(X, Y + 4, TP, 1, '#b8862a'); for (let u = -6; u < TP + 6; u += 6) { const r = 3 + Math.floor(hash(X + u, y, 33) * 3); tdisc(X + u + 3, Y + TP - 1, r + 1, '#c4d8f2'); } for (let u = -6; u < TP + 6; u += 6) { const r = 3 + Math.floor(hash(X + u, y, 33) * 3); tdisc(X + u + 3, Y + TP, r, '#ffffff'); }
    },
    top(x, y, X, Y) { each((u, v) => { const n = NOISE(X + u + 180, Y + v + 180, 12); tset(X + u, Y + v, hc(n > 0.6 ? '#ffffff' : n < 0.3 ? '#cfe2f7' : '#e8f2fd')); }); },
    sky() { tbox(0, 0, CN, CN, '#6cb2ee'); for (const [x, y, s] of [[18, 20, 1], [66, 44, 1.3], [30, 76, 0.9]]) { for (const [c, d] of [['#8ec8f6', 2], ['#cfe8fd', 0]]) for (const [a, b, r] of [[-10, 0, 5], [-3, -3, 7], [6, -1, 6], [12, 1, 4]]) tdisc(Math.round(x + a * s), Math.round(y + b * s + d), r * s, c); for (const [a, b, r] of [[-4, -4, 4], [5, -2, 3]]) tdisc(Math.round(x + a * s), Math.round(y + b * s), r * s, '#ffffff'); } } },
  space: { rim: '#a48cf4', out: '#0c0820', bg: '#0e0a26',
    floor(x, y, X, Y, h) {
      const P = { t: ['#403d6a', '#3b3864', '#464372'], hi: '#565288', lo: '#322f56', seam: '#252244' }; slabs(x, y, X, Y, P);
      if (h > 0.95) { slab(X, Y, TP, TP, '#35325a', P); tdisc(X + 12, Y + 12, 7, '#252244'); tdisc(X + 12, Y + 12, 5, '#2f8fb0'); tdisc(X + 12, Y + 12, 3, '#8ff4ff'); } else if (h > 0.9) { slab(X, Y, TP, TP, '#403d6a', P); for (let i = 6; i < 19; i += 4) tbox(X + 5, Y + i, 14, 2, i % 8 ? '#c84a98' : '#6a4ab8'); } else if (h < 0.05) stamp(X + 7, Y + 8, 'c.....c/.c...c./..ccc../..ccc../.c...c./c.....c', { c: '#5a56a0' });
    },
    path(x, y, X, Y, h, m) {
      slab(X, Y, TP, TP, '#4a5a8c', { hi: '#6478b0', lo: '#3a4872', seam: '#2a3558' }); tbox(X + 6, Y + 6, 12, 12, '#3f4e7c'); tbox(X + 6, Y + 6, 12, 1, '#2f3c64'); tbox(X + 6, Y + 17, 12, 1, '#5a6ca0'); if ((x + y & 3) === 0) { tbox(X + 9, Y + 11, 6, 2, '#5ff0ff'); }
      const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1; if (side(0, -1)) tbox(X, Y + 1, TP, 2, '#4ae0f4'); if (side(0, 1)) tbox(X, Y + TP - 3, TP, 2, '#4ae0f4'); if (side(-1, 0)) tbox(X + 1, Y, 2, TP, '#4ae0f4'); if (side(1, 0)) tbox(X + TP - 3, Y, 2, TP, '#4ae0f4');
    },
    front(x, y, X, Y, h) {
      const P = { hi: '#8478cc', lo: '#443a80', seam: '#1c163c' }, k = (x % 4 + 4) % 4; slab(X, Y + 3, TP, 21, '#5c5098', P); tbox(X, Y, TP, 3, '#2a2250'); tbox(X, Y + 1, TP, 1, k & 1 ? '#5ff0ff' : '#ff5ab8'); tbox(X, Y + 20, TP, 2, '#ff5ab8'); tbox(X, Y + 22, TP, 1, '#8a2a68');
      if (k === 1) { tbox(X + 3, Y + 6, 18, 12, '#1c163c'); tbox(X + 4, Y + 7, 16, 10, '#0e0a26'); for (let i = 0; i < 5; i++) tset(X + 5 + Math.floor(hash(x, i, 71) * 14), Y + 8 + Math.floor(hash(x, i, 72) * 8), hc('#ffffff')); if (h > 0.5) { tdisc(X + 14, Y + 12, 3, '#ff9a4a'); tbox(X + 9, Y + 12, 11, 1, '#ffe0a0'); } } else if (k === 3) { tbox(X + 6, Y + 6, 12, 11, '#1c163c'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tbox(X + 8 + i * 3, Y + 8 + j * 3, 2, 2, ['#5ff0ff', '#ff5ab8', '#ffe14d', '#7be04a', '#3a3270'][Math.floor(hash(x * 3 + i, j, 73) * 5)]); }
    },
    top(x, y, X, Y) { slab(X, Y, TP, TP, '#332c5e', { hi: '#443c78', lo: '#2a244e', seam: '#211b40' }); if ((x + y & 3) === 0) tbox(X + 10, Y + 10, 4, 4, '#5a4aa8'); },
    sky() { tbox(0, 0, CN, CN, '#0e0a26'); each2((x, y) => { const a = x / CN * TAU, b = y / CN * TAU, n = Math.sin(a + Math.sin(b) * 1.4) + Math.sin(b * 2 + Math.cos(a) * 1.2) * 0.7; return n > 1.15 ? '#1e1244' : n > 0.8 ? '#161034' : 0; }); for (let i = 0; i < 42; i++) { const x = Math.floor(hash(i, 1, 1) * 96), y = Math.floor(hash(i, 2, 1) * 96), q = hash(i, 3, 1); if (q > 0.86) stamp(x, y, '.a./awa/.a.', { a: '#7a8af0', w: '#ffffff' }); else tset(x, y, hc(q > 0.5 ? '#ffffff' : q > 0.25 ? '#8f9af8' : '#ff9ad8')); } tdisc(70, 26, 8, '#5a3aa0'); tdisc(68, 24, 6, '#7a56c8'); tdisc(66, 22, 2, '#a88af0'); tbox(57, 27, 27, 1, '#d8b8ff'); } },
});
