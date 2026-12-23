// ---------- 遊戲狀態 ----------
const TILE = 64;
const G = {
  scene: 'title', ui: null, arg: null, t: 0, hit: 0, players: [], allies: [], en: [], shots: [], es: [], lobs: [], zones: [], tele: [], parts: [], fx: [], nums: [], picks: [], props: [], spawns: [],
  map: null, room: null, run: null, boss: null, cam: { x: 0, y: 0, z: 1, sh: 0 }, toasts: [], banner: null, solids: [],
};
const inUI = () => !!G.ui;

// ---------- 特效等級 ----------
const FXL = [{ parts: 90, nums: 18, glow: 0, res: 0.7, cap: 60, n: '低' }, { parts: 260, nums: 40, glow: 1, res: 0.9, cap: 85, n: '中' }, { parts: 650, nums: 80, glow: 1, res: 1, cap: 110, n: '高' }];
let Q = FXL[2], autoL = 2, autoRes = 1, perfN = 0, perfS = 0, goodT = 0, lastDrop = 0, fpsShow = 60;
function applyFx() { if (OPT.fx === 'auto') { Q = FXL[autoL]; setRes(autoRes); } else { Q = FXL[+OPT.fx]; setRes(Q.res); } }
const keepAuto = () => { OPT.al = autoL; OPT.ar = autoRes; saveOpt(); }; // 記住這台電腦適合的畫質,下次一開場就順
function perfTick(raw) { // raw:兩幀間隔(秒)。太慢就先降解析度,再降特效
  if (raw > 0.5) { perfN = perfS = 0; return; }
  perfN++; perfS += raw; if (perfS < 1.2) return;
  const avg = perfS / perfN; fpsShow = 1 / avg; perfN = perfS = 0;
  if (OPT.fx !== 'auto' || inUI()) return;
  if (avg > 1 / 45) { goodT = 0; lastDrop = G.t; if (autoRes > 0.75) autoRes -= 0.13; else if (autoL > 0) autoL--; else if (autoRes > 0.55) autoRes -= 0.1; else return; applyFx(); keepAuto(); }
  else if (avg < 1 / 56) { goodT += 1.2; if (goodT > 12 && G.t - lastDrop > 40) { goodT = 0; if (autoL < 2) autoL++; else if (autoRes < 1) autoRes = Math.min(1, autoRes + 0.13); applyFx(); keepAuto(); } }
}

// ---------- 粒子與特效 ----------
const dotS = c => spr('dot' + c, 20, 20, g => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); });
// k:0 圓點 1 發光 2 方塊紙花
function part(x, y, vx, vy, life, size, c, k = 0, gr = 0) { if (G.parts.length >= Q.parts) return; if (k === 1 && !Q.glow) k = 0, size *= 0.4; G.parts.push({ x, y, vx, vy, t: life, T: life, s: size, c, k, g: gr, r: rand(0, TAU) }); }
function burst(x, y, n, c, sp = 200, size = 5, life = 0.4, k = 0, gr = 0) { if (Q === FXL[0]) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(0.3, 1) * sp; part(x, y, Math.cos(a) * v, Math.sin(a) * v, rand(0.5, 1) * life, rand(0.6, 1.2) * size, Array.isArray(c) ? pick(c) : c, k, gr); } }
function fxAdd(o) { if (G.fx.length < 90) { o.t = o.T = o.T || 0.2; G.fx.push(o); } }
const ringFx = (x, y, r, c, T = 0.35, w = 8) => fxAdd({ k: 'ring', x, y, r, c, T, w });
const shake = v => { if (OPT.shake) G.cam.sh = Math.min(18, Math.max(G.cam.sh, v)); };
function num(x, y, s, c, big) { if (G.nums.length >= Q.nums) G.nums.shift(); G.nums.push({ x: x + rand(-10, 10), y, s: String(s), c, t: 0.7, big: big || 0 }); }
function boomFx(x, y, r, c = ['#ffe14d', '#ff8a2a', '#ff4a2a']) { ringFx(x, y, r * 1.1, '#ffd98a', 0.3, 5); if (pfx(c[0] === '#c8b090' ? 'slam' : r < 85 ? 'boomS' : r < 160 ? 'boomM' : 'boomL', x, y)) burst(x, y, 8, c, r * 3.4, 8, 0.45); else { fxAdd({ k: 'boom', x, y, r, T: 0.28 }); burst(x, y, 14, c, r * 3.4, 9, 0.5); burst(x, y, 6, '#5a5060', r * 1.4, 14, 0.8); } shake(r / 16); sfx('boom'); }
function toast(s, c = '#fff', T = 3.2) { G.toasts.push({ s, c, t: T }); if (G.toasts.length > 5) G.toasts.shift(); }
function banner(a, b = '', c = '#ffe14d', T = 2.4) { G.banner = { a, b, c, t: T, T }; }
function updateFx(dt) {
  const P = G.parts; let j = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i]; p.t -= dt; if (p.t <= 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const f = 1 - 3 * dt; p.vx *= f; p.vy *= f; P[j++] = p; } P.length = j;
  G.fx = G.fx.filter(f => (f.t -= dt) > 0);
  j = 0; for (const n of G.nums) { n.t -= dt; n.y -= 46 * dt; if (n.t > 0) G.nums[j++] = n; } G.nums.length = j;
  G.cam.sh = Math.max(0, G.cam.sh - 40 * dt);
}

