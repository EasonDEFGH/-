// ---------- 技能樹分類:有攻擊力的(包括會幫你打怪的)放攻擊類,保命和補血放防禦類,加成放輔助類 ----------
const TMOVE = {
  atk: 'mirror parry drain thorna turtle blink charm clone dice6 elems schain totem  army ghost orbg fairyk summ sided sides ally2 allyt comp run open ctrl coinp dodged goldh luckd tpow tboss tcrit lvpow luckcrit  refl thorn shb lvb revblast minek burstk tknock thick defatk thurt riposte bulbounce',
  def: 'xph coinheal itemheal bribe foodd', sup: 'rage flee tplace',
};
for (const b in TMOVE) for (const k of TMOVE[b].split(' ')) if (k) { TNODE[k].b = b; TNODE[k].mv = 1; }
// 每一類只有兩頁:招式、被動。兩頁都是一張網:一排一排交錯,每一格和上下斜對面的格子連在一起,越下面越貴。
// TROW 是每一排放幾格(下一排一定多一格或少一格,線才接得起來);被動用 | 分成四段
const TGRP = ['基礎', '進階', '招式加強', '大師'], TGO = [0, 2, 1, 3], TROW = {
  atk: ['5 6 5 6 5', '5 4 5 4 5 6|5 4 3 4 3|4 5 4 5 6 5 6 5|4 5 6 5 6 5 6'], def: ['4 3 4', '5 4 5 6|5 4 3|4 5 6 5 4|3 4 3 4 3 4 3'], sup: ['3 4 5 4 3', '3 4 3 4|5|6 5 6|5 4 5 6'],
}, TNET = {};
for (const k of TREEK) { const N = TNODE[k]; N.g = N.act ? 0 : N.pg || 0; N.ln = []; }
for (const b in TREEL) {
  TNET[b] = TROW[b].map((spec, sub) => {
    const rows = []; spec.split('|').forEach((q, i) => {
      const g = sub ? TGO[i] : 0, L = TREEK.filter(k => TNODE[k].b === b && !TNODE[k].act === !!sub && TNODE[k].g === g).map((k, j) => [k, j]).sort(([m, i], [n, j]) => { const A = TNODE[m], C = TNODE[n]; return (sub ? A.y - C.y || A.c - C.c : A.c + (A.mv ? 110 : 0) - C.c - (C.mv ? 110 : 0)) || i - j; }).map(q => q[0]);
      for (const n of q.split(' ')) rows.push({ g, first: !rows.length || rows[rows.length - 1].g !== g, L: L.splice(0, +n).sort((m, n) => TNODE[m].x - TNODE[n].x) }); if (L.length) rows[rows.length - 1].L.push(...L);
    });
    rows.forEach((R, r) => R.L.forEach((k, i) => { const N = TNODE[k]; N.r = r; N.cx = i - (R.L.length - 1) / 2; if (r) for (const j of rows[r - 1].L) if (Math.abs(TNODE[j].cx - N.cx) < 0.6) { N.ln.push(j); TNODE[j].ln.push(k); } })); return rows;
  });
  TREEL[b] = TNET[b].flatMap(rows => rows.flatMap(R => R.L));
}
const treeActs = b => TREEL[b].filter(k => TNODE[k].act), treePass = b => TREEL[b].filter(k => !TNODE[k].act);
// 最上面一排一開始就能學;其他的要旁邊連著的任何一格先學會
const treeOpen = k => treeLv(k) > 0 || !TNODE[k].r || TNODE[k].ln.some(treeLv), treeWhy = k => '先學會連著的其中一' + (TNODE[k].act ? '招' : '格');
// 防禦類和輔助類的招式一點傷害都沒有:打中只會推開、打暈
const TREEND = new Set(TREEK.filter(k => TNODE[k].act && TNODE[k].b !== 'atk').map(k => 't_' + k));
function pushOnly(e, p, o) {
  e.flash = 0.06; if (o.stun && !e.boss && !e.still) e.stunT = Math.max(e.stunT || 0, o.stun * (1 - tuf() * 0.6)); if (o.el === 'ice') e.slowT = Math.max(e.slowT || 0, 1.6);
  if (o.kb && !e.still) { const k = o.kb * (1 + p.s.kbk / 100) * (1 - tuf() * 0.55) / (e.boss ? 14 : e.heavy || e.elite ? 3 : 1); e.kx = Math.cos(o.a || 0) * k; e.ky = Math.sin(o.a || 0) * k; } treeHit(e, 0, p, Object.assign({}, o, { np: 1 }), 0); return 0;
}
