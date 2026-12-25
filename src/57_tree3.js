// ---------- 技能樹分類:有攻擊力的(包括會幫你打怪的)放攻擊類,保命和補血放防禦類,加成放輔助類 ----------
const TMOVE = {
  atk: 'mirror parry drain thorna turtle blink charm clone dice6 elems schain totem  army ghost orbg fairyk summ sided sides ally2 allyt comp run open ctrl coinp dodged goldh luckd tpow tboss tcrit lvpow luckcrit  refl thorn shb lvb revblast minek burstk tknock thick defatk thurt riposte bulbounce',
  def: 'xph coinheal itemheal bribe foodd', sup: 'rage flee tplace',
};
for (const b in TMOVE) for (const k of TMOVE[b].split(' ')) if (k) { TNODE[k].b = b; TNODE[k].mv = 1; }
// 每一類只有兩頁:招式(這一類最主要的在前面,再照價錢排)、被動(分成幾段,整棵樹練到幾級才開)
const TGRP = [['基礎', 0], ['進階', 15], ['招式加強', 0], ['大師', 40]], TGO = [0, 2, 1, 3];
for (const k of TREEK) { const N = TNODE[k]; N.g = N.act ? 0 : N.pg || 0; }
for (const b in TREEL) TREEL[b] = TREEK.filter(k => TNODE[k].b === b).map((k, i) => [k, i]).sort(([a, i], [c, j]) => { const A = TNODE[a], C = TNODE[c]; return (C.act || 0) - (A.act || 0) || (A.act ? (A.mv || 0) - (C.mv || 0) || A.c - C.c : TGO.indexOf(A.g) - TGO.indexOf(C.g) || A.y - C.y) || i - j; }).map(q => q[0]);
const treeActs = b => TREEL[b].filter(k => TNODE[k].act), treePass = (b, g) => TREEL[b].filter(k => !TNODE[k].act && TNODE[k].g === g);
// 防禦類和輔助類的招式一點傷害都沒有:打中只會推開、打暈
const TREEND = new Set(TREEK.filter(k => TNODE[k].act && TNODE[k].b !== 'atk').map(k => 't_' + k));
function pushOnly(e, p, o) {
  e.flash = 0.06; if (o.stun && !e.boss && !e.still) e.stunT = Math.max(e.stunT || 0, o.stun * (1 - tuf() * 0.6)); if (o.el === 'ice') e.slowT = Math.max(e.slowT || 0, 1.6);
  if (o.kb && !e.still) { const k = o.kb * (1 + p.s.kbk / 100) * (1 - tuf() * 0.55) / (e.boss ? 14 : e.heavy || e.elite ? 3 : 1); e.kx = Math.cos(o.a || 0) * k; e.ky = Math.sin(o.a || 0) * k; } treeHit(e, 0, p, Object.assign({}, o, { np: 1 }), 0); return 0;
}
