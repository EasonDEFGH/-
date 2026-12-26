'use strict';
// ---------- 沒有敵人的時候:跑得比較快,也可以打開地圖直接傳送 ----------
// 去過的房間傳到裡面,還沒去過的傳到它的門口(要不要進去自己決定)
ART_I.map = g => { for (const [x, c, d] of [[-24, '#f2d9a0', 0], [-8, '#dcb878', 5], [8, '#f2d9a0', 0]]) po(g, [x, -18 + d, x + 16, -18 + (d ? 0 : 5), x + 16, 18 + (d ? 0 : 5), x, 18 + d], c); g.fillStyle = '#c0453a'; for (const [x, y] of [[-17, 9], [-10, 4], [-3, 9]]) g.fillRect(x, y, 5, 4); po(g, [9, 11, -1, -8, 0, -18, 9, -24, 18, -18, 19, -8], '#e8323e'); el(g, 9, -13, 4, 4, '#fff'); };
let IRIS = null, MMR = null; // IRIS:傳送時畫面收成一個圓再打開;MMR:小地圖在畫面上的位置
const calmRun = () => G.scene === 'run' && G.run && !G.run.endless && !G.run.over && !G.run.won && G.room.state !== 'active' && !G.en.length;
const calmSpd = () => 1 + 0.55 * clamp((G.calmT || 0) * 1.6 - 0.5, 0, 1);
const tpRooms = () => { const m = G.map; return m.rooms.filter(r => r !== G.room && (r.state === 'clear' || r.links.some(i => m.rooms[i].state === 'clear'))); };
const canTp = () => calmRun() && !IRIS && G.players.every(p => !p.tf && !(p.rz > 0)) && alive().length > 0 && G.map.rooms.filter(r => r.seen).length > 1;
function tpSpot(r) { // 傳到哪一點
  const m = G.map; if (r.state === 'clear') { const ok = (x, y) => [-60, 0, 60].every(d => !solidPx(x + d, y)) && G.solids.every(s => Math.hypot(s.x - x, s.y - y) > s.r + 70); for (const [x, y] of [[0, 60], [0, 150], [0, -130], [-170, 60], [170, 60], [-170, 150], [170, 150]]) if (ok(r.cx + x, r.cy + y)) return [r.cx + x, r.cy + y, r]; return [r.cx, r.cy + 150, r]; }
  const a = m.rooms[r.links.find(i => m.rooms[i].state === 'clear')]; return a.gy === r.gy ? [a.gx < r.gx ? r.x - 96 : r.x + r.pw + 96, a.cy, a] : [a.cx, a.gy < r.gy ? r.y - 84 : r.y + r.ph + 104, a];
}
function travelTo(r) {
  if (!canTp() || !tpRooms().includes(r)) return; const [x, y, room] = tpSpot(r), puff = () => { for (const p of alive()) { ringFx(p.x, p.y, 84, '#9fe4ff', 0.35, 6); burst(p.x, p.y - 20, 14, ['#fff', '#9fe4ff', '#c9a4ff'], 240, 8, 0.45, 0, -160); } };
  puff(); sfx('blink'); G.calmT = 0; IRIS = { t: 0, go() { const N = G.players.length > 1; G.players.forEach((p, i) => { p.x = x + (N && a_(room, r) ? (i ? 34 : -34) : 0); p.y = y + (N && !a_(room, r) ? (i ? 34 : -34) : 0); p.tr.length = 0; p.dashT = 0; p.inv = Math.max(p.inv, 0.6); }); for (const a of G.allies) { a.x = x + rand(-40, 40); a.y = y + rand(-30, 30); } G.room = room; G.cam.x = x; G.cam.y = y - 30; puff(); } };
}
const a_ = (a, r) => a === r || a.gx === r.gx; // 上下的走道左右並排,左右的走道前後並排
function irisTick(dt) { const I = IRIS; I.t += dt; if (I.t > 0.24 && !I.done) { I.done = 1; I.go(); sfx('blink'); } if (I.t > 0.6) IRIS = null; }
function drawIris(W, H) { // 一格一格的圓,配合像素風
  const I = IRIS, t = I.t, k = t < 0.24 ? 1 - t / 0.24 : t < 0.32 ? 0 : (t - 0.32) / 0.28, z = G.cam.z / hudScale(), p = alive()[0] || G.players[0], cx = W / 2 + (p.x - G.cam.x) * z, cy = H / 2 + (p.y - 30 - G.cam.y) * z, R = k * k * Math.hypot(W, H) * 0.62, s = 14; X.fillStyle = '#17101f'; if (R < 4) { X.fillRect(0, 0, W, H); return; }
  const y0 = Math.max(0, Math.floor((cy - R) / s) * s), y1 = Math.min(H, cy + R); if (y0 > 0) X.fillRect(0, 0, W, y0 + 1); let y = y0; for (; y < y1; y += s) { const d = y + s / 2 - cy, w = Math.round(Math.sqrt(Math.max(0, R * R - d * d)) / s) * s; if (cx - w > 0) X.fillRect(0, y, cx - w, s + 1); if (cx + w < W) X.fillRect(cx + w, y, W - cx - w, s + 1); } if (y < H) X.fillRect(0, y - 1, W, H - y + 1);
}
// 小地圖旁邊的圓鈕(電腦也可以直接點小地圖,或按 N)
function mapBtn(W, H, duo) {
  if (!MMR || !canTp()) return; const [x, y, w, h] = MMR, r = TOUCH ? 32 : 26, bx = x - r - 14, by = duo ? y + h - r - 12 : y + r + 4; padBtn(bx, by, r, icon('map'), TOUCH ? '' : 'N', 0, 1, '#9fe4ff'); if (TOUCH) { TBTN.push({ x: bx, y: by, r, k: 'TMap' }); return; }
  const a = mouse.fx * W, b = mouse.fy * H; if (mouse.click && (a > x && a < x + w && b > y && b < y + h || Math.hypot(a - bx, b - by) < r + 6)) openUI('map');
}
function mapKey() { if ((pressed.KeyN || pressed.TMap) && canTp()) openUI('map'); }
P.map = () => {
  const m = G.map, T = tpRooms(), L = m.rooms.filter(r => r.seen || r.links.some(i => m.rooms[i].seen)), x0 = Math.min(...L.map(r => r.gx)), x1 = Math.max(...L.map(r => r.gx)), y0 = Math.min(...L.map(r => r.gy)), y1 = Math.max(...L.map(r => r.gy)), cw = Math.min(196, 1080 / (x1 - x0 + 1)), ch = Math.min(124, 440 / (y1 - y0 + 1)), W = Math.max(620, (x1 - x0 + 1) * cw + 80), Hh = (y1 - y0 + 1) * ch + 150, X0 = 640 - (x1 - x0 + 1) * cw / 2, Y0 = 360 - Hh / 2 + 48, at = r => [X0 + (r.gx - x0 + 0.5) * cw, Y0 + (r.gy - y0 + 0.5) * ch], bw = cw - 26, bh = ch - 26;
  dim(); panel(640 - W / 2, 360 - Hh / 2, W, Hh, '傳送'); for (const r of L) for (const i of r.links) { const q = m.rooms[i]; if (i > r.id && L.includes(q) && (r.seen || q.seen)) pcross(...at(r), ...at(q), 5, r.seen && q.seen ? '#d9d0f0' : '#8a82a5'); }
  const IC = { boss: 'skull', shop: 'shop', treasure: 'gift', altar: 'star', fun: 'dice', elite: 'crit' }, nx = T.filter(r => r.state === 'new').sort((a, b) => (a.type === 'boss') - (b.type === 'boss') || (b.type === 'fight') - (a.type === 'fight'))[0]; ui.want = nx ? 'r' + nx.id : null;
  for (const r of L) { const [x, y] = at(r), on = r === G.room, nw = r.state !== 'clear', ic = IC[r.type], gl = nw && GOAL[r.goal0], lk = r.lock, far = !on && !T.includes(r); btn('r' + r.id, x - bw / 2, y - bh / 2, bw, bh, on ? '' : gl ? '' : ic || !nw ? ROOMN[r.type] : '?', () => { G.ui = null; resetUI(); if (!on) travelTo(r); }, { size: ic || !nw ? 21 : 32, icon: on ? 0 : ic, dis: far, why: '還太遠了,先打完它隔壁的房間', sub: !on && !far && nw && !gl && bh > 70 ? lk ? '門鎖著' : '到門口' : 0, c: on ? '#8a6a20' : r.type === 'boss' ? '#a0305a' : nw ? '#5a5276' : '#3f9a56' }); if (gl && !on) { const s = Math.min(bh * 0.62, 54); dsGoal(r.goal0, x - bw / 2 + 34, y, s); txt(GNAME[r.goal0], x + 26, y, fitS(GNAME[r.goal0], 20, bw - 72), far ? '#aaa5bb' : '#fff'); } if (on) { const p = G.players[0]; X.save(); X.beginPath(); X.rect(x - bw / 2, y - bh / 2, bw, bh - 7); X.clip(); ds(heroSpr(p.h, 0, 0), x, y + bh * 0.5 + 12, bh / 74); X.restore(); } }
  btn('back', 640 - 110, 360 + Hh / 2 - 74, 220, 54, '關閉', closeUI, { c: '#c0455a' });
};