// ---------- 地圖 ----------
function newMap(w, h, th) { return { w, h, t: new Uint8Array(w * h), rooms: [], th, chunks: new Map() }; }
const tileAt = (m, x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h ? 0 : m.t[y * m.w + x];
const solidPx = (x, y) => { const t = tileAt(G.map, Math.floor(x / TILE), Math.floor(y / TILE)); return t === 0 || t === 2; };
function carve(m, x, y, w, h, v) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (v === 1 || !m.t[j * m.w + i]) m.t[j * m.w + i] = v; }
const RSIZE = { start: [13, 10], fight: [22, 16], elite: [22, 16], boss: [26, 18], shop: [13, 10], treasure: [13, 10], altar: [13, 10], fun: [15, 11], arena: [32, 24], base: [30, 21] };
const ROOMN = { start: '起點', fight: '戰鬥房', elite: '菁英房', boss: '頭目房', shop: '商人', treasure: '寶箱房', altar: '祭壇', fun: '遊樂場' };
function addRoom(m, type, cx, cy) { const [w, h] = RSIZE[type], x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), r = { type, tx: x, ty: y, w, h, x: x * TILE, y: y * TILE, pw: w * TILE, ph: h * TILE, cx: (x + w / 2) * TILE, cy: (y + h / 2) * TILE, state: 'new', seen: false, doors: [], links: [], id: m.rooms.length }; carve(m, x, y, w, h, 1); m.rooms.push(r); return r; }
const PITX = 34, PITY = 25;
function genStage(th) {
  const main = ['start', 'fight', 'fight', 'fight', 'elite', 'fight', 'boss'], side = shuffle(['treasure', 'altar', 'fun']), D = [[1, 0], [0, -1], [0, 1]];
  for (let tries = 0; ; tries++) {
    const occ = new Map(), k = (x, y) => x + ',' + y, list = []; let x = 0, y = 0, last = -1, ok = true;
    main.forEach((type, i) => { if (!ok) return; if (i) { const o = D.map((d, j) => j).filter(j => !(last > 0 && j > 0 && j !== last) && Math.abs(y + D[j][1]) <= 1 && !occ.has(k(x + D[j][0], y + D[j][1]))); if (!o.length) { ok = false; return; } last = weighted(o, j => j ? 1 : 1.3); x += D[last][0]; y += D[last][1]; } const n = { type, x, y, from: i - 1 }; occ.set(k(x, y), n); list.push(n); });
    if (!ok) continue;
    const put = (type, cand) => { for (const i of shuffle(cand)) for (const d of shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]])) { const nx = list[i].x + d[0], ny = list[i].y + d[1]; if (Math.abs(ny) > 2 || occ.has(k(nx, ny))) continue; const n = { type, x: nx, y: ny, from: i }; occ.set(k(nx, ny), n); list.push(n); return true; } return false; };
    if (!put('shop', [2, 3, 4]) || !side.every((s, i) => put(s, i ? [3, 4, 5] : [1, 2, 3])) && tries < 60) continue;
    const mx = Math.min(...list.map(n => n.x)), my = Math.min(...list.map(n => n.y)), Mx = Math.max(...list.map(n => n.x)), My = Math.max(...list.map(n => n.y));
    const m = newMap((Mx - mx + 1) * PITX, (My - my + 1) * PITY, th);
    for (const n of list) { n.gx = n.x - mx; n.gy = n.y - my; n.r = addRoom(m, n.type, n.gx * PITX + PITX / 2, n.gy * PITY + PITY / 2); n.r.gx = n.gx; n.r.gy = n.gy; }
    list.forEach((n, i) => { n.r.order = i < main.length ? i : 0; if (n.from >= 0) linkRooms(m, list[n.from].r, n.r); });
    m.gw = Mx - mx + 1; m.gh = My - my + 1; return m;
  }
}
function linkRooms(m, a, b) {
  a.links.push(b.id); b.links.push(a.id);
  if (a.gy === b.gy) { const [l, r] = a.gx < b.gx ? [a, b] : [b, a], y = Math.round(l.cy / TILE) - 2, x0 = l.tx + l.w; carve(m, x0, y, r.tx - x0, 4, 3); l.doors.push([x0, y, 1, 4]); r.doors.push([r.tx - 1, y, 1, 4]); }
  else { const [u, d] = a.gy < b.gy ? [a, b] : [b, a], x = Math.round(u.cx / TILE) - 2, y0 = u.ty + u.h; carve(m, x, y0, 4, d.ty - y0, 3); u.doors.push([x, y0, 4, 1]); d.doors.push([x, d.ty - 1, 4, 1]); }
}
function setDoors(r, closed) { for (const [x, y, w, h] of r.doors) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) G.map.t[j * G.map.w + i] = closed ? 2 : 3; if (r.doors.length) sfx('door'); }
const inRoom = (r, o, m = 0) => o.x > r.x + m && o.x < r.x + r.pw - m && o.y > r.y + m && o.y < r.y + r.ph - m;

