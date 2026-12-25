// ---------- 巨人的畫面:血條、按鈕、場外「巨人」解鎖頁、選角色頁的大卡片 ----------
const gShow = { x: 0, y: 0, mx: 0, my: 0, gs: gState() }; // 選單裡那隻會呼吸的巨人
function gPic(k, x, y, s) { gShow.gk = k; gShow.gs.t = G.t0; gShow.gs.ht = 0; X.save(); X.translate(x, y); X.scale(s, s); gDraw(gShow, shadowS()); X.restore(); X.globalAlpha = 1; }
const gHeadPic = (p, x, y, s) => { X.save(); X.translate(x, y); X.scale(s, s); ds(gpart(p.gk, 'head'), 0, 0, 1); ds(gpart(p.gk, 'scarf'), 0, 0, 1); X.restore(); };
function gHudBars(p, y, gx, gw, lives) { // 第二條血和剩下的時間
  const f = p.tf, inn = f && f.k === 'in', out = f && f.k === 'out', v = inn ? ease_((f.t - GT.asm - 0.2) / 1.1) : out ? 0 : clamp(p.ghp / p.gmhp, 0, 1), low = v < 0.3 && !f, tk = inn ? ease_((f.t - GT.asm - 0.2) / 1.1) : out ? 0 : clamp(p.gtm / p.gtmx, 0, 1), bl = !f && p.gtm < 3 && Math.sin(G.t * 16) > 0;
  gauge(gx, y + 42, gw, 28, v, low ? '#ff6a2a' : '#e0962a'); txt(inn ? '變身中' : out ? '變回人' : Math.min(Math.ceil(p.ghp), Math.round(p.gmhp)) + ' / ' + Math.round(p.gmhp), gx + gw / 2, y + 56, 20);
  ds(icon('clock'), gx + 11, y + 84, 0.36); gauge(gx + 26, y + 77, lives ? 126 : gw - 26, 15, tk, bl ? '#fff' : p.gtm < 3 && !f ? '#ff5a3a' : '#8fd06a');
}
function gPads(p, x, y, W, H) { // 變成巨人之後,技能鈕換成巨人的招式
  const N = keyName(p), solo = G.players.length === 1, tp = TOUCH ? touchPad(W, H) : null, man = manSkill(), at = i => [x + 28 + i * 56, y + PANH + 36], P = tp ? tp.sk : solo ? [[W - 266, H - 82], [W - 241, H - 175], [W - 173, H - 243], [W - 80, H - 268]] : [0, 1, 2, 3].map(at), r = tp ? 42 : solo ? 37 : 24, wait = !!p.tf, ma = manAtk(), al = ma ? N.atk : '自動', ac = ma ? '#ff8a5a' : '#8a82a5', back = p.gs.ask > G.t;
  gSk(p).forEach((k, i) => { const [a, b] = P[i], l = gLv(k); if (l) { padBtn(a, b, r, icon(k), man && !tp ? N.sk[i] : '', wait ? 0 : Math.max(0, p.gcd[k] || 0), gCdOf(p, k), '#ffb02e', { lv: l, busy: wait }); return; } X.globalAlpha = 0.55; X.lineWidth = 3; X.strokeStyle = '#6b6480'; rr(X, a - r, b - r, r * 2, r * 2, r, 'rgba(36,28,52,.88)'); ds(icon(k), a, b, r / 38); X.globalAlpha = 1; ds(icon('lock'), a + r * 0.62, b - r * 0.62, r / 62); });
  const A = tp ? tp.atk : solo ? [W - 80, H - 82, 50] : [...at(4), 24], U = tp ? tp.ult : solo ? [W - 267, H - 269, 44] : [...at(5), 24]; padBtn(...A, icon('g_fist'), tp ? ma ? '普攻' : '自動' : solo && ma ? N.atk + ' / 滑鼠' : al, 0, 1, ac); padBtn(...U, icon('g_back'), tp ? '變回人' : N.ult, 0, 1, back ? '#ff5a3a' : '#ffe14d', { busy: wait, on: back && Math.sin(G.t * 14) > 0 });
}

