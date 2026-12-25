// ---------- 技能樹畫面:三類,每一類只有「招式」和「被動」兩頁,每一頁是一張可以往下拉的網 ----------
const TKEYS = [['Z', 'X', 'C', 'V'], ['7', '8', '9', '0']], TKB = ['atk', 'def', 'sup'];
function treeKeyEquip(w, i, k) { // 按 Z X C V:把鎖定的那一招裝到那一格(已經在那一格就不動)
  const N = TNODE[k], key = TOUCH ? i + 1 : TKEYS[w][i]; if (!N || !N.act) { sfx('no'); toast('先點一個招式,再按 ' + key + ' 裝上去', '#ff8a8a'); return; } if (!treeLv(k)) { sfx('no'); toast('先學會「' + N.n + '」才能裝', '#ff8a8a'); return; }
  if (SV.tsl[w][i] !== k) treeEquip(w, i, k); saveGame(); sfx('item'); ui.eq = [w, i, G.t0]; G.toasts = G.toasts.filter(t => !t.eq); toast('「' + N.n + '」裝到 ' + key + ' 了', '#ffe14d', 1.6); G.toasts[G.toasts.length - 1].eq = 1;
}
// 網子的連線:一格一格的像素斜線。L 是 [x0, y0, x1, y1],w 幾格粗;同一個顏色一次畫完
function netLines(L, w, c) {
  if (!L.length) return; const m = X.getTransform(), h = w >> 1; X.setTransform(PN, 0, 0, PN, 0, 0); X.fillStyle = c; X.beginPath();
  for (const [a, b, u, v] of L) { const x = (a * m.a + m.e) / PN, y = Math.round((b * m.d + m.f) / PN), n = Math.max(1, Math.round((v - b) * m.d / PN)), k = (u - a) * m.a / PN / n; let i = 0; while (i < n) { const q = Math.round(x + k * i); let j = i + 1; while (j < n && Math.round(x + k * j) === q) j++; const e = Math.ceil(Math.abs(k)); X.rect(q - h, y + i - (w > 2 ? 1 : 0), w + e - 1, j - i + (w > 2 ? 2 : 0)); i = j; } }
  X.fill(); X.setTransform(m);
}
P.tree = function () {
  const a = G.arg; if (a.b == null) a.b = 0; if (a.sub == null) a.sub = 0; if (a.who == null) a.who = SV.coop && a.p ? 1 : 0; if (!a.S) a.S = { y: 0, t: 0, v: 0, f: '' }; const b = TKB[a.b], T = TREEB[b], e = UE, bx = 62 - e, LW = 786 + e * 0.7, ix = bx + LW + 14, IW = 1218 + e - ix, S = a.S;
  const go = (i, sub, k) => { a.b = i; a.sub = sub; ui.sel = k || (i < 3 ? TNET[TKB[i]][sub][0].L[0] : null); ui.focus = null; ui.want = i < 3 ? 'n' + ui.sel : 'n' + GNODEK[0]; a.S = { y: 0, t: 0, v: 0, f: '', to: k ? 1 : 0 }; };
  dim(); panel(40 - e, 46, 1200 + e * 2, 634, '技能樹'); backBtn(1064 + e, 78);
  TKB.forEach((k, i) => { const Q = TREEB[k]; btn('tb' + i, bx + 4 + i * 150, 72, 144, 62, Q[0], () => go(i, a.sub), { size: 21, c: a.b === i ? Q[1] : '#51466e', sub: '已練 ' + treeSum(k) + ' 級' }); }); btn('tb3', bx + 454, 72, 144, 62, '巨人', () => go(3, a.sub), { size: 21, c: a.b === 3 ? '#c9762a' : '#51466e', sub: '已練 ' + gSum() + ' 級' }); money(bx + 612, 82); if (a.b === 3) { giantPage(a, bx, LW, ix, IW); return; }
  // 招式 / 被動
  box(bx, 138, LW, 526, '#241c34', 14); const acts = treeActs(b), pas = treePass(b); if (!ui.sel || !TNODE[ui.sel]) ui.sel = (a.sub ? pas : acts)[0]; if (ui.ini) { ui.ini = 0; ui.want = 'n' + ui.sel; }
  [['招式', acts], ['被動', pas]].forEach(([s, L], i) => btn('sb' + i, bx + 14 + i * 172, 146, 166, 52, s, () => go(a.b, i), { size: 24, c: a.sub === i ? T[1] : '#51466e' })); { const L = a.sub ? pas : acts; txt('學會 ' + L.filter(treeLv).length + ' / ' + L.length, bx + LW - 22, 173, 20, '#cfc6e6', 1); }
  // 每一格的位置:一排一排交錯,最上面是這一類的圖案
  const VY = 206, VH_ = 448, LX = bx + 14, NW = LW - 28 - 44, cw = NW / 6, RH = 124, mid = LX + NW / 2, rows = [], at = {}, bars = []; let y = 134; for (const R of TNET[b][a.sub]) { if (R.first && R.g) { bars.push([TGRP[R.g], y - 24]); y += 44; } for (const k of R.L) rows.push(at[k] = { k, cx: mid + TNODE[k].cx * cw, cy: y }); y += RH; } y -= 44;
  // 往下拉:滾輪、手指或滑鼠拖曳、右邊的箭頭和捲軸;用鍵盤選到看不見的格子會自己捲過去
  const mx = Math.max(0, y - VH_), th = VH_ - 104, kh = Math.max(40, th * VH_ / (VH_ + mx)), dt = clamp(G.t0 - (S.at || G.t0), 0.001, 0.05); S.at = G.t0;
  if (!TOUCH) { if (!mouse.held) S.g = 0; else { const iy = mouse.y > VY && mouse.y < VY + VH_; if (!S.g) S.g = !iy ? 3 : mouse.x > bx + LW - 52 && mouse.x < bx + LW ? 2 : mouse.x > bx && mouse.x < bx + LW - 52 ? 1 : 3; else if (S.g === 1) { S.t += S.my - mouse.y; S.y = S.t; if (Math.abs(S.my - mouse.y) > 1) mouse.drag = true; } if (S.g === 2 && mouse.y > VY + 48 && mouse.y < VY + VH_ - 48) S.t = (mouse.y - VY - 52 - kh / 2) / (th - kh) * mx; } S.my = mouse.y; }
  if (mouse.pan) { S.t += mouse.pan; S.v = clamp(mouse.pan / dt, -2600, 2600); S.y = S.t; } else if (mouse.wheel && !TOUCH) { S.t += mouse.wheel * RH; S.v = 0; } else if (Math.abs(S.v) > 30) { if (!TCH.size) S.t += S.v * dt; S.v *= Math.exp(-4.5 * dt); } mouse.wheel = 0;
  if (S.to || (S.f !== ui.focus && !ui.hov)) { const r = at[S.to ? ui.sel : String(ui.focus).slice(1)]; if (r) S.t = S.to ? r.cy - VH_ / 2 : clamp(S.t, r.cy + 76 - VH_, r.cy - 50); S.to = 0; } S.f = ui.focus; S.t = clamp(S.t, 0, mx); S.y += (S.t - S.y) * Math.min(1, dt * 20); if (Math.abs(S.t - S.y) < 0.6) S.y = S.t;
  X.save(); X.beginPath(); X.rect(bx + 6, VY, LW - 12, VH_); X.clip(); const oy = VY - S.y, u = upx(), vis = (q, h) => q + oy > VY - h && q + oy < VY + VH_ + h;
  // 連線:兩邊都學會的亮起來,走得過去的淡淡亮,還沒路的暗暗的;選到鎖住的那一格,連著它的線會閃黃色
  { const A = [], B0 = [], B1 = [], B2 = [], B3 = [], k0 = ui.sel, hint = TNODE[k0] && !treeOpen(k0) && Math.sin(G.t0 * 7) > -0.3; const add = (q, L) => { A.push(q); L.push(q); };
    for (const k of TNET[b][a.sub][0].L) if (vis(at[k].cy - 60, 90)) add([mid, 38 + oy, at[k].cx, at[k].cy + oy], treeLv(k) ? B2 : B1);
    for (const r of rows) if (vis(r.cy + RH / 2, RH)) for (const j of TNODE[r.k].ln) { const q = at[j]; if (q.cy < r.cy) continue; const l = treeLv(r.k), n = treeLv(j); add([r.cx, r.cy + oy, q.cx, q.cy + oy], hint && (r.k === k0 || j === k0) ? B3 : l && n ? B2 : l || n ? B1 : B0); }
    netLines(A, 4, OUT); netLines(B2, 5, OUT); netLines(B3, 5, OUT); netLines(B0, 2, '#4d446c'); netLines(B1, 2, '#9187b8'); netLines(B2, 3, T[2]); netLines(B3, 3, '#ffe14d'); }
  if (vis(38, 40)) { pbox(mid - 30, 8 + oy, 60, 60, 99, T[1], OUT, 2, 1); ds(icon(T[3]), mid, 38 + oy, 0.92); }
  for (const [s, q] of bars) if (vis(q, 30)) { const w = measure(s, 20) + 44; pbox(mid - w / 2, q - 17 + oy, w, 34, 2, '#51466e', OUT, 1, 1); txt(s, mid, q + oy, 20, '#ffe14d'); }
  // 剛升級:光點沿著線跑到新打開的格子
  if (a.fx && at[a.fx.k]) { const f = (G.t0 - a.fx.t) / 0.5, q = at[a.fx.k]; if (f >= 1) a.fx = null; else { if (a.fx.open) for (const j of TNODE[a.fx.k].ln) { const r = at[j], x = q.cx + (r.cx - q.cx) * f, z = q.cy + (r.cy - q.cy) * f + oy; pbox(x - 4 * u, z - 4 * u, 8 * u, 8 * u, 2, '#fff', T[2], 1); } const R = 40 + f * 26; X.globalAlpha = 1 - f; pbox(q.cx - R, q.cy - R + oy, R * 2, R * 2, 99, null, '#fff', 2); X.globalAlpha = 1; } }
  const buy = k => { if (treeBuy(k)) a.fx = { k, t: G.t0, open: treeLv(k) === 1 }; };
  for (const r of rows) {
    const k = r.k, N = TNODE[k], x = r.cx, y = r.cy + oy, R = N.act ? 34 : 31; if (!vis(r.cy, 200)) continue; ui.items.push({ id: 'n' + k, x: x - cw / 2 + 4, y: y - 42, w: cw - 8, h: RH - 10, c0: VY, c1: VY + VH_, fn: () => { if (ui.sel === k && !ui.hov && !TOUCH) buy(k); ui.sel = k; } }); if (!vis(r.cy, 90)) continue;
    const l = treeLv(k), on = treeOpen(k), full = l >= N.max, sel = ui.sel === k, f = ui.focus === 'n' + k, can = on && !full && SV.coins >= treeCost(k, l), q = N.act ? 2 : 99, fr = (g, c) => pbox(x - R - g * u, y - R - g * u, (R + g * u) * 2, (R + g * u) * 2, N.act ? 3 : 99, c, OUT);
    if (sel) fr(Math.sin(G.t0 * 6) > 0 ? 4 : 3, '#fff'); else if (f) fr(3, '#8f83c0');
    pbox(x - R, y - R, R * 2, R * 2, q, l ? T[1] : on ? '#40365c' : '#2c2442', full ? '#ffe14d' : l ? T[2] : on ? '#cfc6e6' : '#5a5276', 2, 0); X.globalAlpha = l ? 1 : on ? 0.8 : 0.36; ds(icon(N.i), x, y - 2, N.act ? 0.98 : 0.86); X.globalAlpha = 1; if (!on) ds(icon('lock'), x + R - 5, y - R + 7, 0.46); if (can) ds(uiArrow('#5ee06a'), x + R - 1, y - R + 4, 0.66);
    const s = full ? '滿級' : l + '/' + N.max, w = measure(s, 16) + 14; pbox(x - w / 2, y + R - 13, w, 24, 1, full ? '#ffe14d' : '#241c34', OUT); txt(s, x, y + R - 1, 16, full ? OUT : l ? '#fff' : on ? '#cfc6e6' : '#a89fc0', 0.5, full ? '' : undefined);
    const z = fitS(N.n, 18, cw - 8), nw = measure(N.n, z) + 8; X.fillStyle = '#241c34'; X.fillRect(x - nw / 2, y + R + 13, nw, 23); txt(N.n, x, y + R + 25, z, sel ? '#ffe14d' : on ? '#fff' : '#a89fc0');
    if (N.act) for (const w of SV.coop ? [0, 1] : [0]) { const q = SV.tsl[w].indexOf(k); if (q < 0) continue; const X0 = x - R - 9, Y0 = y - R - 7 + w * 30; pbox(X0, Y0, 28, 26, 2, w ? '#8fd0ff' : '#ffe14d', OUT); txt(TOUCH ? String(q + 1) : TKEYS[w][q], X0 + 14, Y0 + 14, 18, OUT, 0.5, ''); }
  }
  X.restore();
  if (mx) { const bxx = bx + LW - 48; btn('scu', bxx, VY, 42, 46, '', () => { S.t -= VH_ * 0.8; S.v = 0; }, { flat: 1, c: '#51466e', dis: S.t <= 0 }); btn('scd', bxx, VY + VH_ - 46, 42, 46, '', () => { S.t += VH_ * 0.8; S.v = 0; }, { flat: 1, c: '#51466e', dis: S.t >= mx }); for (const [cy, d, on] of [[VY + 23, 0, S.t > 0], [VY + VH_ - 23, 1, S.t < mx]]) { X.fillStyle = on ? '#fff' : '#8a84a0'; for (let i = 0; i < 4; i++) { const w = d ? 4 - i : i + 1; X.fillRect(bxx + 21 - w * u, cy + (i - 2) * u, w * 2 * u, u); } } pbox(bxx + 13, VY + 52, 16, th, 2, '#1a1426', OUT); pbox(bxx + 13, VY + 52 + (th - kh) * S.y / mx, 16, kh, 2, T[1], OUT, 1, 1); }
  // 右邊:鎖定的那一招(滑鼠滑過別的不會換掉)
  box(ix, 138, IW, 330, '#3a3052'); const k = ui.sel, N = TNODE[k], l = treeLv(k), full = l >= N.max, on = treeOpen(k), c = treeCost(k, l), w = a.who, ty = (N.act ? '招式・' : '被動・') + (full ? '滿級' : l ? '等級 ' + l + '/' + N.max : '還沒學') + (N.act ? '・冷卻 ' + TACT[k].cd + ' 秒' : ''), iw = IW - 38;
  ds(icon(N.i), ix + 48, 186, 1.1); txt(N.n, ix + 92, 172, 27, '#ffe14d', 0); txt(ty, ix + 92, 204, fitS(ty, 17, IW - 104), N.act ? '#ff9ae6' : '#8fd0ff', 0);
  const D = []; if (l) D.push(['現在:' + treeDesc(k, l), '#fff']); if (!full) D.push([(l ? '下一級:' : '學會後:') + treeDesc(k, l + 1), '#c8ffc0']); let z = 25, yy = 246; while (z > 10 && D.reduce((h, d) => h + paraH(d[0], z, iw, 1.3) + 10, 0) > 166) z--; for (const [t, q] of D) yy += para(t, ix + 19, yy, z, q, iw, 0, 1.3) + 10;
  btn('up', ix + 14, 402, IW - 28, 58, full ? '已經滿級' : !on ? treeWhy(k) : (l ? '升級' : '學會') + '  ' + fmt(c) + ' 金幣', () => { ui.sel = k; buy(k); }, { c: SV.coins >= c ? '#4caf50' : '#8a5a4a', size: on && !full ? 23 : 18, dis: full || !on, why: full ? '已經練到最高' : treeWhy(k) });
  // 裝到按鍵:點格子,或直接按 Z X C V(2P 是 7 8 9 0)
  if (ui.t > 0.12) for (const q of SV.coop ? [0, 1] : [0]) for (let i = 0; i < 4; i++) if (anyPressed(KM[q].tk[i])) { if (SV.coop) a.who = q; treeKeyEquip(q, i, k); }
  box(ix, 476, IW, 188, '#3a3052'); const sw = (IW - 28) / 4; if (SV.coop) [0, 1].forEach(i => btn('wh' + i, ix + IW - 112 + i * 52, 480, 50, 34, i + 1 + 'P', () => a.who = i, { size: 17, c: w === i ? '#e07a3a' : '#51466e' })); txt('裝到按鍵(4 招)', ix + 18, 497, 18, '#fff', 0);
  for (let i = 0; i < 4; i++) { const s = SV.tsl[w][i], cx = ix + 14 + sw * (i + 0.5), eq = N.act && l > 0, hot = ui.eq && ui.eq[0] === w && ui.eq[1] === i ? Math.max(0, 1 - (G.t0 - ui.eq[2]) / 0.35) : 0; btn('ks' + i, cx - 39, 513, 78, 78, '', () => { if (eq && s === k) { treeEquip(w, i, k); saveGame(); sfx('item'); } else if (eq) treeKeyEquip(w, i, k); else if (s) go(TKB.indexOf(TNODE[s].b), 0, s); else treeKeyEquip(w, i, k); }, { flat: 1, c: hot ? '#ffe14d' : s ? s === k ? '#e07a3a' : '#51466e' : '#2f2742' }); if (s) ds(icon(TNODE[s].i), cx, 547 - hot * 8, 0.92 + hot * 0.25); else txt('空', cx, 546, 18, '#a89fc0'); X.lineWidth = 2; const q = TOUCH ? String(i + 1) : TKEYS[w][i]; rr(X, cx - 14, 572, 28, 23, 5, '#ffe14d'); X.lineWidth = 3; txt(q, cx, 584, 18, OUT, 0.5, ''); }
  const tip = !N.act ? '被動學會就一直有效,不用裝' : !l ? '先學會,才能裝到按鍵' : SV.tsl[w].includes(k) ? '再點一次那一格就會拿下來' : TOUCH ? '點一格,裝上「' + N.n + '」' : '按 ' + TKEYS[w].join(' ') + ' 就會裝上「' + N.n + '」', sp = treeSpent(); txt(tip, ix + IW / 2, 609, fitS(tip, 17, IW - 24), '#cfc6e6'); btn('rst', ix + 14, 621, IW - 28, 40, '全部重來(退還 ' + fmt(sp) + ' 金幣)', () => pushUI('confirm', { t: '把技能樹全部重來嗎?', s: '會退還 ' + fmt(sp) + ' 金幣,等級全部歸零', yes: '重來', fn: () => { SV.coins += treeSpent(); SV.tree = {}; SV.tsl = SV.tsl.map(() => ['', '', '', '']); afterEquip(); closeUI(); toast('技能樹已經重來,金幣退還了', '#ffe14d'); } }), { size: 17, c: '#51466e', dis: !sp, why: '還沒有升級過' });
};
// 關卡裡的 Z X C V 按鈕
function treePads(p, x, y, W, H) {
  const A = treeSlots(p); if (!A.some(Boolean)) return; const solo = G.players.length === 1, tp = TOUCH ? touchPad(W, H) : null, N = TOUCH ? ['', '', '', ''] : TKEYS[solo ? 0 : p.i], y1 = y + padRow(p);
  A.forEach((k, i) => { if (!k) return; const [a, b] = tp ? tp.tk[i] : solo ? [W / 2 + (i - 1.5) * 76, H - 88] : [x + 28 + i * 56, y1], r = tp ? 29 : solo ? 31 : 24; padBtn(a, b, r, icon(TNODE[k].i), N[i], p.tcd[k] || 0, treeCd(p, k), TREEB[TNODE[k].b][2], { on: tbOn(p, k) }); });
}