// 地板先畫成一塊塊大圖快取
const CH = 4, CHMAX = 150, hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function chunk(m, cx, cy) {
  const key = cy * 1000 + cx; let c = m.chunks.get(key); if (c) { m.chunks.delete(key); m.chunks.set(key, c); return c; }
  const S = CH * TILE, n = S * ART, F = 3; if (scr.width < n * F || scr.height < n * F) { scr.width = Math.max(scr.width, n * F); scr.height = Math.max(scr.height, n * F); }
  const g = SG; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.scale(ART * F, ART * F); g.translate(-cx * S, -cy * S); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = m.th.v; g.fillRect(cx * S, cy * S, S, S);
  for (let y = cy * CH - 1; y <= cy * CH + CH; y++) for (let x = cx * CH - 1; x <= cx * CH + CH; x++) drawTile(g, m, x, y);
  if (m.chunks.size >= CHMAX) { const k = m.chunks.keys().next().value; c = m.chunks.get(k); m.chunks.delete(k); } else { c = document.createElement('canvas'); c.width = c.height = n; } const im = crunch(g.getImageData(0, 0, n * F, n * F).data, n, n, F, 1); floorTex(im, m, n, cx * n, cy * n); c.getContext('2d').putImageData(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  m.chunks.set(key, c); return c;
}
// 地板的質感:大片的深淺(偏冷的陰影、偏暖的亮處,交界用點點過渡)、每塊磚的亮邊和暗邊、零星的小顆粒
const NOISE = (x, y, q) => { const u = x / q, v = y / q, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return lerp(lerp(hash(i, j, q), hash(i + 1, j, q), s), lerp(hash(i, j + 1, q), hash(i + 1, j + 1, q), s), t); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function floorTex(im, m, n, ox, oy) {
  const d = im.data, P = TILE * ART, soft = m.th.deco === 'grass' || m.th.deco === 'snow' || m.th.deco === 'sea' || m.th.deco === 'lava', NW = n / 4 + 1, V = new Float32Array(NW * NW);
  for (let j = 0; j < NW; j++) for (let i = 0; i < NW; i++) V[j * NW + i] = NOISE(ox + i * 4, oy + j * 4, 46) * 0.65 + NOISE(ox + i * 4, oy + j * 4, 17) * 0.35;
  for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++, k += 4) {
    if (d[k] + d[k + 1] + d[k + 2] < 120) continue; const X1 = ox + x, Y1 = oy + y, t = tileAt(m, Math.floor(X1 / P), Math.floor(Y1 / P)), i = x >> 2, j = y >> 2, a = (x & 3) / 4, b = (y & 3) / 4, q = j * NW + i;
    let v = (lerp(lerp(V[q], V[q + 1], a), lerp(V[q + NW], V[q + NW + 1], a), b) - 0.5) * 7 + (BAYER[(Y1 & 3) * 4 + (X1 & 3)] - 7.5) / 15; v = clamp(Math.round(v), -2, 2);
    if (t) { const u = X1 % P, w = Y1 % P, h = hash(X1, Y1, 7); if (!soft || t >= 2) { if (w === 0) v += 1.6; else if (w === P - 1 || u === P - 1) v -= 1.6; else if (u === 0) v += 0.7; } if (h > 0.985) v += 1.6; else if (h < 0.02) v -= 1.6; }
    if (v > 0) { const e = v * 0.05; d[k] += (255 - d[k]) * e; d[k + 1] += (246 - d[k + 1]) * e; d[k + 2] += (205 - d[k + 2]) * e; } else if (v < 0) { const e = -v * 0.062; d[k] += (44 - d[k]) * e; d[k + 1] += (28 - d[k + 1]) * e; d[k + 2] += (96 - d[k + 2]) * e; }
  }
}
// 每一幀最多先做一塊快走到的地板,或一張等一下會用到的旋轉圖,避免走一走突然頓一下
const warmQ = [];
function prewarm(m, x0, x1, y0, y1) {
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if ((x < x0 || x > x1 || y < y0 || y > y1) && x >= 0 && y >= 0 && x * CH < m.w && y * CH < m.h && !m.chunks.has(y * 1000 + x)) { chunk(m, x, y); return; }
  if (warmQ.length) warmQ.pop()();
}
function warmShots(p) { for (const ev of [0, 1]) { const W = WPN[ownId(p.h, ev)]; for (const w of [W, W.also, ev ? 0 : p.W2]) if (w && w.spr && ART_B[w.spr]) for (let r = 0; r < ROT; r++) warmQ.push(() => pix(bspr(w.spr), (w.sc || 1) * ART, (w.sc || 1) * ART, r * TAU / ROT)); } }
function drawTile(g, m, x, y) {
  const t = tileAt(m, x, y), T = TILE, px = x * T, py = y * T, th = m.th, h = hash(x, y);
  if (t) {
    g.fillStyle = t >= 2 ? th.cor : (x + y) % 2 ? th.f[0] : th.f[1]; g.fillRect(px, py, T + 0.6, T + 0.6);
    if (t >= 2) { g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 3; g.strokeRect(px + 4, py + 4, T - 8, T - 8); }
    else if (h > 0.62) floorDeco(g, th.deco, px + 14 + hash(x, y, 1) * 34, py + 14 + hash(x, y, 2) * 34, hash(x, y, 3), th);
    if (!tileAt(m, x, y - 1)) { g.fillStyle = 'rgba(10,0,20,.20)'; g.fillRect(px, py, T, 14); }
    return;
  }
  const s = tileAt(m, x, y + 1); let nb = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (tileAt(m, x + i, y + j)) nb = 1;
  if (!nb) return;
  g.fillStyle = th.w[0]; g.fillRect(px, py, T + 0.6, T + 0.6);
  g.fillStyle = 'rgba(255,255,255,.10)'; if (h > 0.5) { g.beginPath(); g.arc(px + 18 + h * 26, py + 14, 7, 0, TAU); g.fill(); }
  g.strokeStyle = OUT; g.lineWidth = 5;
  if (s) {
    g.fillStyle = th.w[1]; g.fillRect(px, py + 24, T + 0.6, T - 24); g.fillStyle = th.w[2]; g.fillRect(px, py + T - 9, T + 0.6, 9);
    g.save(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.moveTo(px, py + 42); g.lineTo(px + T, py + 42); g.moveTo(px + 32, py + 24); g.lineTo(px + 32, py + 42); g.moveTo(px + 14, py + 42); g.lineTo(px + 14, py + T); g.moveTo(px + 48, py + 42); g.lineTo(px + 48, py + T); g.stroke(); g.restore();
    line(g, px, py + 24, px + T, py + 24, 3); line(g, px, py + T, px + T, py + T, 5);
  }
  if (tileAt(m, x, y - 1)) line(g, px, py, px + T, py, 5); if (tileAt(m, x - 1, y)) line(g, px, py, px, py + T, 5); if (tileAt(m, x + 1, y)) line(g, px + T, py, px + T, py + T, 5);
}
function line(g, a, b, c, d, w) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
function floorDeco(g, k, x, y, h, th) {
  g.save(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(0,0,0,.18)';
  if (k === 'grass') { if (h < 0.3) { for (let i = 0; i < 5; i++) { g.fillStyle = ['#fff', '#ffe14d', '#ffb0d0'][Math.floor(h * 10) % 3]; g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 5, y + Math.sin(i * 1.257) * 5, 3.6, 0, TAU); g.fill(); } g.fillStyle = '#ff9a2a'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } else { g.strokeStyle = '#5f9a4a'; for (const o of [-6, 0, 6]) { g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o * 1.5, y - 9 - (o ? 0 : 3)); g.stroke(); } } }
  else if (k === 'snow') { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x, y, 13 + h * 8, 6 + h * 3, 0, 0, TAU); g.fill(); }
  else if (k === 'lava') { g.strokeStyle = h < 0.45 ? '#ff7a2a' : 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 14, y - 4); g.lineTo(x - 4, y + 4); g.lineTo(x + 5, y - 2); g.lineTo(x + 15, y + 7); g.stroke(); }
  else if (k === 'sea') { if (h < 0.2) star(g, x, y, 9, '#ff8a6a', 5, 0.5); else if (h < 0.4) { el(g, x, y, 7, 5, '#fff0d8'); for (const d of [-3, 0, 3]) ln(g, [x, y + 4, x + d, y - 4], '#d8a888', 1.5); } else { g.strokeStyle = 'rgba(120,90,40,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 16, y); g.quadraticCurveTo(x - 8, y - 6, x, y); g.quadraticCurveTo(x + 8, y + 6, x + 16, y); g.stroke(); } }
  else if (k === 'candy') { for (let i = 0; i < 3; i++) { const a = h * 9 + i * 2.1; ln(g, [x + i * 9 - 9, y + Math.sin(a) * 8, x + i * 9 - 9 + Math.cos(a) * 7, y + Math.sin(a) * 8 + Math.sin(a) * 7], ['#ff5a9a', '#4ac0ff', '#ffd02e', '#fff', '#7ad85a'][Math.floor(h * 50 + i) % 5], 4); } }
  else if (k === 'metal') { if (h < 0.25) { g.save(); g.lineWidth = 5; g.strokeStyle = '#ffc42e'; for (const d of [-9, 0, 9]) { g.beginPath(); g.moveTo(x + d - 4, y + 7); g.lineTo(x + d + 4, y - 7); g.stroke(); } g.restore(); } else for (const [a, b] of [[-11, -8], [11, -8], [-11, 8], [11, 8]]) { g.fillStyle = 'rgba(20,26,40,.4)'; g.beginPath(); g.arc(x + a, y + b, 2.6, 0, TAU); g.fill(); } }
  else if (k === 'grave' && h < 0.4) { g.strokeStyle = 'rgba(20,10,40,.35)'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x, y + 5); g.lineTo(x + 8, y - 5); g.stroke(); }
  else { g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(x, y, 7 + h * 5, 5 + h * 2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x - 2, y - 2, 4, 2.5, 0, 0, TAU); g.fill(); }
  g.restore();
}

