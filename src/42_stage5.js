// ---------- 第 13~18 關的場景:障礙物、陷阱、地板和牆壁 ----------
Object.assign(PROPS, {
  sakt: { solid: 1, r: 22, h: 100, obs: 1 }, lantn: { solid: 1, r: 20, h: 88, obs: 1 }, fern: { solid: 1, r: 20, h: 58, obs: 1 }, dbone: { solid: 1, r: 27, h: 56, obs: 1 }, crysp: { solid: 1, r: 25, h: 92, obs: 1 }, minel: { solid: 1, r: 18, h: 86, obs: 1 },
  stall: { solid: 1, r: 34, h: 104, obs: 1 }, redl: { solid: 1, r: 17, h: 100, obs: 1 }, blkt: { solid: 1, r: 28, h: 90, obs: 1 }, ballp: { solid: 1, r: 25, h: 60, obs: 1 }, ampp: { solid: 1, r: 28, h: 98, obs: 1 }, neonp: { solid: 1, r: 17, h: 108, obs: 1 },
  foxtr: { r: 28, flat: 1, h: 30, lab: '狐火陣' }, geyz: { r: 28, flat: 1, h: 30, lab: '熱泉' }, crysk: { r: 28, flat: 1, h: 30, lab: '水晶刺' }, fryer: { r: 28, flat: 1, h: 30, lab: '油鍋' }, jbox: { r: 28, flat: 1, h: 30, lab: '驚喜盒' }, lasfl: { r: 28, flat: 1, h: 30, lab: '雷射燈' },
});
Object.assign(TART, {
  shrine: { rim: '#ffb0a0', out: '#3a0f18', bg: '#7ab0c8',
    floor(x, y, X, Y, h) {
      slabs(x, y, X, Y, { t: ['#d6c8bc', '#cfc0b2', '#ddd0c4'], hi: '#ece2d8', lo: '#b8a698', seam: '#9a8878' });
      each((u, v) => { const n = NOISE(X + u + 77, Y + v + 77, 22) + NOISE(X + u, Y + v, 6) * 0.25; if (n > 0.98) tset(X + u, Y + v, hc(n > 1.06 ? '#8fb070' : '#7a9c5e')); });
      for (let i = 0; i < 2; i++) { const [a, b] = spot(x, y, i + 1, 5, 4), q = hash(x, y, 40 + i); if (q > 0.45) stamp(X + a, Y + b, q > 0.8 ? '.pp./pwpp/.pp.' : 'pp/.p', { p: '#ff9ac4', w: '#ffd8e8' }, q > 0.65); }
    },
    path(x, y, X, Y, h, m) {
      planks(X, Y, 0, TP, { b: '#c84a3a', b2: '#bc4234', hi: '#e06a56', lo: '#a03428', seam: '#6a1e1a' }, 8); const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1; if (side(0, -1)) { tbox(X, Y, TP, 3, '#ffd23a'); tbox(X, Y + 3, TP, 1, '#6a1e1a'); } if (side(0, 1)) { tbox(X, Y + TP - 3, TP, 3, '#ffd23a'); tbox(X, Y + TP - 4, TP, 1, '#6a1e1a'); } if (side(-1, 0)) { tbox(X, Y, 3, TP, '#ffd23a'); tbox(X + 3, Y, 1, TP, '#6a1e1a'); } if (side(1, 0)) { tbox(X + TP - 3, Y, 3, TP, '#ffd23a'); tbox(X + TP - 4, Y, 1, TP, '#6a1e1a'); }
    },
    front(x, y, X, Y, h) {
      const k = (x % 3 + 3) % 3; tbox(X, Y, TP, TP, '#f4ead8'); tbox(X, Y + 19, TP, 5, '#a8a0b0'); tbox(X, Y + 19, TP, 1, '#c8c0d0'); tbox(X, Y + 23, TP, 1, '#6a6478'); if (!k) { tbox(X + 8, Y, 8, 19, '#c8323a'); tbox(X + 8, Y, 2, 19, '#e85a52'); tbox(X + 15, Y, 1, 19, '#8a1a26'); } else { for (let i = 3; i < 22; i += 6) tbox(X + i, Y + 6, 1, 12, '#b89a78'); tbox(X, Y + 11, TP, 1, '#b89a78'); if (h > 0.7) { tdisc(X + 12, Y + 11, 5, '#c8323a'); tdisc(X + 12, Y + 11, 3, '#f4ead8'); } }
      tbox(X, Y, TP, 4, '#c8323a'); tbox(X, Y, TP, 1, '#ff7a68'); tbox(X, Y + 4, TP, 1, '#8a1a26'); drips(X, Y + 5, { b: '#ffa8cc', b2: '#ff8ab8', hi: '#ffd0e4', lo: '#e0709c' }, 0, h > 0.5 ? 3 : 0);
    },
    top(x, y, X, Y) { each((u, v) => { const b = Y + v, m = ((b % 8) + 8) % 8, q = (((X + u) + (Math.floor(b / 8) & 1) * 6) % 12 + 12) % 12; tset(X + u, Y + v, hc(m === 7 || q === 11 ? '#2c3a58' : m === 0 ? '#7a90b8' : m === 6 ? '#3f5078' : '#52668f')); }); },
    sky() { tbox(0, 0, CN, CN, '#7ab8d8'); for (const [x, y, s] of [[20, 22, 1], [70, 60, 1.2]]) for (const [c, d] of [['#a8d4ea', 2], ['#e4f4fc', 0]]) for (const [a, b, r] of [[-10, 0, 5], [-3, -3, 7], [6, -1, 6], [12, 1, 4]]) tdisc(Math.round(x + a * s), Math.round(y + b * s + d), r * s, c); for (let i = 0; i < 16; i++) stamp(Math.floor(hash(i, 1, 5) * 94), Math.floor(hash(i, 2, 5) * 94), i % 2 ? 'pp./.pp' : '.p/pp', { p: i % 3 ? '#ff9ac4' : '#ffc8de' }); } },
  dino: { rim: '#d8b070', out: '#2a160c', bg: '#3f7a8a',
    floor(x, y, X, Y, h) {
      each((u, v) => { const a = X + u, b = Y + v, n = NOISE(a + 40, b + 40, 34) + NOISE(a + 9, b + 200, 8) * 0.22; tset(a, b, hc(n > 0.86 ? '#c8a262' : n > 0.8 ? '#a89a54' : NOISE(a + 300, b, 5) > 0.68 ? '#93a84e' : '#9cb258')); }); blades(x, y, X, Y, 1 + Math.floor(h * 3), { a: '#7a9040', b: '#c4d478' });
      const [a, b] = spot(x, y, 1, 10, 9); if (h > 0.94) stamp(X + a, Y + b, 'b...b...b/bb..b..bb/.bb.b.bb./..bbbbb../...bbb.../...bbb...', { b: '#7a6a3a' }, h > 0.97); else if (h > 0.9) stamp(X + a, Y + b, '.wwww./wwwwww/wwswww/wwwwsw/.wwww.', { w: '#f4ecd0', s: '#a8c070' }); else if (h < 0.05) stamp(X + a, Y + b, '.hh../hbbd./.ddd.', { h: '#d8cbb0', b: '#a8987c', d: '#75664e' });
    },
    path(x, y, X, Y) { cobble(X, Y, 0, TP, 13, 10, { b: '#c09a68', b2: '#b48e5c', hi: '#dcbc8c', lo: '#96734a', seam: '#6a4c2c' }); },
    front(x, y, X, Y, h) {
      each((u, v) => { const a = X + u, w = v + NOISE(a + 20, Y, 9) * 5, m = Math.floor(w / 5), q = w - m * 5; tset(a, Y + v, hc(q < 1 ? '#5a3a28' : ['#b07a52', '#a06c46', '#bc8860', '#94623e', '#a87450'][m % 5])); }); const k = Math.floor(h * 50) % 7;
      if (k === 0) stamp(X + 4, Y + 7, '..wwww......./.wwwwww..www./wwoowwwwwwwww/wwoowwwwoowww/.wwwwwwwoowww/..wwww..wwww./..w.w.w......', { w: '#f0e4c4', o: '#4a2c1c' }); else if (k === 1) stamp(X + 7, Y + 8, '...aaa.../..a...a../.a..a..a./.a.a.a.a./.a..aa.a./..a...a../...aaaa..', { a: '#6a4028' }); drips(X, Y, { b: '#7aa044', b2: '#6a903a', hi: '#a4c85c', lo: '#4c6c2a' }, 2, 4);
    },
    top(x, y, X, Y) { leaves(X, Y, 0, TP, { h: '#8ab84a', b: '#6a9a3a', d: '#44702a', h2: '#aed466' }, 9, 7); },
    sky() { tbox(0, 0, CN, CN, '#3f7a8a'); for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const x = i * 20 + (j & 1) * 10 + Math.floor(hash(i, j, 1) * 6), y = j * 16 + Math.floor(hash(i, j, 2) * 5); tdisc(x, y + 2, 9, '#2c5c66'); for (let q = -7; q < 8; q++) { const d = Math.abs(q); tset(x + q, y - 4 + (d * d >> 3), hc('#5a9a7a')); tset(x + q, y - 3 + (d * d >> 3), hc('#4a8a70')); } tbox(x, y - 3, 1, 9, '#356a58'); } } },
  mine: { rim: '#b8a0ff', out: '#0e0a1e', bg: '#1a1638',
    floor(x, y, X, Y, h) {
      cobble(X, Y, 0, TP, 15, 12, { b: '#565086', b2: '#4e487c', hi: '#6e689e', lo: '#403a68', seam: '#302a52' }); const [a, b] = spot(x, y, 1, 9, 9); if (h > 0.93) stamp(X + a, Y + b, '...c..../..cwc.../..cwb.c./.ccwb.cc/.cwwbbcb/.cwwbbcb/..ooooo.', { c: '#7af0ff', w: '#ffffff', b: '#2fa8e0', o: '#302a52' }, h > 0.965); else if (h > 0.88) stamp(X + a, Y + b, '.p../pwp./pwqp/.pq.', { p: '#b07aff', w: '#f0e0ff', q: '#7a4ad0' }); else if (h < 0.05) crack(X + 7, Y + 7, h * 12, '#302a52', '#7a74aa');
    },
    path(x, y, X, Y, h, m) {
      tbox(X, Y, TP, TP, '#5a4a52'); each((u, v) => { if (NOISE(X + u + 3, Y + v + 3, 5) > 0.62) tset(X + u, Y + v, hc('#6a5860')); }); const hz = tileAt(m, x - 1, y) !== 1 || tileAt(m, x + 1, y) !== 1; // 礦車軌道
      if (hz) { for (let u = 2; u < TP; u += 8) { tbox(X + u, Y + 4, 4, 17, '#8a5a3a'); tbox(X + u, Y + 4, 1, 17, '#a87850'); } for (const v of [7, 16]) { tbox(X, Y + v, TP, 2, '#b8c0d0'); tbox(X, Y + v + 2, TP, 1, '#6a7088'); } } else { for (let v = 2; v < TP; v += 8) { tbox(X + 4, Y + v, 17, 4, '#8a5a3a'); tbox(X + 4, Y + v, 17, 1, '#a87850'); } for (const u of [7, 16]) { tbox(X + u, Y, 2, TP, '#b8c0d0'); tbox(X + u + 2, Y, 1, TP, '#6a7088'); } }
    },
    front(x, y, X, Y, h) {
      cobble(X, Y, 0, TP, 12, 8, { b: '#6a5a9a', b2: '#5e4e8c', hi: '#8876b8', lo: '#4a3c72', seam: '#2a2048' }, 3); const k = (x % 4 + 4) % 4; if (k === 0) { tbox(X + 8, Y, 7, TP, '#8a5a3a'); tbox(X + 8, Y, 1, TP, '#b08058'); tbox(X + 14, Y, 1, TP, '#5a3622'); tbox(X + 9, Y + 5, 5, 2, '#c5ccda'); tbox(X + 9, Y + 17, 5, 2, '#c5ccda'); } else if (h > 0.55) stamp(X + 4, Y + 6, '....c......./...cwc..c.../...cwb.cwc../..ccwb.cwb../..cwwbbcwbb./.ccwwbbcwbb./.cwwwbbccbbb/.cwwwbbccbbb', { c: h > 0.78 ? '#c08aff' : '#7af0ff', w: '#ffffff', b: h > 0.78 ? '#7a4ad0' : '#2fa8e0' }, h > 0.7 && h < 0.85);
      tbox(X, Y, TP, 3, '#7a4e34'); tbox(X, Y, TP, 1, '#a87850'); tbox(X, Y + 3, TP, 1, '#3a2418');
    },
    top(x, y, X, Y) { cobble(X, Y, 0, TP, 14, 11, { b: '#3a3266', b2: '#342c5c', hi: '#4a4280', lo: '#2a244c', seam: '#1e1a3a' }, 7); },
    sky() { tbox(0, 0, CN, CN, '#1a1638'); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = i * 16 + (j & 1) * 8, y = j * 16; tdisc(x + 6, y + 6, 8, hash(i, j, 3) > 0.5 ? '#231d48' : '#1f1940'); } for (let i = 0; i < 14; i++) { const x = Math.floor(hash(i, 1, 9) * 90), y = Math.floor(hash(i, 2, 9) * 88), q = hash(i, 3, 9); stamp(x, y, q > 0.6 ? '.c../cwb./cwb./.b..' : 'c/w', { c: q > 0.8 ? '#a07aff' : '#4ab8e0', w: '#e8ffff', b: '#2a5aa0' }); } } },
  market: { rim: '#ff9a6a', out: '#1a0c18', bg: '#241a3e',
    floor(x, y, X, Y, h) {
      slabs(x, y, X, Y, { t: ['#5e586e', '#575166', '#666076'], hi: '#787290', lo: '#484258', seam: '#363044' }); const [a, b] = spot(x, y, 1, 9, 8); if (h > 0.95) stamp(X + a, Y + b, '.wwww./wrrrrw/wrwwrw/wrrrrw/.wwww.', { w: '#f4ead8', r: '#e8505a' }); else if (h > 0.91) stamp(X + a, Y + b, 'b......./.bb...../...bb.../.....bb./.......b', { b: '#d8b070' }, h > 0.93); else if (h < 0.05) stamp(X + a, Y + b, '.yy./yyyy/.yy.', { y: '#8a7a3a' });
      if ((x + y) % 5 === 0 && h > 0.4) { tset(X + 12, Y + 12, hc('#ffb84a')); }
    },
    path(x, y, X, Y, h, m) {
      slab(X, Y, TP, TP, (x + y) & 1 ? '#a8604a' : '#b46c52', { hi: '#d08a6a', lo: '#8a4a38', seam: '#5a2a24' }); const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1; const S = i => i % 8 < 4 ? '#fff0d8' : '#e8323e'; for (let i = 0; i < TP; i++) { if (side(0, -1)) tbox(X + i, Y, 1, 2, S(X + i)); if (side(0, 1)) tbox(X + i, Y + TP - 2, 1, 2, S(X + i)); if (side(-1, 0)) tbox(X, Y + i, 2, 1, S(Y + i)); if (side(1, 0)) tbox(X + TP - 2, Y + i, 2, 1, S(Y + i)); }
    },
    front(x, y, X, Y, h) {
      const k = (x % 4 + 4) % 4; bricks(X, Y, 0, TP, 12, 6, { b: '#7a3f4a', hi: '#94545c', lo: '#602e3a', seam: '#3a1a26' }); if (k === 1 || k === 2) { tbox(X + (k === 1 ? 4 : 0), Y + 8, 20, 13, '#2a1a30'); tbox(X + (k === 1 ? 5 : 0), Y + 9, 18, 11, h > 0.3 ? '#ffc85a' : '#5a4a6a'); tbox(X + (k === 1 ? 5 : 0), Y + 14, 18, 1, '#2a1a30'); if (h > 0.6) stamp(X + 8, Y + 11, '.oo./oooo/oooo/oooo', { o: '#a0603a' }); }
      for (let u = 0; u < TP; u++) { const q = Math.floor((X + u) / 6) & 1, d = 5 + [0, 1, 2, 2, 1, 0][((X + u) % 6 + 6) % 6]; for (let v = 0; v < d; v++) tset(X + u, Y + v, hc(v === 0 ? '#ffd23a' : q ? '#e8323e' : '#fff0d8')); tset(X + u, Y + d, hc('#2a1420')); } if (k === 3) { tbox(X + 11, Y + 7, 2, 2, '#ffd23a'); tdisc(X + 12, Y + 13, 5, '#ff4a3a'); tdisc(X + 11, Y + 12, 2, '#ff9a6a'); tbox(X + 10, Y + 18, 4, 1, '#ffd23a'); }
    },
    top(x, y, X, Y) { planks(X, Y, 0, TP, { b: '#4a3040', b2: '#442a3a', hi: '#5e4050', lo: '#38222e', seam: '#281620' }, 8); },
    sky() { tbox(0, 0, CN, CN, '#241a3e'); for (let i = 0; i < 26; i++) tset(Math.floor(hash(i, 1, 4) * 96), Math.floor(hash(i, 2, 4) * 96), hc(i % 3 ? '#6a5a9a' : '#fff0c0')); for (let q = 0; q < 2; q++) for (let u = 0; u < CN; u++) { const y = 24 + q * 48 + Math.round(Math.sin(u / CN * TAU * 2 + q) * 5); tset(u, y, hc('#4a3a5a')); if (u % 12 === 6) { tdisc(u, y + 3, 3, '#ff5a3a'); tset(u - 1, y + 2, hc('#ffd0a0')); tset(u, y + 6, hc('#ffd23a')); } } } },
  toy: { rim: '#fff0a0', out: '#1c2a5a', bg: '#5ab0ea',
    floor(x, y, X, Y, h) { // 拼起來的軟墊
      const P = ['#ffd890', '#ffc8a0', '#c8ecb0', '#b4e0f8'], p = ((x & 1) + (y & 1) * 2), c = P[p]; tbox(X, Y, TP, TP, c); tbox(X, Y, TP, 1, '#ffffff'); tbox(X, Y, 1, TP, '#fff6dc'); for (const [a, b, w, q] of [[9, TP - 3, 6, 3], [TP - 3, 9, 3, 6]]) tbox(X + a, Y + b, w, q, P[p ^ (b > a ? 2 : 1)]); each((u, v) => { if ((u + v * 2) % 6 === 0 && u % 3 === 0) tset(X + u, Y + v, hc(['#f4c878', '#f4b488', '#b0dc98', '#9cd0ee'][p])); }); tbox(X, Y + TP - 1, TP, 1, ['#d8a860', '#d8946a', '#90c078', '#78b0d8'][p]); tbox(X + TP - 1, Y, 1, TP, ['#d8a860', '#d8946a', '#90c078', '#78b0d8'][p]);
      if (h > 0.95) stamp(X + 7, Y + 7, '....y..../....y..../...yyy.../yyyyyyyyy/.yyyyyyy./..yyyyy../..yy.yy../.yy...yy.', { y: '#ffb52a' }); else if (h < 0.05) stamp(X + 8, Y + 8, '.rrrr./rrwwrr/rwwwwr/rwwwwr/rrwwrr/.rrrr.', { r: h < 0.025 ? '#ff8a8a' : '#6aa8f0', w: '#fff6dc' });
    },
    path(x, y, X, Y, h, m) { // 軌道玩具
      tbox(X, Y, TP, TP, '#ff9a4a'); tbox(X, Y, TP, 1, '#ffc88a'); each((u, v) => { if (((X + u) >> 2) + ((Y + v) >> 2) & 1) tset(X + u, Y + v, hc('#ff8e3c')); }); const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1, C = i => (i >> 2) & 1 ? '#ffffff' : '#e8323e'; for (let i = 0; i < TP; i++) { if (side(0, -1)) tbox(X + i, Y, 1, 3, C(X + i)); if (side(0, 1)) tbox(X + i, Y + TP - 3, 1, 3, C(X + i)); if (side(-1, 0)) tbox(X, Y + i, 3, 1, C(Y + i)); if (side(1, 0)) tbox(X + TP - 3, Y + i, 3, 1, C(Y + i)); } if (h > 0.6) stamp(X + 9, Y + 9, 'w.w.w/.w.w./w.w.w', { w: '#ffe0b0' });
    },
    front(x, y, X, Y, h) { // 一顆一顆的大積木
      const L = [['#4a9af8', '#8ac4ff', '#2a6ac8'], ['#ff5a5a', '#ff9a9a', '#c8323e'], ['#ffd23a', '#fff0a0', '#d89a1a'], ['#5ec05a', '#a0e890', '#3a8a3a']], c = L[((x >> 1) % 4 + 4) % 4], e = x & 1; tbox(X, Y, TP, TP, c[0]); tbox(X, Y + 5, TP, 2, c[1]); tbox(X, Y + 21, TP, 3, c[2]); tbox(X + (e ? 22 : 0), Y + 5, 2, 19, e ? c[2] : c[1]); if (e) tbox(X + 23, Y + 5, 1, 19, '#1c2a5a'); for (const u of [4, 14]) { tbox(X + u, Y, 7, 5, c[0]); tbox(X + u, Y, 7, 1, c[1]); tbox(X + u + 6, Y, 1, 5, c[2]); } tbox(X, Y, 4, 5, '#1c2a5a'); tbox(X + 11, Y, 3, 5, '#1c2a5a'); tbox(X + 21, Y, 3, 5, '#1c2a5a');
      if (!e && h > 0.4) stamp(X + 14, Y + 9, h > 0.7 ? '....w..../...www.../wwwwwwwww/.wwwwwww./..wwwww../..ww.ww../.ww...ww.' : '..wwwww../.wwwwwww./wwwwwwwww/wwwwwwwww/wwwwwwwww/.wwwwwww./..wwwww..', { w: '#ffffff' });
    },
    top(x, y, X, Y) { const c = [['#3f86dc', '#6aaaf4', '#2a62b0'], ['#e04a4e', '#f47a7a', '#b02c38'], ['#eec02e', '#ffe27a', '#c08a18'], ['#4fae4e', '#80d078', '#347c36']][(((x >> 1) + (y >> 1)) % 4 + 4) % 4]; tbox(X, Y, TP, TP, c[0]); if (!(y & 1)) tbox(X, Y, TP, 1, c[1]); if (y & 1) tbox(X, Y + TP - 1, TP, 1, '#1c2a5a'); if (!(x & 1)) tbox(X, Y, 1, TP, c[1]); if (x & 1) tbox(X + TP - 1, Y, 1, TP, '#1c2a5a'); for (const [a, b] of [[6, 6], [18, 6], [6, 18], [18, 18]]) { tdisc(X + a, Y + b + 1, 4, c[2]); tdisc(X + a, Y + b, 4, c[1]); tdisc(X + a, Y + b, 3, c[0]); } },
    sky() { tbox(0, 0, CN, CN, '#5ab0ea'); for (const [x, y, s] of [[22, 24, 1.1], [70, 66, 1]]) for (const [a, b, r] of [[-10, 0, 5], [-3, -3, 7], [6, -1, 6], [12, 1, 4]]) tdisc(Math.round(x + a * s), Math.round(y + b * s), r * s, '#d8f0ff'); for (let i = 0; i < 10; i++) stamp(Math.floor(hash(i, 1, 6) * 90), Math.floor(hash(i, 2, 6) * 90), '..y../.yyy./yyyyy/.yyy./.y.y.', { y: i % 2 ? '#ffe98a' : '#ffffff' }); } },
  neon: { rim: '#ff7ad0', out: '#0a0618', bg: '#140c2c',
    floor(x, y, X, Y, h) { // 會亮的舞池地板
      const P = { hi: '#4a4280', lo: '#282148', seam: '#1a1434' }, p = (x + y) & 1; slab(X, Y, TP, TP, p ? '#352e60' : '#302a58', P); if (h > 0.9) { const c = [['#5a2468', '#8a3488'], ['#22507c', '#2f7aa4'], ['#5a4a4a', '#8a7a4a'], ['#443088', '#6450b0']][Math.floor(h * 200) % 4]; tbox(X + 3, Y + 3, 18, 18, c[0]); tbox(X + 6, Y + 6, 12, 12, c[1]); tbox(X + 3, Y + 3, 18, 1, c[1]); } else if (h < 0.06) stamp(X + 8, Y + 6, '....n.../....nn../....n.n./....n..n/.nnnn.../nnnnn.../nnnnn.../.nnn....', { n: '#5a4a9a' });
    },
    path(x, y, X, Y, h, m) {
      slab(X, Y, TP, TP, '#4a2f7a', { hi: '#6a4aa0', lo: '#38225e', seam: '#26164a' }); for (let i = 0; i < 3; i++) tbox(X + 4 + i * 6, Y + 11, 4, 2, i === ((x + y) % 3 + 3) % 3 ? '#ff5ab8' : '#6a4aa0'); const side = (dx, dy) => tileAt(m, x + dx, y + dy) === 1; if (side(0, -1)) { tbox(X, Y + 1, TP, 2, '#ff5ab8'); tbox(X, Y + 1, TP, 1, '#ffc0e4'); } if (side(0, 1)) tbox(X, Y + TP - 3, TP, 2, '#5ff0ff'); if (side(-1, 0)) tbox(X + 1, Y, 2, TP, '#ff5ab8'); if (side(1, 0)) tbox(X + TP - 3, Y, 2, TP, '#5ff0ff');
    },
    front(x, y, X, Y, h) {
      const k = (x % 4 + 4) % 4; slab(X, Y + 2, TP, 22, '#3a3070', { hi: '#5a4ea0', lo: '#28205a', seam: '#140e30' }); tbox(X, Y, TP, 2, '#140e30'); tbox(X, Y + 1, TP, 1, '#5ff0ff'); if (k === 0) { tbox(X + 3, Y + 5, 18, 16, '#1a1434'); tdisc(X + 12, Y + 13, 7, '#ff4ab0'); tdisc(X + 12, Y + 13, 5, '#2a2048'); tdisc(X + 12, Y + 13, 2, '#5ff0ff'); } else if (k === 2) { tbox(X + 2, Y + 6, 20, 13, '#140e30'); for (let i = 0; i < 6; i++) { const n = 2 + Math.floor(hash(x * 7 + i, y, 61) * 9); for (let j = 0; j < n; j += 2) tbox(X + 3 + i * 3, Y + 17 - j, 2, 1, j > 7 ? '#ff4ab0' : j > 4 ? '#ffe14d' : '#5ff0ff'); } } else if (h > 0.5) stamp(X + 7, Y + 6, h > 0.75 ? '...c.....c/..cc....cc/.cc....cc./ccccccccc./.cc..cc.../cc..cc..../c...c.....' : '....pppp/....p..p/....p..p/....p..p/.ppp.ppp/pppp.ppp/.pp...p.', { c: '#ffe14d', p: '#ff7ad0' }); tbox(X, Y + 21, TP, 1, '#ff4ab0');
    },
    top(x, y, X, Y) { slab(X, Y, TP, TP, '#251c4a', { hi: '#352a62', lo: '#1c1538', seam: '#150f2c' }); if (((x + y * 3) % 5 + 5) % 5 === 0) { tbox(X + 9, Y + 9, 6, 6, '#8a2a78'); tbox(X + 10, Y + 10, 4, 4, '#ff5ab8'); } },
    sky() { tbox(0, 0, CN, CN, '#140c2c'); for (let i = 0; i < 30; i++) tset(Math.floor(hash(i, 1, 7) * 96), Math.floor(hash(i, 2, 7) * 96), hc(['#ff7ad0', '#5ff0ff', '#ffffff'][i % 3])); for (let i = 0; i < 8; i++) { const x = i * 12, h2 = 18 + Math.floor(hash(i, 3, 7) * 34), y = 96 - h2; tbox(x, y, 11, h2, '#1e143e'); tbox(x, y, 11, 1, i % 2 ? '#6a2a6a' : '#2a5a7a'); for (let v = y + 4; v < 94; v += 5) for (let u = 2; u < 9; u += 3) if (hash(i * 9 + u, v, 7) > 0.55) tbox(x + u, v, 2, 2, hash(u, v + i, 8) > 0.5 ? '#ffd87a' : '#7a4ac8'); } } },
});