// ---------- 場外:技能樹的「巨人」分頁 ----------
function giantPage(a, bx, LW, ix, IW) {
  const K = GIANTK[0], Gi = GIANTS[K], own = SV.own[Gi.h], T = '#e0962a', SX = (LW - 150) / 4, SY = 117, pos = N => [bx + 75 + N.x * SX, 204 + N.y * SY], look = gLookOf(K); box(bx, 138, LW, 526, '#241c34', 14);
  gPic(look, bx + 112, 255, 0.225); txt(Gi.n, bx + 212, 170, 24, '#ffe14d', 0); const s0 = own ? HEROES[Gi.h].n + '的大招' : '先解鎖「' + HEROES[Gi.h].n + '」'; txt(s0, bx + 212, 199, fitS(s0, 17, SX * 2 - 190), own ? '#cfc6e6' : '#ffb0b0', 0);
  const X2 = bx + 75 + SX * 2 + 62; para('變成巨人以後,1~4 會換成方形的這四招;圓形的是一直有效的加成', X2, 168, 17, '#cfc6e6', bx + LW - 16 - X2, 0, 1.4);
  for (const k of GNODEK) { const N = GNODE[k]; if (!N.up) continue; const [x, y] = pos(N), [u, v] = pos(GNODE[N.up]), on = gOpen(k), my = v + 62; for (const [w, c] of [[4, OUT], [2, on ? '#ffc870' : '#4a4168']]) { pcross(u, v, u, my, w, c); pcross(u, my, x, my, w, c); pcross(x, my, x, y, w, c); } } X.lineWidth = 3; X.strokeStyle = OUT;
  for (const k of GNODEK) {
    const N = GNODE[k], [x, y] = pos(N), l = gLv(k), on = gOpen(k), mx = l >= N.max, r = N.act ? 36 : 30, can = own && on && !mx && SV.coins >= gCost(k, l), f = ui.focus === 'n' + k; ui.items.push({ id: 'n' + k, x: x - Math.min(74, SX / 2 - 3), y: y - 38, w: Math.min(148, SX - 6), h: 100, fn: () => { ui.sel = k; if (TOUCH && a.tp !== k) { a.tp = k; return; } gTryBuy(k); } }); if (f) ui.sel = k;
    const sel = ui.sel === k, p = sel ? 2 + Math.sin(G.t0 * 7) * 1.4 : 0; if (sel) { X.lineWidth = 5; X.strokeStyle = '#fff'; rr(X, x - r - 4 - p, y - r - 4 - p, (r + 4 + p) * 2, (r + 4 + p) * 2, N.act ? 16 : r + 5, OUT); }
    X.lineWidth = 4; X.strokeStyle = mx ? '#ffe14d' : l ? '#ffc870' : on ? '#cfc6e6' : '#5a5276'; rr(X, x - r, y - r, r * 2, r * 2, N.act ? 14 : r, l ? '#8a5a1c' : '#3a3150'); X.lineWidth = 3; X.strokeStyle = OUT; X.globalAlpha = l ? 1 : on ? 0.75 : 0.4; ds(icon(k), x, y - 2, N.act ? 1.06 : 0.88); X.globalAlpha = 1; if (!on) ds(icon('lock'), x + r - 5, y - r + 7, 0.42);
    if (can) ds(uiArrow('#5ee06a'), x + r - 1, y - r + 4, 0.64); const s = l + '/' + N.max, w = measure(s, 16) + 12; X.lineWidth = 2; rr(X, x - w / 2, y + r - 12, w, 22, 6, mx ? '#ffe14d' : '#241c34'); X.lineWidth = 3; txt(s, x, y + r - 1, 16, mx ? OUT : l ? '#fff' : '#a89fc0', 0.5, mx ? '' : undefined); txt(N.n, x, y + r + 22, fitS(N.n, 18, SX - 8), on ? '#fff' : '#a89fc0');
  }
  // 右邊:說明和升級
  box(ix, 138, IW, 330, '#3a3052'); const k = GNODE[ui.sel] ? ui.sel : GNODEK[0], N = GNODE[k], l = gLv(k), mx = l >= N.max, on = gOpen(k), c = gCost(k, l), ty = (N.act ? '巨人的招式・' : '一直有效・') + (mx ? '滿級' : '等級 ' + l + '/' + N.max), iw = IW - 38; ds(icon(k), ix + 48, 186, 1.1); txt(N.n, ix + 92, 172, 27, '#ffe14d', 0); txt(ty, ix + 92, 204, fitS(ty, 17, IW - 104), N.act ? '#ffc870' : '#8fd0ff', 0);
  const D = []; if (l) D.push(['現在:' + N.d(l), '#fff']); if (!mx) D.push([(l ? '下一級:' : '學會後:') + N.d(l + 1), '#c8ffc0']); if (N.top) D.push([(mx ? '滿級效果:' : '練到滿級:') + N.top, '#ffd98a']); let z = 25, y = 246; while (z > 10 && D.reduce((h, d) => h + paraH(d[0], z, iw, 1.3) + 10, 0) > 166) z--; for (const [t, q] of D) y += para(t, ix + 19, y, z, q, iw, 0, 1.3) + 10;
  const why = !own ? '先解鎖「' + HEROES[Gi.h].n + '」' : !on ? '先把「' + GNODE[N.up].n + '」練到 ' + gNeed(N) + ' 級' : ''; btn('up', ix + 14, 402, IW - 28, 58, mx ? '已經滿級' : why || (l ? '升級' : '學會') + '  ' + fmt(c) + ' 金幣', () => { ui.sel = k; gTryBuy(k); }, { c: SV.coins >= c ? '#4caf50' : '#8a5a4a', size: !why && !mx ? 23 : 18, dis: mx || !!why, why: mx ? '已經練到最高' : why });
  box(ix, 476, IW, 188, '#3a3052'); txt('換外觀', ix + 18, 496, 18, '#fff', 0); lookBtns(K, ix + 14, 513, (IW - 28) / 3, 47); const sp = gSpent(); btn('rst', ix + 14, 616, IW - 28, 42, '全部重來(退還 ' + fmt(sp) + ' 金幣)', () => pushUI('confirm', { t: '把巨人的招式全部重來嗎?', s: '會退還 ' + fmt(sp) + ' 金幣,等級全部歸零', yes: '重來', fn: () => { gRefund(); closeUI(); toast('巨人的招式已經重來,金幣退還了', '#ffe14d'); } }), { size: 17, c: '#51466e', dis: !sp, why: '還沒有升級過' });
}
function gTryBuy(k) { const h = GIANTS[GIANTK[0]].h; if (!SV.own[h]) { sfx('no'); toast('先到「角色」解鎖' + HEROES[h].n, '#ff8a8a'); return; } if (gBuy(k)) toast(GNODE[k].n + ' 升到 ' + gLv(k) + ' 級', '#ffe14d'); }
function lookBtns(K, x, y, w, h, n = 3) { Object.keys(GLOOK).forEach((k, i) => { const on = gLookOf(K) === k; btn('lk' + i, x + (i % n) * w, y + Math.floor(i / n) * (h + 3), w - 4, h, GLOOK[k][0], () => { SV.glook[K] = k; saveGame(); sfx('item'); }, { size: 18, c: on ? '#e07a3a' : '#51466e' }); }); }

