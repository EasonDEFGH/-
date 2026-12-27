// ---------- 裝備配置畫面 ----------
ART_I.kit = g => { // 衣架上掛一件衣服
  g.lineWidth = 7; g.strokeStyle = OUT; g.beginPath(); g.arc(0, -20, 5, Math.PI, Math.PI * 2.4); g.lineTo(0, -10); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#dfe7f5'; g.stroke(); g.strokeStyle = OUT; g.lineWidth = 3;
  po(g, [-9, -9, 9, -9, 27, 3, 20, 13, 14, 9, 14, 26, -14, 26, -14, 9, -20, 13, -27, 3], '#ffd02e'); po(g, [-6, -9, 6, -9, 0, -1], '#fff'); po(g, [0, 5, 3, 11, 9, 12, 4, 16, 6, 22, 0, 18, -6, 22, -4, 16, -9, 12, -3, 11], '#e0573a', 0);
};
let pvKey = '', pvE = null; // 選角色時,還沒上場的職業先算出它會穿什麼(東西沒變就不重算)
function previewGear(h, slot) {
  if (onField().includes(h)) return SV.eq[h]; const k = [h, slot, SV.nid, SV.items.length, SV.coins, SV.coop ? SV.p : 0].join(); if (k !== pvKey) { pvKey = k; pvE = planGear(h, SV.coop ? SV.p[1 - slot] : null).E; if (!pvE.weapon) pvE.weapon = freeWeapon(h); } return pvE;
}
function gearPic(it, x, y, s, name) { // 只看不能點的裝備格子
  pbox(x, y, s, s, 1, it ? RAR[it.r].bg : '#2a2340', OUT); if (!it) { txt(name, x + s / 2, y + s / 2, fitS(name, 16, s - 8), '#8d84a6'); return; }
  ds(itemIcon(BASE[it.b].kind, it.b), x + s / 2, y + s / 2 - 3, s / 78); pips(x + s / 2, y + s - 8, it.r + 1, RAR[it.r].c, s); if (it.p) txt('+' + it.p, x + s - 5, y + 12, 15, '#fff', 1);
}
P.kit = function () {
  const e = UE, x0 = 60 - e, W = 1160 + e * 2, gx = x0 + 22, h = curHero(), cw = (W - 72) / 3, ch = 258, now = heroPower(h), naked = !SLOTS.some(([s]) => itemById(SV.eq[h][s])); dim(); panel(x0, 44, W, 642, '裝備配置'); if (ui.ini) { ui.ini = 0; ui.want = SV.kit[0] ? 'w0' : 's0'; }
  heroTabs(gx, 82); const tx = gx + (SV.coop ? 308 : 160), tw = x0 + W - 382 - tx, tip = '整套存起來,每個職業都能一鍵換上'; txt(tip, tx, 105, fitS(tip, 19, tw), '#ffe9a8', 0); backBtn(x0 + W - 172, 80);
  btn('best', x0 + W - 370, 80, 188, 46, '一鍵換上最強的', () => { wearBest(h); afterEquip(); sfx('item'); toast('換上最強的裝備了!', '#6fe87a'); }, { c: '#4caf50', size: 18 });
  SV.kit.forEach((k, i) => {
    const x = gx + (i % 3) * (cw + 14), y = 140 + Math.floor(i / 3) * (ch + 12), on = k && kitOn(k, h), N = '配置 ' + (i + 1), c = Math.min(66, (cw - 28 - 24) / 5), sx = (cw - 28 - c * 5) / 4, put = () => { saveKit(i, h); saveGame(); sfx('item'); toast('存到' + N + '了', '#6fe87a'); };
    box(x, y, cw, ch, on ? '#45633f' : '#3a3052'); txt(N, x + 16, y + 28, 23, '#fff', 0); if (!k) { txt('空的', x + cw - 16, y + 28, 18, '#a89fc0', 1); }
    else { ds(heroSpr(k.h, 0), x + 124, y + 47, 0.42); const v = powerOf(h, k.e), t = '戰力 ' + v; txt(t, x + cw - 16, y + 28, 19, on ? '#ffe14d' : v >= now ? '#6fe87a' : '#ff8a8a', 1); }
    SLOTS.forEach(([s, n], j) => gearPic(k ? itemById(k.e[s]) : null, x + 14 + j * (c + sx), y + 54, c, n.slice(-2)));
    if (!k) { btn('s' + i, x + 14, y + 140, cw - 28, 60, '把現在的裝備存到這裡', put, { c: '#3a7bd0', size: 19, icon: 'disk', dis: naked, why: '身上沒有裝備' }); return; }
    btn('w' + i, x + 14, y + 134, cw - 28, 54, on ? '穿著中' : '換上', () => { const [busy, gone] = wearKit(k, h); afterEquip(); sfx('item'); toast('換上' + N + '了' + (busy ? '(' + busy + ' 件隊友正在穿)' : gone ? '(' + gone + ' 件已經不在了)' : ''), '#6fe87a'); }, { c: '#4caf50', size: 24, dis: on, why: '已經穿著這一套了' });
    btn('s' + i, x + 14, y + 200, (cw - 40) / 2, 46, '改存現在的', () => pushUI('confirm', { t: N + '要改成現在穿的這一套嗎?', yes: '改存', fn: () => { closeUI(); put(); } }), { c: '#3a7bd0', size: 18, dis: on || naked, why: naked ? '身上沒有裝備' : '已經是這一套了' });
    btn('d' + i, x + 26 + (cw - 40) / 2, y + 200, (cw - 40) / 2, 46, '清空', () => pushUI('confirm', { t: '要清空' + N + '嗎?', s: '裝備還在背包裡,不會不見', yes: '清空', fn: () => { closeUI(); SV.kit[i] = null; saveGame(); } }), { c: '#51466e', size: 18 });
  });
};
