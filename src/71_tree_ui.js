// ---------- 技能樹畫面 ----------
const TKEYS = [['Z', 'X', 'C', 'V'], ['7', '8', '9', '0']];
P.tree = function () {
  const a = G.arg, B = ['atk', 'def', 'sup']; if (a.b == null) a.b = SV.coop && a.p ? 0 : 0; if (a.who == null) a.who = SV.coop && a.p ? 1 : 0; const b = B[a.b], T = TREEB[b]; dim(); panel(40, 46, 1200, 632, '技能樹'); backBtn(1064, 78);
  B.forEach((k, i) => { const Q = TREEB[k]; btn('tb' + i, 66 + i * 176, 74, 168, 58, Q[0], () => { a.b = i; ui.sel = null; ui.focus = null; ui.want = 'n' + TREEL[k][0]; }, { size: 21, c: a.b === i ? Q[1] : '#51466e', sub: '已練 ' + treeSum(k) + ' 級' }); }); money(608, 82);
  box(62, 138, 786, 520, '#241c34', 14); const X0 = 140, Y0 = 186, SX = 157, SY = 100, pos = N => [X0 + N.x * SX, Y0 + N.y * SY], L = TREEL[b];
  for (const k of L) { const N = TNODE[k]; if (!N.up) continue; const [x, y] = pos(N), [u, v] = pos(TNODE[N.up]), on = treeOpen(k), my = v + 58; X.lineCap = 'round'; const seg = (w, c) => { X.lineWidth = w; X.strokeStyle = c; X.beginPath(); X.moveTo(u, v); X.lineTo(u, my); X.lineTo(x, my); X.lineTo(x, y); X.stroke(); }; seg(11, OUT); seg(6, on ? T[2] : '#4a4168'); }
  X.lineWidth = 3; X.strokeStyle = OUT;
  for (const k of L) {
    const N = TNODE[k], [x, y] = pos(N), l = treeLv(k), on = treeOpen(k), mx = l >= N.max, r = N.act ? 34 : 29, can = on && !mx && SV.coins >= treeCost(k, l), f = ui.focus === 'n' + k; ui.items.push({ id: 'n' + k, x: x - 48, y: y - 36, w: 96, h: 84, fn: () => { ui.sel = k; if (TOUCH && a.tp !== k) { a.tp = k; return; } treeBuy(k); } }); if (f) ui.sel = k;
    const sel = ui.sel === k, p = sel ? 2 + Math.sin(G.t0 * 7) * 1.4 : 0; if (sel) { X.lineWidth = 5; X.strokeStyle = '#fff'; rr(X, x - r - 4 - p, y - r - 4 - p, (r + 4 + p) * 2, (r + 4 + p) * 2, N.act ? 16 : r + 5, OUT); }
    X.lineWidth = 4; X.strokeStyle = mx ? '#ffe14d' : l ? T[2] : on ? '#cfc6e6' : '#5a5276'; rr(X, x - r, y - r, r * 2, r * 2, N.act ? 14 : r, l ? T[1] : '#3a3150'); X.lineWidth = 3; X.strokeStyle = OUT; X.globalAlpha = l ? 1 : on ? 0.75 : 0.3; ds(icon(N.i), x, y, N.act ? 0.98 : 0.78); X.globalAlpha = 1; if (!on) ds(icon('lock'), x, y, 0.5);
    if (can) arrowUp(X, x + r - 1, y - r + 4, 0.62, '#5ee06a'); const s = l + '/' + N.max, w = measure(s, 14) + 14; X.lineWidth = 2; rr(X, x - w / 2, y + r - 10, w, 19, 6, mx ? '#ffe14d' : '#241c34'); X.lineWidth = 3; txt(s, x, y + r, 14, mx ? OUT : l ? '#fff' : '#a89fc0', 0.5, mx ? '' : undefined); txt(N.n, x, y + r + 19, 15, on ? '#fff' : '#8a82a5');
  }
  // 右邊:說明、升級、裝到按鍵
  box(862, 138, 356, 326, '#3a3052'); const k = ui.sel && TNODE[ui.sel] && TNODE[ui.sel].b === b ? ui.sel : L[0], N = TNODE[k], l = treeLv(k), mx = l >= N.max, on = treeOpen(k), c = treeCost(k, l);
  ds(icon(N.i), 910, 186, 1.05); txt(N.n, 952, 174, 25, '#ffe14d', 0); txt((N.act ? '主動技能' : '被動加成') + '・' + (mx ? '滿級' : '等級 ' + l + ' / ' + N.max), 952, 203, 15, N.act ? '#ff9ae6' : '#8fd0ff', 0); let y = 238;
  if (l) { txt('現在', 882, y, 14, '#cfc6e6', 0); y += 20 + para(treeDesc(k, l), 882, y + 22, 16, '#fff', 318); } if (!mx) { y += 4; txt(l ? '下一級' : '學會後', 882, y, 14, '#6fe87a', 0); y += 20 + para(treeDesc(k, l + 1), 882, y + 22, 16, '#c8ffc0', 318); } if (N.act) txt('冷卻 ' + TACT[k].cd + ' 秒', 882, Math.min(y + 4, 392), 14, '#cfc6e6', 0);
  btn('up', 876, 402, 328, 54, mx ? '已經滿級' : !on ? '先把「' + TNODE[N.up].n + '」升到 ' + treeNeed(N) + ' 級' : (l ? '升級' : '學會') + '  ' + fmt(c) + ' 金幣', () => { ui.sel = k; treeBuy(k); }, { c: SV.coins >= c ? '#4caf50' : '#8a5a4a', size: on && !mx ? 22 : 16, dis: mx || !on, why: mx ? '已經練到最高' : '先把上一格升級' });
  box(862, 474, 356, 184, '#3a3052'); const w = a.who; if (SV.coop) [0, 1].forEach(i => btn('wh' + i, 1120 + i * 46, 480, 44, 32, i + 1 + 'P', () => a.who = i, { size: 15, c: w === i ? '#e07a3a' : '#51466e' })); txt(SV.coop ? '裝到按鍵(每人 4 招)' : '主動技能裝到按鍵(4 招)', 880, 497, 17, '#fff', 0);
  for (let i = 0; i < 4; i++) { const s = SV.tsl[w][i], X1 = 876 + i * 84, eq = N.act && l > 0; btn('ks' + i, X1, 516, 78, 78, '', () => { if (eq) { treeEquip(w, i, k); saveGame(); sfx('item'); } else if (s) { a.b = B.indexOf(TNODE[s].b); ui.sel = s; } else { sfx('no'); toast(N.act ? '先學會「' + N.n + '」' : '先點一個已經學會的主動技能(方形的)', '#ff8a8a'); } }, { flat: 1, c: s ? s === k ? '#e07a3a' : '#51466e' : '#2f2742' }); if (s) ds(icon(TNODE[s].i), X1 + 39, 550, 0.88); else txt('空', X1 + 39, 552, 16, '#8a82a5'); X.lineWidth = 2; const q = TOUCH ? String(i + 1) : TKEYS[w][i]; rr(X, X1 + 26, 577, 26, 22, 5, '#ffe14d'); X.lineWidth = 3; txt(q, X1 + 39, 589, 16, OUT, 0.5, ''); }
  txt(N.act && l ? '點一格就會裝上「' + N.n + '」,再點一次拿下來' : '方形的是主動技能,圓形的是被動加成', 1040, 612, 13, '#cfc6e6'); const sp = treeSpent(); btn('rst', 876, 622, 328, 32, '全部重來(退還 ' + fmt(sp) + ' 金幣)', () => pushUI('confirm', { t: '把技能樹全部重來嗎?', s: '會退還 ' + fmt(sp) + ' 金幣,等級全部歸零', yes: '重來', fn: () => { SV.coins += treeSpent(); SV.tree = {}; SV.tsl = SV.tsl.map(() => ['', '', '', '']); afterEquip(); closeUI(); toast('技能樹已經重來,金幣退還了', '#ffe14d'); } }), { size: 15, c: '#51466e', dis: !sp, why: '還沒有升級過' });
};
// 關卡裡的 Z X C V 按鈕
function treePads(p, x, y, W, H) {
  const A = treeSlots(p); if (!A.some(Boolean)) return; const solo = G.players.length === 1, tp = TOUCH ? touchPad(W, H) : null, N = TOUCH ? ['', '', '', ''] : TKEYS[solo ? 0 : p.i], y1 = y + 112 + (manSkill() ? 48 : manAtk() ? 108 : 52);
  A.forEach((k, i) => { if (!k) return; const [a, b] = tp ? tp.tk[i] : solo ? [W / 2 + (i - 1.5) * 58, H - 74] : [x + 24 + i * 50, y1], r = tp ? 29 : solo ? 24 : 19; padBtn(a, b, r, icon(TNODE[k].i), N[i], p.tcd[k] || 0, treeCd(p, k), TREEB[TNODE[k].b][2], { on: tbOn(p, k) }); });
}
