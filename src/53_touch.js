// ---------- 手機觸控:左手搖桿、右手按鈕,技能按住拖曳瞄準、放開施放 ----------
const TCH = new Map(), TV = {}; // TCH:目前按著的手指;TV:每個技能鈕拖曳的方向(長度 0~1)
let JOY = null, TBTN = [];      // JOY:搖桿 {bx,by,x,y};TBTN:畫面上的按鈕(每幀由 HUD 更新)
const hudScale = () => US * (TOUCH ? 1.25 : 1), CANCEL = (W, H) => [W - 76, H - 376, 40];
KM[0].dash.push('TDash'); KM[0].act.push('TAct'); KM[0].ult.push('TUlt'); KM[0].atk.push('TAtk'); KM[0].sk.forEach((a, i) => a.push('TSk' + i)); KM[0].tk.forEach((a, i) => a.push('TTk' + i));
for (const k in KM[0]) KMSOLO[k] = k === 'sk' || k === 'tk' ? KM[0][k].map((a, i) => a.concat(KM[1][k][i])) : KM[0][k].concat(KM[1][k]); KMSOLO.atk.push('KeyJ');
const holdVec = H => { if (NET) return H.v || null; const k = H.ks.find(k => TV[k]); return k ? TV[k] : null; };
const isAimKey = k => k === 'TUlt' || k.startsWith('TSk') || k.startsWith('TTk');
const touchAiming = () => { for (const t of TCH.values()) if (t.k && isAimKey(t.k) && G.players[0] && G.players[0].hold) return true; return false; };
function clearTouch() { for (const o of TCH.values()) if (o.k) keys[o.k] = false; TCH.clear(); JOY = null; }
function touchHud(t) { const [fx, fy] = scrPos(t.clientX, t.clientY), s = hudScale(); return { x: fx * VW / s, y: fy * VH / s }; }
function onCancelBtn(q) { const [x, y, r] = CANCEL(VW / hudScale(), VH / hudScale()); return Math.hypot(q.x - x, q.y - y) < r + 14; }
function touchStart(e) {
  e.preventDefault(); initAudio(); if (!TOUCH) { TOUCH = true; resize(); }
  for (const t of e.changedTouches) {
    const q = touchHud(t), o = { sx: q.x, sy: q.y };
    if (G.ui) { o.ui = 1; mousePos(t); mouse.moved = true; o.ux = mouse.x; o.uy = mouse.y; TCH.set(t.identifier, o); continue; }
    if (bigTap(q)) { TCH.set(t.identifier, { big: 1 }); continue; } let b = null, bd = 1e9; for (const c of TBTN) { const d = Math.hypot(c.x - q.x, c.y - q.y) - c.r; if (d < 10 && d < bd) { bd = d; b = c; } }
    if (b) { o.k = b.k; delete TV[b.k]; if (!keys[b.k]) pressed[b.k] = true; keys[b.k] = true; }
    else if (q.x < VW / hudScale() * 0.5 && !JOY) { o.joy = 1; JOY = { bx: q.x, by: q.y, x: 0, y: 0 }; }
    TCH.set(t.identifier, o);
  }
}
function touchMove(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const o = TCH.get(t.identifier); if (!o) continue; if (o.big) { bigMv(touchHud(t), 0); continue; } const q = touchHud(t), dx = q.x - o.sx, dy = q.y - o.sy;
    const two = o.ui && [...TCH.values()].filter(c => c.ui); if (two && two.length === 2) { // 兩指:張開放大、捏合縮小,兩指一起移就是拖曳
      const c = two[0] === o ? two[1] : two[0], d0 = Math.hypot(o.ux - c.ux, o.uy - c.uy); mousePos(t); const d1 = Math.hypot(mouse.x - c.ux, mouse.y - c.uy); o.drag = c.drag = 1; if (d0 > 20 && d1 > 20) mouse.pz = (mouse.pz || 1) * d1 / d0; mouse.zx = (mouse.x + c.ux) / 2; mouse.zy = (mouse.y + c.uy) / 2; mouse.pan = (mouse.pan || 0) + (o.uy - mouse.y) / 2; mouse.panx = (mouse.panx || 0) + (o.ux - mouse.x) / 2; o.ux = mouse.x; o.uy = mouse.y; o.sx = q.x; o.sy = q.y; }
    else if (o.ui) { mousePos(t); if (o.drag) { mouse.pan = (mouse.pan || 0) + o.uy - mouse.y; mouse.panx = (mouse.panx || 0) + o.ux - mouse.x; } if (o.drag || Math.abs(o.uy - mouse.y) > 14 || Math.abs(o.ux - mouse.x) > 14) { o.uy = mouse.y; o.ux = mouse.x; } if (Math.abs(dy) > 60) { mouse.wheel -= Math.sign(dy); o.sy = q.y; o.drag = 1; } else if (Math.hypot(dx, dy) > 30) o.drag = 1; }
    else if (o.joy && JOY) { let x = q.x - JOY.bx, y = q.y - JOY.by; const l = Math.hypot(x, y), R = 72; if (l > R) { JOY.bx += x * (1 - R / l); JOY.by += y * (1 - R / l); x *= R / l; y *= R / l; } JOY.x = x / R; JOY.y = y / R; }
    else if (o.k && isAimKey(o.k)) { const l = Math.hypot(dx, dy); if (l > 16) { const m = Math.min(1, l / 100) / l; TV[o.k] = { x: dx * m, y: dy * m }; } o.cancel = onCancelBtn(q); }
  }
}
function touchEnd(e) {
  e.preventDefault(); initAudio(); const off = e.type === 'touchcancel';
  for (const t of e.changedTouches) {
    const o = TCH.get(t.identifier); if (!o) continue; TCH.delete(t.identifier); if (o.big) { bigMv(touchHud(t), 1); continue; }
    if (o.ui) { if (G.ui && !o.drag && !off) { mousePos(t); mouse.moved = true; mouse.click = true; uiNow(); } }
    else if (o.joy) { JOY = null; if (!off) cmdTap(o); }
    else if (o.k) { if ((o.cancel || off) && G.players[0]) { const H = G.players[0].hold; if (NET) NET.can = 1; else if (H && H.ks.includes(o.k)) G.players[0].hold = null; delete pressed[o.k]; } keys[o.k] = false; }
  }
}
for (const [n, f] of [['touchstart', touchStart], ['touchmove', touchMove], ['touchend', touchEnd], ['touchcancel', touchEnd]]) cv.addEventListener(n, f, { passive: false });
// 搖桿的移動方向(推一點就走,推到底全速)
function joyDir() { if (!JOY) return null; const l = Math.hypot(JOY.x, JOY.y); if (l < 0.18) return null; const v = l > 0.6 ? 1 : 0.55; return [JOY.x / l * v, JOY.y / l * v]; }
// 觸控版的按鈕位置
const touchPad = (W, H) => ({ atk: [W - 82, H - 84, 56], sk: [[W - 277, H - 84], [W - 251, H - 182], [W - 180, H - 253], [W - 82, H - 279]], ult: [W - 278, H - 280, 44], dash: [W - 376, H - 80, 38], act: [W - 376, H - 182, 42], tk: [0, 1, 2, 3].map(i => [W - 466 - i * 74, H - 92]) });
function touchHUD(W, H) {
  if (G.play) { playPad(W, H); return; }
  TBTN = []; const p = G.players[0], add = (x, y, r, k) => TBTN.push({ x, y, r, k }), T = touchPad(W, H), run = G.scene === 'run';
  const round = (x, y, r, ic, label, c, k, sc = 1) => { X.lineWidth = 4; X.strokeStyle = c; rr(X, x - r, y - r, r * 2, r * 2, r, 'rgba(74,58,104,.85)'); if (ic) ds(icon(ic), x, y - (label ? 6 : 0), r / 33 * sc); if (label) txt(label, x, y + r - 9, 17, '#fff'); add(x, y, r, k); };
  const py = run ? 142 : 34, px = run ? 292 : 320, pr = 28; X.lineWidth = 3; X.strokeStyle = OUT; for (const [i, k] of (lordBag() ? ['KeyP'] : ['KeyP', 'KeyB']).entries()) { const x = px + i * 74; rr(X, x - pr, py - pr, pr * 2, pr * 2, pr, 'rgba(36,28,52,.88)'); if (i) ds(icon('bag'), x, py, 0.72); else { X.fillStyle = '#fff'; X.fillRect(x - 11, py - 12, 8, 24); X.fillRect(x + 3, py - 12, 8, 24); } add(x, py, pr, k); }
  if (p && p.lord) lordTouch(p, T, add, round); else if (p && (p.gi || p.tf)) { // 巨人:沒有衝刺,技能鈕換成巨人的招式
    if (p.mt) round(...T.act, ...MACT[p.mt], 'TAct', 0.86); else if (p.near || p.nearItem) round(...T.act, p.nearItem ? 'bag' : 'gift', p.nearItem ? '換上' : '互動', '#ffe14d', 'TAct'); T.sk.forEach(([x, y], i) => { if (manSkill()) add(x, y, 42, 'TSk' + i); }); add(...T.ult, 'TUlt'); if (G.run && G.run.pend) add(...pickPos(W, H), 'TPick'); add(...T.atk, 'TAtk'); if (keys.TAtk && pressed.TAtk && !manAtk()) toast('普攻現在是自動,到「暫停 → 設定」可以改手動', '#ffe9a8');
  } else if (p && p.rd) { // 坐騎:兩個招式和「下來」
    if (p.dzE && p.mt !== 'save') round(...T.act, 'net6', '丟網子', '#ffe14d', 'TAct'); else if (p.mt === 'save' || p.mt && !p.near && !p.nearItem) round(...T.act, ...MACT[p.mt], 'TAct', 0.86); else if (p.near || p.nearItem) round(...T.act, p.nearItem ? 'bag' : 'gift', p.nearItem ? '換上' : '互動', '#ffe14d', 'TAct');
    add(...T.atk, 'TSk0'); add(...T.sk[0], 42, 'TSk1'); add(...T.ult, 'TUlt'); if (G.run && G.run.pend) add(...pickPos(W, H), 'TPick');
  } else if (p && !p.down) {
    const dc = Math.max(0, p.dashCd); X.globalAlpha = dc > 0 ? 0.5 : 1; round(...T.dash, 'dash', '衝刺', dc > 0 ? '#6b6480' : '#6fd6ff', 'TDash'); X.globalAlpha = 1;
    if (p.fish) round(...T.act, 'net6', '拉', p.fish.st === 2 ? '#7fdc4a' : '#8a82a5', 'TAct'); else if (p.dzE && p.mt !== 'save') round(...T.act, 'net6', '丟網子', '#ffe14d', 'TAct'); else if (p.mt === 'save' || p.mt && !p.near && !p.nearItem) round(...T.act, ...MACT[p.mt], 'TAct', 0.86); else if (p.bd != null) round(...T.act, 'hammer6', '蓋下去', '#7fdc4a', 'TAct'); else if (p.near || p.nearItem) round(...T.act, p.nearItem ? 'bag' : 'gift', p.nearItem ? '換上' : '互動', '#ffe14d', 'TAct'); else if (fortOn()) round(...T.act, 'hammer6', '建造', '#6fd6ff', 'TAct');
    if (p.bd != null) { T.sk.forEach(([x, y], i) => add(x, y, 42, 'TSk' + i)); add(...T.ult, 'TUlt'); if (G.run.pend) add(...pickPos(W, H), 'TPick'); } else if (run) { T.sk.forEach(([x, y], i) => { if (manSkill() && slots(p)[i]) add(x, y, 42, 'TSk' + i); }); treeSlots(p).forEach((k, i) => { if (k) add(T.tk[i][0], T.tk[i][1], 29, 'TTk' + i); }); add(...T.ult, 'TUlt'); if (G.run.pend) add(...pickPos(W, H), 'TPick'); } if (run) add(...T.atk, 'TAtk'); else if (manAtk()) { padBtn(...T.atk, itemIcon('weapon', p.wid), '普攻', 0, 1, '#ff8a5a', { w: 1 }); add(...T.atk, 'TAtk'); } // 營地:手動才需要(打練習假人)
    if (keys.TAtk && pressed.TAtk && !manAtk()) toast('普攻現在是自動,到「暫停 → 設定」可以改手動', '#ffe9a8');
  }
  const J = JOY || { bx: 140, by: H - 130, x: 0, y: 0 }; X.globalAlpha = JOY ? 0.75 : 0.35; X.lineWidth = 4; X.strokeStyle = '#fff'; rr(X, J.bx - 76, J.by - 76, 152, 152, 76, 'rgba(36,28,52,.5)'); rr(X, J.bx + J.x * 60 - 32, J.by + J.y * 60 - 32, 64, 64, 32, '#d9d0f0'); X.globalAlpha = 1; X.strokeStyle = OUT; X.lineWidth = 3;
  if (touchAiming()) { const [x, y, r] = CANCEL(W, H), on = [...TCH.values()].some(t => t.cancel); X.strokeStyle = on ? '#fff' : OUT; rr(X, x - r, y - r, r * 2, r * 2, r, on ? '#ff3a4a' : 'rgba(192,69,90,.9)'); txt('取消', x, y, 21, '#fff'); X.strokeStyle = OUT; }
}
function touchHelp() {
  const e = UE; dim(); panel(110 - e, 60, 1060 + e * 2, 610, '手機操作說明');
  [['mspd', '左半邊:按住拖曳就是搖桿,控制移動'], ['star', '技能鈕:點一下自動瞄準;按住拖曳可以自己瞄準,放開才施放'], ['lock', '不想放了?把手指拖到紅色「取消」再放開'], ['dash', '衝刺:短時間無敵,拿來躲攻擊'], ['gift', '靠近寶箱、商店、裝備時會出現黃色按鈕,點它'], ['crit', '地上出現紅色區域代表快要被打,趕快離開'], ['exp', '撿藍色寶石升級,打完這一間再選技能;想先選就點金色箭頭'], ['gear', '左上角可以暫停和開背包;下面中間的小圓鈕是技能樹學來的招式']].forEach(([i, s], n) => { ds(icon(i), 162 - e, 134 + n * 56, 0.75); txt(s, 206 - e, 135 + n * 56, fitS(s, 25, 950 + e * 2), '#fff', 0); });
  btn('back', 654, 588, 220, 66, '知道了', closeUI, { c: '#4caf50', size: 26 }); btn('more', 406, 588, 220, 66, '更多玩法', () => pushUI('help2'), { c: '#3f7ab8', size: 26 });
}
