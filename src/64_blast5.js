// ---------- 新東西炸開的樣子:奶茶、磚頭、麻糬、寶石、書頁、彩帶、像素 ----------
Object.assign(BLAST, {
  tea(x, y, r) { splatFx(x, y, rand(0, TAU), r * 1.02, TAU, 'tea', { T: 0.42, w: clamp(r * 0.06, 3, 7) }); shok(x, y, r * 1.05, ['#8a5a34', '#ecc08a', '#fff'], 0.24, 10); chunks(x, y, r, 9, ['#4a2618', '#ecc08a', '#fff0d8', '#6b3a20'], 6, 11); sfx('splat', x); },
  brick(x, y, r) { slamFx(x, y, r * 0.9, 'gold'); chunks(x, y, r, 11, ['#d8623a', '#f09468', '#8a321a', '#c8582e'], 8, 14); sfx('b_brick', x); },
  mochi(x, y, r) { splatFx(x, y, rand(0, TAU), r * 0.98, TAU, 'mochi', { T: 0.42, w: clamp(r * 0.07, 3.2, 7) }); shok(x, y, r, ['#ff9ab8', '#ffdce8', '#fff'], 0.24, 10); chunks(x, y, r, 7, ['#fff', '#ffd8e6', '#ffb0c8'], 8, 13); sfx('b_mochi', x); },
  gemx(x, y, r) { spk5(x, y, r * 1.1, 'ice', 0.2); for (let i = 0; i < 4; i++) fxAdd({ k: 'cryb', x, y: y - 10, r: r * 0.9, T: 0.6, s: randi(0, 99), C: GEMK[i] }); shok(x, y, r * 1.1, ['#4aa8ff', '#dca0ff', '#fff'], 0.28, 13); chunks(x, y, r, 9, [...GEMK, '#fff'], 7, 12); sfx('b_gem', x); },
  page(x, y, r) { shok(x, y, r, ['#c8a878', '#fff6dc', '#fff'], 0.26, 12); drift(x, y, r, 10, 'paper', 1.2); burst(x, y - 8, 8, ['#fff', '#f4e8d0', '#c8b890'], 320, 9, 0.5, 0, 500); sfx('b_page', x); },
  confe(x, y, r) { spk5(x, y, r * 1.1, 'conf', 0.18); shok(x, y, r * 1.1, ['#ff5a8a', '#ffe14d', '#fff'], 0.28, 13); chunks(x, y, r, 20, CONF5, 7, 13, 1.25); sfx('b_conf', x); },
  pixl(x, y, r) { fxAdd({ k: 'pixx', x, y, r: r * 1.15, T: 0.42, C: PXK, s: randi(0, 99) }); fxAdd({ k: 'pixx', x, y, r: r * 0.7, T: 0.3, C: '#b4ffe0', s: randi(0, 99) }); shok(x, y, r * 1.1, ['#3a2a9a', '#36e0a0', '#fff'], 0.26, 12); sfx('b_pixl', x); },
});
Object.assign(BLC, { tea: ['#4a2618', '#ecc08a'], brick: ['#d8623a', '#8a321a'], mochi: ['#fff', '#ffb0c8'], gemx: GEMK, page: ['#fff', '#f4e8d0'], confe: CONF5, pixl: PXK });
SPBLAST.prlbg = 'tea'; SPBLAST.ccball = 'confe';