// ---------- 選角色第三頁下面的橫幅:巨人長什麼樣子、換外觀、去練招式 ----------
function gHeroCard(h, x, y, w, hh, pickH) {
  const H = HEROES[h], K = GHERO[h], own = SV.own[h], pw = 252, X1 = x + pw + 8, W1 = w - pw - 8, by = y + hh - 26, bw = (W1 - 24) / 3;
  box(x, y, pw, hh, own ? '#51466e' : '#352c4a'); X.save(); X.beginPath(); X.rect(x + 6, y + 6, pw - 12, hh - 12); X.clip(); X.fillStyle = own ? '#3f3460' : '#2a2240'; X.fillRect(x + 6, by - 26, pw - 12, 60); if (!own) X.globalAlpha = 0.8; gPic(gLookOf(K), x + pw * 0.58, by, 0.42); X.globalAlpha = 1; ds(shadowS(), x + 40, by + 4, 0.8); ds(heroSpr(h, 0), x + 40, by + 4, 0.76); X.restore();
  box(X1, y, W1, hh, '#3a3052'); const t = H.n + '的大招:變成' + GIANTS[K].n; txt(t, X1 + 16, y + 27, fitS(t, 22, W1 - 120), '#ffe14d', 0); txt('換外觀', X1 + W1 - 16, y + 27, 18, '#cfc6e6', 1); lookBtns(K, X1 + 14, y + 48, bw, 47);
  btn('gsk', X1 + 14, y + hh - 80, W1 - 28, 68, '巨人技能', () => { if (G.arg.first) { sfx('no'); toast('進到基地之後,走到技能樹就能練', '#ffe9a8'); return; } pushUI('tree', { b: 3 }); }, { c: '#c9762a', size: 24, sub: own ? '花金幣學招式' : '先解鎖' + H.n + ',再花金幣學招式' });
}