// ---------- 移動與碰撞 ----------
function moveEnt(e, dx, dy, r, noSolid) {
  const b = r * 0.8, ok = (x, y) => !(solidPx(x - b, y - b * 0.6) || solidPx(x + b, y - b * 0.6) || solidPx(x - b, y + b * 0.5) || solidPx(x + b, y + b * 0.5));
  let hitWall = false; const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 24)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) { if (ok(e.x + dx, e.y)) e.x += dx; else hitWall = true; if (ok(e.x, e.y + dy)) e.y += dy; else hitWall = true; }
  if (!noSolid) for (const s of G.solids) { const rx = e.x - s.x, ry = e.y - s.y, R = r + s.r, q = rx * rx + ry * ry; if (q < R * R && q > 0.01) { const d = Math.sqrt(q), nx = s.x + rx / d * R, ny = s.y + ry / d * R; if (ok(nx, e.y)) e.x = nx; if (ok(e.x, ny)) e.y = ny; hitWall = hitWall || s; } }
  return hitWall;
}
function freeSpot(r, m = 90, away = 0) { // 房間裡的空位
  let q; for (let i = 0; i < 40; i++) { q = { x: rand(r.x + m, r.x + r.pw - m), y: rand(r.y + m, r.y + r.ph - m) }; if (G.props.every(p => Math.hypot(p.x - q.x, p.y - q.y) > (p.r || 20) + 44) && G.players.every(p => dist(p, q) > away) && Math.abs(q.x - r.cx) + Math.abs(q.y - r.cy) > 40) return q; } return q;
}
// 敵人空間格,加速碰撞搜尋
const grid = new Map(), GC = 96;
function buildGrid() { grid.clear(); for (const e of G.en) { const k = Math.floor(e.x / GC) + Math.floor(e.y / GC) * 4096; const a = grid.get(k); if (a) a.push(e); else grid.set(k, [e]); } }
function eachNear(x, y, r, fn) { // fn 回傳 true 可中止
  const R = r + 60, x0 = Math.floor((x - R) / GC), x1 = Math.floor((x + R) / GC), y0 = Math.floor((y - R) / GC), y1 = Math.floor((y + R) / GC);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const a = grid.get(i + j * 4096); if (a) for (const e of a) if (!e.dead && (e.x - x) ** 2 + (e.y - e.h * 0.35 - y) ** 2 < (r + e.r) ** 2 && fn(e)) return; }
}

// ---------- 場景物件 ----------
function addProp(k, x, y, o = {}) { const p = Object.assign({ k, x, y, r: 20, art: k, t: rand(0, 9), h: 40 }, PROPS[k] || {}, o); G.props.push(p); if (p.solid) G.solids.push(p); return p; }
function rmProp(p) { p.gone = true; G.solids = G.solids.filter(s => s !== p); }
const PROPS = {
  crate: { solid: 1, r: 22, hp: 1, brk: 1, h: 44, lab: '木箱' }, barrel: { solid: 1, r: 19, hp: 1, brk: 1, h: 48, lab: '爆炸桶', verb: '踢出去', use(p, o) { kickBarrel(p, o); } },
  chest: { solid: 1, r: 25, h: 46, lab: '寶箱', verb: '打開', can: o => !o.open, use(p, o) { openChest(p, o); } },
  altar: { solid: 1, r: 32, h: 88, lab: '祭壇', verb: '許願', can: o => !o.used, use(p, o) { openUI('altar', { o, p }); } }, stall: { solid: 1, r: 46, h: 112, lab: '商人', verb: '買東西', use(p, o) { openUI('merchant', { o, p }); } },
  fountain: { solid: 1, r: 46, h: 86, lab: '治療噴泉', verb: '喝水', can: o => !o.used, use(p, o) { o.used = 1; o.lab = '噴泉(喝完了)'; for (const q of G.players) if (!q.down) heal(q, q.s.hp * 0.6); sfx('heal'); burst(o.x, o.y - 40, 26, ['#9ce8ff', '#5ee06a', '#fff'], 260, 7, 0.8); } },
  slots: { solid: 1, r: 30, h: 92, lab: '拉霸機', verb: '拉一次(40 金幣)', can: o => !(o.spin > 0), use(p, o) { useSlots(p, o); } }, cannon: { solid: 1, r: 26, h: 50, lab: '大砲', verb: '發射', can: o => !(o.cd > 0), use(p, o) { fireCannon(p, o); } },
  spring: { r: 24, h: 24, lab: '彈簧墊', flat: 1, touch(p, o) { if (p.air > 0) return; p.air = p.airT = 0.7; p.inv = Math.max(p.inv, 0.9); const l = Math.hypot(p.mx, p.my) || 1; p.avx = (p.mx / l || p.face) * 430; p.avy = p.my / l * 430; o.sq = 0.3; sfx('bounce'); } },
  soccer: { r: 15, h: 26, lab: '足球', ball: 1 }, cage: { solid: 1, r: 34, h: 78, lab: '被關住的夥伴', verb: '救出來', can: () => !G.room || G.room.state !== 'active', use(p, o) { rescue(p, o); } },
  airdrop: { solid: 1, r: 24, h: 46, lab: '空投補給', verb: '打開', use(p, o) { openAirdrop(p, o); } }, portal: { r: 40, h: 110, lab: '傳送門', verb: '離開關卡', use(p, o) { endRun(true); } },
  spikes: { r: 30, flat: 1, h: 30, lab: '尖刺陷阱' }, vent: { r: 28, flat: 1, h: 30, lab: '噴火口' }, zapfl: { r: 28, flat: 1, h: 30, lab: '電擊地板' },
  coral: { solid: 1, r: 23, h: 70, obs: 1 }, anchor: { solid: 1, r: 22, h: 70, obs: 1 }, lollip: { solid: 1, r: 18, h: 92, obs: 1 }, cupc: { solid: 1, r: 25, h: 60, obs: 1 }, machine: { solid: 1, r: 28, h: 66, obs: 1 }, pipes: { solid: 1, r: 26, h: 56, obs: 1 },
  tree: { solid: 1, r: 20, h: 100, obs: 1 }, rock: { solid: 1, r: 27, h: 36, obs: 1 }, grave: { solid: 1, r: 22, h: 44, obs: 1 }, pumpkin: { solid: 1, r: 23, h: 40, obs: 1 }, web: { solid: 1, r: 18, h: 54, obs: 1 }, icerock: { solid: 1, r: 25, h: 56, obs: 1 }, lavarock: { solid: 1, r: 27, h: 42, obs: 1 },
  sign: { solid: 1, r: 16, h: 48, lab: '告示牌', verb: '閱讀', use(p, o) { openUI('help'); } }, hoop: { solid: 1, r: 12, h: 122, lab: '投籃機', verb: '投籃', use(p, o) { shootHoop(p, o); } }, dummy: { solid: 1, r: 18, h: 74, lab: '練習假人(可以打)' },
};
function kickBarrel(p, o) { const a = p.aimT ? angTo(p, p.aimT) : p.face > 0 ? 0 : Math.PI; G.solids = G.solids.filter(s => s !== o); o.solid = 0; o.vx = Math.cos(a) * 560; o.vy = Math.sin(a) * 560; o.fuse = 0.75; o.by = p; o.use = null; sfx('bounce'); }
function explode(x, y, r, d, p, o = {}) { // 對敵人(和太近的玩家)造成爆炸傷害
  boomFx(x, y, r); eachNear(x, y, r, e => { hitEnemy(e, d, p, { a: Math.atan2(e.y - y, e.x - x), kb: o.kb || 260, el: o.el, np: 1 }); });
  hitProps(x, y, r, p); if (o.hurt) for (const q of G.players) if (Math.hypot(q.x - x, q.y - y) < r * 0.8) hurt(q, o.hurt, '爆炸');
}
function breakProp(o, p) {
  if (o.gone) return; rmProp(o); const S = SV.stat;
  if (o.k === 'barrel') { S.barrels++; const lv = G.run ? G.run.lv : 1; explode(o.x, o.y - 14, 150, 90 * enemyHpMul(lv), p || G.players[0], { kb: 420, el: 'fire', hurt: 12 * enemyDmgMul(lv) }); zone({ x: o.x, y: o.y, r: 60, T: 2.5, k: 'fire', d: 10 * enemyHpMul(lv), p: p || G.players[0] }); return; }
  S.crates++; sfx('crate'); burst(o.x, o.y - 18, 12, ['#c08a50', '#8a5a2c', '#dba86c'], 260, 8, 0.5, 0, 300);
  const lk = 1 + (p ? p.s.luck : 0) / 150, r = Math.random() / lk;
  if (r < 0.03) dropItem(o.x, o.y); else if (r < 0.14) drop('heal', o.x, o.y); else if (r < 0.18) drop(pick(PKS), o.x, o.y); else if (r < 0.24) drop('stone', o.x, o.y); else for (let i = 0; i < 3; i++) drop('coin', o.x, o.y);
}
function hitProps(x, y, r, p) { for (const o of G.props) if (o.brk && !o.gone && Math.hypot(o.x - x, o.y - 18 - y) < r + o.r) breakProp(o, p); else if (o.ball && Math.hypot(o.x - x, o.y - y) < r + o.r) { const a = Math.atan2(o.y - y, o.x - x); o.vx = Math.cos(a) * 600; o.vy = Math.sin(a) * 600; } else if (o.k === 'dummy' && Math.hypot(o.x - x, o.y - 30 - y) < r + o.r + 8 && !(o.hitT > 0)) { o.hitT = 0.12; if (p) { const c = chance(p.s.crit / 100); num(o.x, o.y - 80, fmt(p.s.atk * WPN[p.wid].d * (c ? 1 + p.s.critD / 100 : 1)), c ? '#ffd02e' : '#fff', c); sfx(c ? 'crit' : 'hit'); } } }
function openChest(p, o) {
  if (o.mimic) { rmProp(o); const e = spawnEnemy('mimic', o.x, o.y); e.st = 0.5; banner('是寶箱怪!', '打倒它會掉好東西', '#ff6472', 1.8); sfx('roar'); return; }
  o.open = 1; o.art = 'chestopen'; o.lab = ''; SV.stat.chests++; sfx('chest'); pfx('collect', o.x, o.y - 6); burst(o.x, o.y - 30, 18, ['#ffe14d', '#fff', '#ffb53d'], 320, 7, 0.8, 0, 260);
  for (let i = 0; i < 8; i++) drop('coin', o.x, o.y + 20); for (let i = 0; i < (o.n || 1); i++) dropItem(o.x + rand(-30, 30), o.y + 44, o.min || 0); if (chance(0.6)) drop('stone', o.x, o.y + 30); if (chance(0.35)) drop('heal', o.x, o.y + 30);
}
function rescue(p, o) {
  rmProp(o); SV.stat.rescue++; sfx('win'); burst(o.x, o.y - 30, 24, ['#ffe14d', '#5ee06a', '#fff'], 300, 7, 0.8); const h = o.hero; G.allies.push({ k: 'comp', h, x: o.x, y: o.y, p, cd: 0, walk: 0, face: 1, wid: ownId(h), mul: 0.45 }); toast('救出' + HEROES[h].n + '!會跟著你一起打到過關', '#6fe87a', 4);
}
function openAirdrop(p, o) { rmProp(o); sfx('chest'); burst(o.x, o.y - 20, 20, ['#ffd02e', '#5e8a4a', '#fff'], 300, 7, 0.7); drop(pick(['gun', 'inv', 'bomb', 'freeze', 'zapall', 'fast', 'shld']), o.x - 34, o.y); drop('heal', o.x + 34, o.y); if (chance(0.4)) dropItem(o.x, o.y + 40); else drop('stone', o.x, o.y + 36); }
function useSlots(p, o) {
  if (SV.coins < 40) { sfx('no'); toast('金幣不夠(需要 40)', '#ff6472'); return; } SV.coins -= 40; o.spin = 1; sfx('coin');
  o.done = () => { const r = Math.random() - p.s.luck / 1200; if (r < 0.04) { dropItem(o.x, o.y + 60, 3); banner('大獎!', '掉出高級裝備', '#ffe14d', 1.6); sfx('legend'); } else if (r < 0.16) { dropItem(o.x, o.y + 60, 1); sfx('item'); toast('中獎:一件裝備!', '#6fe87a'); } else if (r < 0.36) { for (let i = 0; i < 14; i++) drop('coin', o.x, o.y + 50); toast('中獎:好多金幣!', '#ffe14d'); } else if (r < 0.5) { drop('heal', o.x, o.y + 50); toast('中獎:補血雞腿', '#6fe87a'); } else if (r < 0.62) { drop('stone', o.x, o.y + 50); toast('中獎:強化石', '#9ab0ff'); } else { sfx('no'); toast('沒中,再試一次?', '#d5dae3'); } };
}
function fireCannon(p, o) { o.cd = 4; o.lab = '大砲(裝填中)'; const t = nearestEnemy(o.x, o.y, 900) || { x: o.x + 400, y: o.y }; lob(o.x + 20, o.y - 40, t.x, t.y, 0.55, 'cball', () => explode(t.x, t.y, 135, p.s.atk * 7, p, { kb: 420 })); boomFx(o.x + 30, o.y - 34, 30); }
function shootHoop(p, o) { const ok = chance(0.6); lob(p.x, p.y - 40, o.x + (ok ? 0 : rand(-40, 40)), o.y - 76, 0.7, 'basketball', () => { if (ok) { sfx('item'); num(o.x, o.y - 130, '進球!', '#ffe14d', 1); burst(o.x, o.y - 70, 18, ['#ffe14d', '#ff8a2a', '#fff'], 240, 7, 0.7, 2, 200); } else { sfx('bounce'); num(o.x, o.y - 130, '差一點!', '#d5dae3', 0); } }, 130, 0.7); }
function updateProps(dt) {
  for (const o of G.props) {
    if (o.gone) continue; o.t += dt;
    if (o.hitT > 0) o.hitT -= dt; if (o.sq > 0) o.sq -= dt; if (o.cd > 0 && (o.cd -= dt) <= 0) o.lab = '大砲';
    if (o.spin > 0) { o.spin -= dt; if (o.spin <= 0) o.done(); }
    if (o.fuse != null) { o.fuse -= dt; o.x += o.vx * dt; o.y += o.vy * dt; part(o.x, o.y - 40, rand(-30, 30), -60, 0.3, 6, '#ffb53d'); let h = o.fuse <= 0 || solidPx(o.x, o.y); eachNear(o.x, o.y - 14, 12, () => h = true); if (h) { breakProp(o, o.by); } continue; }
    if (o.ball) { const v = Math.hypot(o.vx || 0, o.vy || 0); if (v > 5) { const ox = o.x, oy = o.y; if (solidPx(o.x + o.vx * dt, o.y)) o.vx *= -0.8; if (solidPx(o.x, o.y + o.vy * dt)) o.vy *= -0.8; o.x += o.vx * dt; o.y += o.vy * dt; if (solidPx(o.x, o.y)) { o.x = ox; o.y = oy; } o.rot = (o.rot || 0) + v * dt * 0.03; o.vx *= 1 - 0.9 * dt; o.vy *= 1 - 0.9 * dt; if (v > 180) eachNear(o.x, o.y - 10, 14, e => { if ((e.ballT || 0) < G.t) { e.ballT = G.t + 0.4; hitEnemy(e, (o.by || G.players[0]).s.atk * 2.2, o.by || G.players[0], { a: Math.atan2(o.vy, o.vx), kb: 380, np: 1 }); } }); } for (const p of G.players) if (!p.down && Math.hypot(p.x - o.x, p.y - o.y) < 32) { const a = Math.atan2(o.y - p.y, o.x - p.x), s = p.dashT > 0 ? 900 : 560; o.vx = Math.cos(a) * s; o.vy = Math.sin(a) * s; o.by = p; sfx('bounce'); } }
    if (o.touch) for (const p of G.players) if (!p.down && Math.hypot(p.x - o.x, p.y - o.y) < o.r + 6) o.touch(p, o);
    if (o.k in TRAPS) { const c = o.t % 3.2, up = c > 2.1; if (up && !o.up) { o.up = 1; o.hitS = new Set(); } if (!up) o.up = 0; if (up) { const D = 13 * enemyDmgMul(G.run ? G.run.lv : 1); for (const p of G.players) if (!o.hitS.has(p) && Math.hypot(p.x - o.x, p.y - o.y + 14) < 32) { o.hitS.add(p); hurt(p, D, PROPS[o.k].lab); } if (G.en.length) eachNear(o.x, o.y - 20, 26, e => { if (!o.hitS.has(e) && !e.fly) { o.hitS.add(e); hitEnemy(e, 26 * enemyHpMul(G.run.lv), G.players[0], { np: 1, el: o.k === 'vent' ? 'fire' : o.k === 'zapfl' ? 'thunder' : '' }); } }); if (o.k === 'vent' && chance(0.6)) part(o.x + rand(-12, 12), o.y - 20, rand(-20, 20), -rand(150, 280), 0.4, 10, pick(['#ff7a1a', '#ffe14d', '#ff4a2a'])); } }
    if (o.k === 'fountain' && !o.used && chance(0.1)) part(o.x + rand(-20, 20), o.y - 60, rand(-30, 30), -60, 0.6, 4, '#d0f2ff', 0, 300);
  }
  if (G.props.some(o => o.gone)) G.props = G.props.filter(o => !o.gone);
}
// 房間內容
function fillRoom(r, th, idx) {
  const at = (k, x, y, o) => addProp(k, x, y, o);
  if (r.type === 'start') { at('sign', r.cx - 130, r.cy - 90); at('crate', r.x + 80, r.y + 90); at('crate', r.x + 130, r.y + 90); at('crate', r.x + 80, r.y + 140); return; }
  if (r.type === 'shop') { at('stall', r.cx, r.cy - 40, { goods: null }); at('crate', r.x + 80, r.y + 90); at('crate', r.x + r.pw - 80, r.y + 90); return; }
  if (r.type === 'treasure') { at('chest', r.cx, r.cy - 40, { n: 2, min: 1 }); at('chest', r.cx - 150, r.cy + 60, { mimic: chance(0.55) }); at('chest', r.cx + 150, r.cy + 60, { mimic: chance(0.3) }); return; }
  if (r.type === 'altar') { at('altar', r.cx, r.cy - 30); return; }
  if (r.type === 'fun') { at('slots', r.cx - 160, r.cy - 60); at('fountain', r.cx + 140, r.cy - 40); at('soccer', r.cx, r.cy + 110); return; }
  const doorClear = q => Math.abs(q.y - r.cy) > 150 && Math.abs(q.x - r.cx) > 150, spot = m => { let q; for (let i = 0; i < 30; i++) { q = freeSpot(r, m || 110); if (doorClear(q)) return q; } return q; };
  const n = r.type === 'boss' ? 2 : r.type === 'arena' ? 14 : randi(5, 8); for (let i = 0; i < n; i++) { const q = spot(); at(pick(th.obs), q.x, q.y); }
  const c = r.type === 'boss' ? 3 : r.type === 'arena' ? 14 : randi(4, 7); for (let i = 0; i < c; i++) { const q = spot(70); at('crate', q.x, q.y); }
  const b = r.type === 'boss' ? 2 : r.type === 'arena' ? 6 : randi(2, 4); for (let i = 0; i < b; i++) { const q = spot(); at('barrel', q.x, q.y); }
  if (r.type !== 'boss') for (let i = 0, t = r.type === 'arena' ? 3 : randi(0, 3); i < t; i++) { const q = spot(); at(th.trap, q.x, q.y + 14); }
  if (r.type === 'boss' || chance(0.4)) { const q = spot(); at('cannon', q.x, q.y); } if (chance(0.45)) { const q = spot(); at('spring', q.x, q.y); } if (chance(0.3)) { const q = spot(); at('soccer', q.x, q.y); }
}
