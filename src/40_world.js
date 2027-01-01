// ---------- 遊戲狀態 ----------
const TILE = 64;
const G = {
  scene: 'title', ui: null, arg: null, t: 0, hit: 0, players: [], allies: [], en: [], shots: [], es: [], lobs: [], zones: [], tele: [], parts: [], fx: [], nums: [], picks: [], props: [], spawns: [],
  map: null, room: null, run: null, boss: null, cam: { x: 0, y: 0, z: 1, sh: 0 }, toasts: [], banner: null, solids: [],
};
const inUI = () => !!G.ui;

// ---------- 特效等級 ----------
const FXL = [{ parts: 90, nums: 10, glow: 0, res: 0.7, cap: 60, n: '低' }, { parts: 260, nums: 14, glow: 1, res: 0.9, cap: 85, n: '中' }, { parts: 650, nums: 18, glow: 1, res: 1, cap: 110, n: '高' }];
let Q = FXL[2], autoL = 2, autoRes = 1, perfN = 0, perfS = 0, goodT = 0, lastDrop = 0, fpsShow = 60;
let smL = 1; const lock30 = () => OPT.sm; // 順暢:每秒固定 30 張,特效最多到「中」,還是太慢就降到「低」
function applyFx() { if (OPT.sm) { Q = FXL[smL]; setRes(Q.res); } else if (OPT.fx === 'auto') { Q = FXL[autoL]; setRes(autoRes); } else { Q = FXL[+OPT.fx]; setRes(Q.res); } }
const keepAuto = () => { OPT.al = autoL; OPT.ar = autoRes; saveOpt(); }; // 記住這台電腦適合的畫質,下次一開場就順
function perfTick(raw) { // raw:兩幀間隔(秒)。太慢就先降特效,再降解析度
  if (raw > 0.5) { perfN = perfS = 0; return; }
  perfN++; perfS += raw; if (perfS < 1.2) return;
  const avg = perfS / perfN; fpsShow = 1 / avg; perfN = perfS = 0;
  if (OPT.sm) { if (avg > 1 / 26 && smL && !inUI()) { smL = 0; applyFx(); } return; }
  if (OPT.fx !== 'auto' || inUI()) return;
  if (avg > 1 / 45) { goodT = 0; lastDrop = G.t0; if (autoL > 1) autoL--; else if (autoRes > 0.8 && PNL.length > 1) autoRes = 0.7; else if (autoL > 0) autoL--; else return; applyFx(); keepAuto(); }
  else if (avg < 1 / 56) { goodT += 1.2; if (goodT > 12 && G.t0 - lastDrop > 40) { goodT = 0; if (autoL < 1) autoL++; else if (autoRes < 1) autoRes = 1; else if (autoL < 2) autoL++; else return; applyFx(); keepAuto(); } }
}

// ---------- 粒子與特效 ----------
const dotS = c => spr('dot' + c, 20, 20, g => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); });
// k:0 圓點 1 發光 2 方塊紙花
let T60 = 1, t6a = 0, D60 = 1, d6a = 0, dGt = 0; // T60、D60:螢幕一秒超過 60 格時,多出來的那幾格不冒粒子;暫停時畫面照畫,也不冒
const c60 = p => T60 && Math.random() < p;
function part(x, y, vx, vy, life, size, c, k = 0, gr = 0) { if (WM && !D60) return; if (G.parts.length >= (PAS ? Q.parts * 0.3 : Q.parts)) return; if (k === 1 && !Q.glow) k = 0, size *= 0.4; G.parts.push({ x, y, vx, vy, t: life, T: life, s: size, c, k, g: gr, r: rand(0, TAU) }); }
function burst(x, y, n, c, sp = 200, size = 5, life = 0.4, k = 0, gr = 0) { if (Q === FXL[0]) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = rand(0, TAU), v = rand(0.3, 1) * sp; part(x, y, Math.cos(a) * v, Math.sin(a) * v, rand(0.5, 1) * life, rand(0.6, 1.2) * size, Array.isArray(c) ? pick(c) : c, k, gr); } }
// 特效最多 90 個。滿了的時候照重要程度讓位:自己的普攻和大招(2)> 技能(1)> 光圈、火花、連環小爆炸(0),先擠掉最不重要、最快要消失的
const FXMAX = 90, FXLOW = { ring: 1, spike: 1, hitx: 1, dust: 1, tailx: 1, crown: 1 }; let OWNA = 0; // OWNA:正在算玩家自己的普攻
let PAS = 0; // PAS:打中、打倒之後自己跳出來的東西(被動的小爆炸、火花、光圈)
const ownF = fn => OWNA || PAS ? (a => () => { const o = OWNA, q = PAS; [OWNA, PAS] = a; try { return fn(); } finally { OWNA = o; PAS = q; } })([OWNA, PAS]) : fn, cxF = fn => !NET ? fn : NSIM ? (c => () => { netCx(c); return fn(); })(NET.c) : () => vfx(fn); // 晚一點才發生的,也記得是普攻還是被動
const PCAP = { ring: 4, spike: 4, hitx: 10, boom: 7, shok: 3, boltp: 5, dust: 2, x: 7 }, PMERGE = { ring: 1, spike: 1, boom: 1, shok: 1 };
function pasOk(o) { // 被動的特效:每一種有數量上限,同一塊地方剛炸過就合成一個
  const kd = f => f.k === 'boomx' || f.k === 'pfx' && /^boom/.test(f.key) ? 'boom' : PCAP[f.k] ? f.k : 'x', K = kd(o), m = PMERGE[K], cap = PCAP[K] * (Q === FXL[0] ? 0.6 : 1); let n = 0; o.pk = K;
  for (const f of G.fx) if (f.pk === K) { n++; if (n >= cap || m && f.T - f.t < 0.2 && Math.hypot(f.x - o.x, f.y - o.y) < 74) return false; } return true;
}
function fxAdd(o) {
  if (PAS && !pasOk(o)) return; const F = G.fx, top = OWNA || UC; o.pr = FXLOW[o.k] ? top ? 1 : 0 : top ? 2 : PAS || o.key === 'boomS' ? 0 : 1; if (OWNA && !FXLOW[o.k]) o.ow = 1; // ow:自己的普攻,畫在別的火花上面
  if (F.length >= FXMAX) { let b = -1, v = o.pr; for (let i = 0; i < F.length; i++) { const f = F[i], w = f.pr + Math.min(0.99, f.t / f.T); if (f.pr < o.pr && w < v) { v = w; b = i; } } if (b < 0) return; F.splice(b, 1); }
  o.t = o.T = o.T || 0.2; F.push(o);
}
const ringFx = (x, y, r, c, T = 0.35, w = 8) => fxAdd({ k: 'ring', x, y, r, c, T, w });
const shake = v => { if ((NET ? NET.lo : OPT).shake) G.cam.sh = Math.min(18, Math.max(G.cam.sh, v)); };
const NUMX = [0, 26, -26, 13, -13, 39, -39], NUMY = [0, -7, -7, -19, -19, -14, -14]; // 同一個地方連續跳數字:往兩旁和上面錯開,不會疊成一團
const WORDN = /[^\d.+\-萬億]/, numHW = (s, big) => s.length * (big ? 12.5 : 9), numHH = (w, big) => w ? big ? 13 : 9 : big ? 19 : 12;
function numUp(L, x, y, s, big, w) { // 字比數字寬,往旁邊錯開還是會疊到:把同一個地方先出現的字往上推
  let v = y, g = numHH(w, big); const h = numHW(s, big), A = L.slice(-14).filter(o => Math.abs(o.x - x) < h + numHW(o.s, o.big)).sort((a, b) => b.y - a.y); for (const o of A) { if (!w && !o.w) continue; const k = numHH(o.w, o.big); if (o.y > v - g - k && o.y < v + g + k) { v = o.y = v - g - k; g = k; w = 1; } }
}
function num(x, y, s, c, big) { const L = G.nums; if (L.length >= Q.nums) L.splice(Math.max(0, L.findIndex(n => n.v)), 1); let n = 0; for (let i = L.length - 1, e = Math.max(0, i - 14); i >= e; i--) { const o = L[i]; if (o.t > 0.38 && !o.w && Math.abs(o.ox - x) < 30 && Math.abs(o.oy - y) < 24) { n = o.n + 1; break; } } s = String(s); const w = WORDN.test(s) ? 1 : 0; if (w) n = 0; const i = n % 7, X1 = x + NUMX[i] + rand(-3, 3), Y1 = y + NUMY[i]; numUp(L, X1, Y1, s, big, w); L.push({ x: X1, y: Y1, ox: x, oy: y, n, s, c, t: 0.7, big: big || 0, w }); }
const tagN = (x, y, s, c) => { let k = 0; for (const n of G.nums) if (n.s === s) k++; if (k < 2) num(x, y, s, c, 0); }; // 「斬殺」「暈!」這種字同時最多兩個
function dnum(e, d, c, cr) { // 傷害數字:同一隻怪短時間內連續被打,加在同一個數字上
  const n = e.nm; if (n && n.t > 0.42 && G.t - n.t0 < 0.9 && G.nums.includes(n)) { n.v += d; n.s = fmt(n.v); n.t = Math.max(n.t, 0.62); if (cr) n.c = c; return; }
  if (cr) { let k = 0; for (const q of G.nums) if (q.big && q.v) k++; if (k >= 3) cr = 0; }
  num(e.x, e.y - e.h, fmt(d), c, cr); const q = G.nums[G.nums.length - 1]; q.v = d; q.t0 = G.t; e.nm = q;
}
function boomFx(x, y, r, c) { if (c && c[0] === '#c8b090') slamFx(x, y, r); else boomX(x, y, r, c); }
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
const RSIZE = { start: [13, 10], fight: [22, 16], elite: [22, 16], boss: [26, 18], shop: [13, 10], treasure: [13, 10], altar: [17, 13], fun: [15, 11], arena: [32, 24], base: [46, 21], play: [22, 13], race: [94, 13] };
const ROOMN = { start: '起點', fight: '戰鬥房', elite: '菁英房', boss: '頭目房', shop: '商人', treasure: '寶箱房', altar: '神祕房', fun: '遊樂場' };
function addRoom(m, type, cx, cy) { const [w, h] = RSIZE[type], x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), r = { type, tx: x, ty: y, w, h, x: x * TILE, y: y * TILE, pw: w * TILE, ph: h * TILE, cx: (x + w / 2) * TILE, cy: (y + h / 2) * TILE, state: 'new', seen: false, doors: [], links: [], id: m.rooms.length }; carve(m, x, y, w, h, 1); m.rooms.push(r); return r; }
const PITX = 30, PITY = 22; // 房間和房間的距離(格):走道短一點,不用一直走路
function genStage(th, si = 0) {
  const plan = buildPlan(th, si), kind = FLOWS[si][0], turn = DIRS[kind] || ((x, y) => [x, y]); if (plan) { const L = plan.list, m = layRooms(L, th, turn); L.forEach((n, i) => { for (const j of n.f) linkRooms(m, L[j].r, n.r); if (n.seal) n.r.seal = 1; }); finishPlan(m, si); return m; }
  const main = ['start', 'fight', 'fight', 'fight', 'elite', 'fight', 'boss'], side = shuffle(['treasure', 'altar', chance(0.55) ? 'altar' : 'fun']), D = [[1, 0], [0, -1], [0, 1]];
  for (let tries = 0; ; tries++) {
    const occ = new Map(), k = (x, y) => x + ',' + y, list = []; let x = 0, y = 0, last = -1, ok = true;
    main.forEach((type, i) => { if (!ok) return; if (i) { const o = D.map((d, j) => j).filter(j => !(last > 0 && j > 0 && j !== last) && Math.abs(y + D[j][1]) <= 1 && !occ.has(k(x + D[j][0], y + D[j][1]))); if (!o.length) { ok = false; return; } last = weighted(o, j => j ? 1 : 1.3); x += D[last][0]; y += D[last][1]; } const n = { type, x, y, from: i - 1 }; occ.set(k(x, y), n); list.push(n); });
    if (!ok) continue;
    const put = (type, cand) => { for (const i of shuffle(cand)) for (const d of shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]])) { const nx = list[i].x + d[0], ny = list[i].y + d[1]; if (Math.abs(ny) > 2 || occ.has(k(nx, ny))) continue; const n = { type, x: nx, y: ny, from: i }; occ.set(k(nx, ny), n); list.push(n); return true; } return false; };
    if (!put('shop', [2, 3, 4]) || !side.every((s, i) => put(s, i ? [3, 4, 5] : [1, 2, 3])) && tries < 60) continue;
    const m = layRooms(list, th, turn); for (const n of list) if (n.from >= 0) linkRooms(m, list[n.from].r, n.r); finishPlan(m, si); return m;
  }
}
function layRooms(list, th, turn) { // 照格子把房間蓋出來
  for (const n of list) [n.x, n.y] = turn(n.x, n.y); const mx = Math.min(...list.map(n => n.x)), my = Math.min(...list.map(n => n.y)), Mx = Math.max(...list.map(n => n.x)), My = Math.max(...list.map(n => n.y)), m = newMap((Mx - mx + 1) * PITX, (My - my + 1) * PITY, th);
  for (const n of list) { n.gx = n.x - mx; n.gy = n.y - my; n.r = addRoom(m, n.type, n.gx * PITX + PITX / 2, n.gy * PITY + PITY / 2); n.r.gx = n.gx; n.r.gy = n.gy; } m.gw = Mx - mx + 1; m.gh = My - my + 1; return m;
}
function linkRooms(m, a, b) {
  a.links.push(b.id); b.links.push(a.id);
  if (a.gy === b.gy) { const [l, r] = a.gx < b.gx ? [a, b] : [b, a], y = Math.round(l.cy / TILE) - 2, x0 = l.tx + l.w; carve(m, x0, y, r.tx - x0, 4, 3); l.doors.push([x0, y, 1, 4]); r.doors.push([r.tx - 1, y, 1, 4]); }
  else { const [u, d] = a.gy < b.gy ? [a, b] : [b, a], x = Math.round(u.cx / TILE) - 2, y0 = u.ty + u.h; carve(m, x, y0, 4, d.ty - y0, 3); u.doors.push([x, y0, 4, 1]); d.doors.push([x, d.ty - 1, 4, 1]); }
}
function setDoors(r, closed) { for (const [x, y, w, h] of r.doors) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) G.map.t[j * G.map.w + i] = closed ? 2 : 3; if (r.doors.length) sfx('door'); }
const inRoom = (r, o, m = 0) => o.x > r.x + m && o.x < r.x + r.pw - m && o.y > r.y + m && o.y < r.y + r.ph - m;

function line(g, a, b, c, d, w) { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }

// ---------- 移動與碰撞 ----------
const roomFor = (x, y) => !solidPx(x - 14, y - 10) && !solidPx(x + 14, y - 10) && !solidPx(x - 14, y + 10) && !solidPx(x + 14, y + 10);
function openAt(x, y, ok = roomFor) { // 這個位置在牆裡的話,傳回最近的空位(門關著的時候一定在房間裡面)
  if (ok(x, y)) return null; const R = G.room, lock = R && R.state === 'active' && G.scene === 'run';
  for (let d = 1; d < 340; d += d < 30 ? 2 : 10) for (let i = 0; i < 16; i++) { const a = i * TAU / 16, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (ok(u, v) && (!lock || inRoom(R, { x: u, y: v }))) return [u, v]; }
  return null;
}
function moveEnt(e, dx, dy, r, noSolid) {
  const b = r * 0.8, ok = (x, y) => !(solidPx(x - b, y - b * 0.6) || solidPx(x + b, y - b * 0.6) || solidPx(x - b, y + b * 0.5) || solidPx(x + b, y + b * 0.5));
  if (!ok(e.x, e.y)) { const q = openAt(e.x, e.y, ok); if (q) { e.x = q[0]; e.y = q[1]; } } // 身體被擠進牆裡的話先移出來,不然會永遠卡住
  let hitWall = false; const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 24)); dx /= n; dy /= n;
  for (let i = 0; i < n; i++) { if (ok(e.x + dx, e.y)) e.x += dx; else hitWall = true; if (ok(e.x, e.y + dy)) e.y += dy; else hitWall = true; }
  if (!noSolid) for (const s of G.solids) { if (s.bld6 && (e.s || e.k)) continue; /* 守城:自己人走得過自己蓋的東西 */ const rx = e.x - s.x, ry = e.y - s.y, R = r + s.r, q = rx * rx + ry * ry; if (q < R * R && q > 0.01) { const d = Math.sqrt(q), nx = s.x + rx / d * R, ny = s.y + ry / d * R; if (ok(nx, e.y)) e.x = nx; if (ok(e.x, ny)) e.y = ny; hitWall = hitWall || s; } }
  return hitWall;
}
// 房間裡有牆的時候,怪物會繞過去:從目標那一格往外數步數,每隻往步數比較少的格子走。目標換格子才重算
let navOn = false, navR = null, navG = -1, navS = 0; const NV = { x: 0, y: 0, d: 0 }, NAVF = new Map();
const sight = (x, y, x1, y1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x), Math.abs(y1 - y)) / 30), a = (x1 - x) / n, b = (y1 - y) / n; for (let i = 1; i < n; i++) if (solidPx(x + a * i, y + b * i)) return false; return true; };
const wallL = (x, y, c, s, L) => { for (let u = 40; u < L; u += 20) if (solidPx(x + c * u, y + s * u)) return u; return L; }; // 往一個方向走多遠會碰到牆
function navField(r, x, y) {
  if (navG !== G.t) { navG = G.t; let s = 0; for (const o of G.solids) s += o.x * 3 + o.y; if (s !== navS) { navS = s; NAVF.clear(); } } if (navR !== r) { navR = r; NAVF.clear(); } const tx = clamp(Math.floor(x / TILE) - r.tx, 0, r.w - 1), ty = clamp(Math.floor(y / TILE) - r.ty, 0, r.h - 1), k = ty * r.w + tx; let F = NAVF.get(k); if (F) return F; if (NAVF.size > 8) NAVF.delete(NAVF.keys().next().value);
  // 樹和箱子擋住的格子(B)最後才走:有別的路就繞開,不會夾在牆和樹中間來回打轉
  const B = new Uint8Array(r.w * r.h), late = []; for (const o of G.solids) { const X = o.x - r.x, Y = o.y - r.y, R = o.r + 20, j1 = Math.min(r.h - 1, Math.floor((Y + R) / TILE)), i1 = Math.min(r.w - 1, Math.floor((X + R) / TILE)); for (let j = Math.max(0, Math.floor((Y - R) / TILE)); j <= j1; j++) for (let i = Math.max(0, Math.floor((X - R) / TILE)); i <= i1; i++) { const a = (i + 0.5) * TILE - X, b = (j + 0.5) * TILE - Y; if (a * a + b * b < R * R) B[j * r.w + i] = 1; } }
  F = new Int16Array(r.w * r.h).fill(999); const q = [k]; F[k] = 0; for (let i = 0; i < q.length || late.length; i++) { if (i >= q.length) { const n = late.shift(); if (F[n] < 999) { i--; continue; } let v = 999; for (const o of [n - 1, n + 1, n - r.w, n + r.w]) if (o >= 0 && o < F.length && !(Math.abs(o % r.w - n % r.w) > 1)) v = Math.min(v, F[o]); F[n] = v + 3; q.push(n); } const c = q[i], cx = c % r.w, cy = c / r.w | 0; for (let j = 0; j < 4; j++) { const nx = cx + (j === 0) - (j === 1), ny = cy + (j === 2) - (j === 3), n = ny * r.w + nx; if (nx < 0 || ny < 0 || nx >= r.w || ny >= r.h || F[n] < 999 || !G.map.t[(r.ty + ny) * G.map.w + r.tx + nx]) continue; if (B[n]) { late.push(n); continue; } F[n] = F[c] + 1; q.push(n); } } NAVF.set(k, F); return F;
}
function navDir(e, p) { // 直直走會撞牆才傳回 true,方向放在 NV
  if (!((e.nvT || 0) > G.t)) { e.nvT = G.t + rand(0.12, 0.2); const dx = p.x - e.x, dy = p.y - e.y, l = Math.hypot(dx, dy) || 1, a = -dy / l * 19, b = dx / l * 15; e.nvB = !(sight(e.x + a, e.y + b, p.x + a, p.y + b) && sight(e.x - a, e.y - b, p.x - a, p.y - b)); } if (!e.nvB && !(e.nvF > G.t)) return false;
  const r = G.room, F = navField(r, p.x, p.y), cx = Math.floor(e.x / TILE) - r.tx, cy = Math.floor(e.y / TILE) - r.ty, f = (x, y) => x < 0 || y < 0 || x >= r.w || y >= r.h ? 999 : F[y * r.w + x]; let b = f(cx, cy), bx = 0, by = 0; if (b === 0) return false;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j) continue; let v = f(cx + i, cy + j); if (v === 999) continue; if (i && j) { if (f(cx + i, cy) === 999 || f(cx, cy + j) === 999) continue; v += 0.4; } if (v < b) { b = v; bx = i; by = j; } } if (!bx && !by) return false;
  const x = (r.tx + cx + bx + 0.5) * TILE - e.x, y = (r.ty + cy + by + 0.5) * TILE - e.y, l = Math.hypot(x, y) || 1; NV.x = x / l; NV.y = y / l; NV.d = b; return true;
}
function freeSpot(r, m = 90, away = 0) { // 房間裡的空位
  let q, b = null; for (let i = 0; i < 40; i++) { q = { x: rand(r.x + m, r.x + r.pw - m), y: rand(r.y + m, r.y + r.ph - m) }; if (!roomy(q.x, q.y, 40)) continue; b = q; if (G.props.every(p => Math.hypot(p.x - q.x, p.y - q.y) > (p.r || 20) + 44) && G.players.every(p => dist(p, q) > away) && Math.abs(q.x - r.cx) + Math.abs(q.y - r.cy) > 40) return q; } return b || q; // 找不到完全空的位置,就用一個不在牆裡的
}
// 敵人空間格,加速碰撞搜尋
const grid = new Map(), GC = 96; let gridM = 60; // gridM:最大隻的身體有多大,找的時候要多找這麼遠(頭目很大隻)
function buildGrid() { grid.clear(); gridM = 60; for (const e of G.en) { const m = e.r + e.h * 0.35; if (m > gridM) gridM = m; const k = Math.floor(e.x / GC) + Math.floor(e.y / GC) * 4096; const a = grid.get(k); if (a) a.push(e); else grid.set(k, [e]); } }
// 同一招連續碰到同一隻怪要隔一下才會再打到。每個玩家各算各的:兩個人學同一招,不會吃掉對方的傷害。回傳 1:還不能打
const HTK = {};
function hitGap(e, k, p, t) { const q = (HTK[k] || (HTK[k] = [k, k + 1, k + 2, k + 3]))[p.i || 0]; if (e[q] > G.t) return 1; e[q] = G.t + t; return 0; }
function eachNear(x, y, r, fn) { // fn 回傳 true 可中止
  const R = r + gridM, x0 = Math.floor((x - R) / GC), x1 = Math.floor((x + R) / GC), y0 = Math.floor((y - R) / GC), y1 = Math.floor((y + R) / GC);
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const a = grid.get(i + j * 4096); if (a) for (const e of a) if (!e.dead && !e.under && pw(e.x - x, 2) + pw(e.y - e.h * 0.35 - y, 2) < pw(r + e.r, 2) && fn(e)) return; }
}

// ---------- 場景物件 ----------
function addProp(k, x, y, o = {}) { const p = Object.assign({ k, x, y, r: 20, art: k, t: rand(0, 9), h: 40 }, PROPS[k] || {}, o); G.props.push(p); if (p.solid) G.solids.push(p); return p; }
function rmProp(p) { p.gone = true; G.solids = G.solids.filter(s => s !== p); }
const KEEPP = { cage: 1, airdrop: 1, chest: 1, relic: 1 };
function clearAt(r, bad, all) { // 空出目標或樓梯要用的地方(bad:哪裡不能有東西)。夥伴的籠子、空投、寶箱搬到旁邊,不能清掉
  for (const o of G.props) { if (o.goal || o.gone || !all && !o.solid || !bad(o)) continue; if (!KEEPP[o.k]) { rmProp(o); continue; } for (let i = 0; i < 40; i++) { const q = freeSpot(r, 110, 80); if (bad(q)) continue; o.x = q.x; o.y = q.y; pfx('poof', o.x, o.y - 14); break; } }
}
const PROPS = {
  crate: { solid: 1, r: 22, hp: 1, brk: 1, h: 44, lab: '木箱' }, barrel: { solid: 1, r: 19, hp: 1, brk: 1, h: 48, lab: '爆炸桶', verb: '踢出去', use(p, o) { kickBarrel(p, o); } },
  chest: { solid: 1, r: 25, h: 46, lab: '寶箱', verb: '打開', can: o => !o.open, use(p, o) { openChest(p, o); } },
  altar: { solid: 1, r: 32, h: 88, lab: '祭壇', verb: '許願', can: o => !o.used, use(p, o) { openUI('altar', { o, p }); } }, stall: { solid: 1, r: 46, h: 112, lab: '商人', verb: '買東西', use(p, o) { openUI('merchant', { o, p }); } },
  fountain: { solid: 1, r: 46, h: 86, lab: '治療噴泉', verb: '喝水', can: o => !o.used, use(p, o) { o.used = 1; o.lab = '噴泉(喝完了)'; for (const q of G.players) if (!q.down) heal(q, q.s.hp * 0.6); sfx('heal'); burst(o.x, o.y - 40, 26, ['#9ce8ff', '#5ee06a', '#fff'], 260, 7, 0.8); } },
  slots: { solid: 1, r: 30, h: 92, lab: '拉霸機', verb: '拉一次(40 金幣)', can: o => !(o.spin > 0), use(p, o) { useSlots(p, o); } }, cannon: { solid: 1, r: 26, h: 50, lab: '大砲', verb: '發射', can: o => !(o.cd > 0), use(p, o) { fireCannon(p, o); } },
  spring: { r: 24, h: 24, lab: '彈簧墊', flat: 1, touch(p, o) { if (p.air > 0 || p.rd) return; p.air = p.airT = 0.7; p.inv = Math.max(p.inv, 0.9); const l = Math.hypot(p.mx, p.my) || 1; p.avx = (p.mx / l || p.face) * 430; p.avy = p.my / l * 430; o.sq = 0.3; sfx('bounce'); } },
  soccer: { r: 15, h: 26, lab: '足球', ball: 1 }, cage: { solid: 1, r: 34, h: 78, lab: '被關住的夥伴', verb: '救出來', can: () => !G.room || G.room.state !== 'active', use(p, o) { rescue(p, o); } },
  airdrop: { solid: 1, r: 24, h: 46, lab: '空投補給', verb: '打開', use(p, o) { openAirdrop(p, o); } }, portal: { r: 40, h: 110, lab: '傳送門', verb: '離開關卡', use(p, o) { endRun(true); } },
  spikes: { r: 30, flat: 1, h: 30, lab: '尖刺陷阱' }, vent: { r: 28, flat: 1, h: 30, lab: '噴火口' }, zapfl: { r: 28, flat: 1, h: 30, lab: '電擊地板' },
  coral: { solid: 1, r: 23, h: 70, obs: 1 }, anchor: { solid: 1, r: 22, h: 70, obs: 1 }, lollip: { solid: 1, r: 18, h: 92, obs: 1 }, cupc: { solid: 1, r: 25, h: 60, obs: 1 }, machine: { solid: 1, r: 28, h: 66, obs: 1 }, pipes: { solid: 1, r: 26, h: 56, obs: 1 },
  tree: { solid: 1, r: 20, h: 100, obs: 1 }, rock: { solid: 1, r: 27, h: 36, obs: 1 }, grave: { solid: 1, r: 22, h: 44, obs: 1 }, pumpkin: { solid: 1, r: 23, h: 40, obs: 1 }, web: { solid: 1, r: 18, h: 54, obs: 1 }, icerock: { solid: 1, r: 25, h: 56, obs: 1 }, lavarock: { solid: 1, r: 27, h: 42, obs: 1 },
  sign: { solid: 1, r: 16, h: 48, lab: '告示牌', verb: '閱讀', use(p, o) { openUI('help'); } }, hoop: { solid: 1, r: 12, h: 122, lab: '投籃機', verb: '投籃', use(p, o) { shootHoop(p, o); } }, dummy: { solid: 1, r: 18, h: 74, lab: '練習假人(可以打)' },
};
function kickBarrel(p, o) { const a = p.aimT ? angTo(p, p.aimT) : p.face > 0 ? 0 : Math.PI; G.solids = G.solids.filter(s => s !== o); o.solid = 0; o.vx = Math.cos(a) * 560; o.vy = Math.sin(a) * 560; o.fuse = 0.75; o.by = p; o.use = null; sfx('bounce'); }
function explode(x, y, r, d, p, o = {}) { // 對敵人(和太近的玩家)造成爆炸傷害
  blast(o.fx, x, y, r); eachNear(x, y, r, e => { hitEnemy(e, d, p, { a: Math.atan2(e.y - y, e.x - x), kb: o.kb || 260, el: o.el, np: 1 }); });
  hitProps(x, y, r, p); if (o.hurt) for (const q of G.players) if (Math.hypot(q.x - x, q.y - y) < r * 0.8) hurt(q, o.hurt, '爆炸');
}
function breakProp(o, p) {
  if (o.gone) return; rmProp(o);
  if (o.k === 'barrel') { statUp('barrels'); const lv = G.run ? G.run.lv : 1; explode(o.x, o.y - 14, 150, 90 * enemyHpMul(lv), p || G.players[0], { kb: 420, el: 'fire', hurt: 12 * enemyDmgMul(lv) }); zone({ x: o.x, y: o.y, r: 60, T: 2.5, k: 'fire', d: 10 * enemyHpMul(lv), p: p || G.players[0] }); return; }
  statUp('crates'); sfx('crate'); burst(o.x, o.y - 18, 12, ['#c08a50', '#8a5a2c', '#dba86c'], 260, 8, 0.5, 0, 300);
  const lk = 1 + (p ? p.s.luck : 0) / 150, r = Math.random() / lk;
  if (r < 0.03) dropItem(o.x, o.y); else if (r < 0.14) drop('heal', o.x, o.y); else if (r < 0.18) drop(pick(PKS), o.x, o.y); else if (r < 0.24) drop('stone', o.x, o.y); else for (let i = 0; i < 3; i++) drop('coin', o.x, o.y);
}
const propHit = o => !o.gone && (o.brk || o.ball || o.k === 'dummy'); // 打得到的東西:木箱、爆炸桶、足球、假人
const propIn = (o, x, y, r) => Math.hypot(o.x - x, o.y - (o.ball ? 10 : o.k === 'dummy' ? 30 : 18) - y) < r + o.r + (o.k === 'dummy' ? 8 : 0); // 有沒有碰到(子彈和招式都用這一個)
function nearProp(x, y, r, a) { let b = null, bd = r * r; const m = manAtk(); for (const o of G.props) if (propHit(o) && (m || !o.ball && o.k !== 'barrel')) { const u = o.x - x, v = o.y - 18 - y, d = u * u + v * v; if (d < bd && (a === undefined || d < 2500 || Math.abs(angDiff(a, Math.atan2(v, u))) < 0.6)) { bd = d; b = o; } } return b; }
function hitProps(x, y, r, p) { for (const o of G.props) if (!propHit(o) || !propIn(o, x, y, r)) continue; else if (o.brk) breakProp(o, p); else if (o.ball) { const a = Math.atan2(o.y - y, o.x - x); o.vx = Math.cos(a) * 600; o.vy = Math.sin(a) * 600; } else if (!(o.hitT > 0)) { o.hitT = 0.12; if (p) { const c = chance(p.s.crit / 100); num(o.x, o.y - 80, fmt(p.s.atk * WPN[p.wid].d * (c ? 1 + p.s.critD / 100 : 1)), c ? '#ffd02e' : '#fff', c); sfx(c ? 'crit' : 'hit'); } } }
function openChest(p, o) {
  if (o.mimic) { rmProp(o); const e = spawnEnemy('mimic', o.x, o.y); e.st = 0.5; banner('是寶箱怪!', '打倒它會掉好東西', '#ff6472', 1.8); sfx('roar'); return; }
  treeChest(p); o.open = 1; o.art = 'chestopen'; o.lab = ''; statUp('chests'); sfx('chest'); pfx('collect', o.x, o.y - 6); burst(o.x, o.y - 30, 18, ['#ffe14d', '#fff', '#ffb53d'], 320, 7, 0.8, 0, 260);
  for (let i = 0; i < 8; i++) drop('coin', o.x, o.y + 20); for (let i = 0; i < (o.n || 1); i++) dropItem(o.x + rand(-30, 30), o.y + 44, o.min || 0); if (chance(0.6)) drop('stone', o.x, o.y + 30); if (chance(0.35)) drop('heal', o.x, o.y + 30);
}
function rescue(p, o) {
  rmProp(o); statUp('rescue'); sfx('win'); burst(o.x, o.y - 30, 24, ['#ffe14d', '#5ee06a', '#fff'], 300, 7, 0.8); const h = o.hero; G.allies.push({ k: 'comp', h, x: o.x, y: o.y, p, cd: 0, walk: 0, face: 1, wid: ownId(h), mul: 0.45 }); toast('救出' + HEROES[h].n + '!會跟著你一起打到過關', '#6fe87a', 4);
}
function openAirdrop(p, o) { treeChest(p); rmProp(o); sfx('chest'); burst(o.x, o.y - 20, 20, ['#ffd02e', '#5e8a4a', '#fff'], 300, 7, 0.7); drop(pick(['gun', 'inv', 'bomb', 'freeze', 'zapall', 'fast', 'shld']), o.x - 34, o.y); drop('heal', o.x + 34, o.y); if (chance(0.4)) dropItem(o.x, o.y + 40); else drop('stone', o.x, o.y + 36); }
function useSlots(p, o) {
  if (SV.coins < 40) { sfx('no'); toast('金幣不夠(需要 40)', '#ff6472'); return; } SV.coins -= 40; o.spin = 1; sfx('coin');
  o.done = () => { const r = Math.random() - p.s.luck / 1200; if (r < 0.04) { dropItem(o.x, o.y + 60, 3); banner('大獎!', '掉出高級裝備', '#ffe14d', 1.6); sfx('legend'); } else if (r < 0.16) { dropItem(o.x, o.y + 60, 1); sfx('item'); toast('中獎:一件裝備!', '#6fe87a'); } else if (r < 0.36) { for (let i = 0; i < 14; i++) drop('coin', o.x, o.y + 50); toast('中獎:好多金幣!', '#ffe14d'); } else if (r < 0.5) { drop('heal', o.x, o.y + 50); toast('中獎:補血雞腿', '#6fe87a'); } else if (r < 0.62) { drop('stone', o.x, o.y + 50); toast('中獎:強化石', '#9ab0ff'); } else { sfx('no'); toast('沒中,再試一次?', '#d5dae3'); } };
}
function fireCannon(p, o) { o.cd = 4; o.lab = '大砲(裝填中)'; const { x, y } = nearestEnemy(o.x, o.y, 900) || { x: o.x + 400, y: o.y }; lob(o.x + 20, o.y - 40, x, y, 0.55, 'cball', () => explode(x, y, 135, p.s.atk * 7, p, { kb: 420 })); boomFx(o.x + 30, o.y - 34, 30); }
function shootHoop(p, o) { const ok = chance(0.6); lob(p.x, p.y - 40, o.x + (ok ? 0 : rand(-40, 40)), o.y - 76, 0.7, 'basketball', () => { if (ok) { sfx('item'); num(o.x, o.y - 130, '進球!', '#ffe14d', 1); burst(o.x, o.y - 70, 18, ['#ffe14d', '#ff8a2a', '#fff'], 240, 7, 0.7, 2, 200); } else { sfx('bounce'); num(o.x, o.y - 130, '差一點!', '#d5dae3', 0); } }, 130, 0.7); }
function updateProps(dt) {
  for (const o of G.props) {
    if (o.gone) continue; o.t += dt;
    if (o.hitT > 0) o.hitT -= dt; if (o.sq > 0) o.sq -= dt; if (o.cd > 0 && (o.cd -= dt) <= 0) o.lab = '大砲';
    if (o.spin > 0) { o.spin -= dt; if (o.spin <= 0) o.done(); }
    if (o.fuse != null) { o.fuse -= dt; o.x += o.vx * dt; o.y += o.vy * dt; part(o.x, o.y - 40, rand(-30, 30), -60, 0.3, 6, '#ffb53d'); let h = o.fuse <= 0 || solidPx(o.x, o.y); eachNear(o.x, o.y - 14, 12, () => h = true); if (h) { breakProp(o, o.by); } continue; }
    if (o.ball) { const v = Math.hypot(o.vx || 0, o.vy || 0); if (v > 5) { const ox = o.x, oy = o.y; if (solidPx(o.x + o.vx * dt, o.y)) o.vx *= -0.8; if (solidPx(o.x, o.y + o.vy * dt)) o.vy *= -0.8; o.x += o.vx * dt; o.y += o.vy * dt; if (solidPx(o.x, o.y)) { o.x = ox; o.y = oy; } o.rot = (o.rot || 0) + v * dt * 0.03; o.vx *= 1 - 0.9 * dt; o.vy *= 1 - 0.9 * dt; if (v > 180) eachNear(o.x, o.y - 10, 14, e => { if ((e.ballT || 0) < G.t) { e.ballT = G.t + 0.4; hitEnemy(e, (o.by || G.players[0]).s.atk * 2.2, o.by || G.players[0], { a: Math.atan2(o.vy, o.vx), kb: 380, np: 1 }); } }); } for (const p of G.players) if (!p.down && Math.hypot(p.x - o.x, p.y - o.y) < 32) { const a = Math.atan2(o.y - p.y, o.x - p.x), s = p.dashT > 0 ? 900 : 560; o.vx = Math.cos(a) * s; o.vy = Math.sin(a) * s; o.by = p; sfx('bounce'); } }
    if (o.touch) for (const p of G.players) if (!p.down && !p.gi && !p.tf && Math.hypot(p.x - o.x, p.y - o.y) < o.r + 6) asP(p, () => o.touch(p, o));
    if (o.k in TRAPS) { const c = o.t % 3.2, up = c > 2.1; if (up && !o.up) { o.up = 1; o.hitS = new Set(); } if (!up) o.up = 0; if (up) { const D = 13 * enemyDmgMul(G.run ? G.run.lv : 1); for (const p of G.players) if (!o.hitS.has(p) && Math.hypot(p.x - o.x, p.y - o.y + 14) < 32) { o.hitS.add(p); hurt(p, D, PROPS[o.k].lab); } if (G.en.length) eachNear(o.x, o.y - 20, 26, e => { if (!o.hitS.has(e) && !e.fly) { o.hitS.add(e); hitEnemy(e, 26 * enemyHpMul(G.run.lv), G.players[0], { np: 1, el: o.k === 'vent' ? 'fire' : o.k === 'zapfl' ? 'thunder' : '' }); } }); if (o.k === 'vent' && c60(0.6)) part(o.x + rand(-12, 12), o.y - 20, rand(-20, 20), -rand(150, 280), 0.4, 10, pick(['#ff7a1a', '#ffe14d', '#ff4a2a'])); } }
    if (o.k === 'fountain' && !o.used && c60(0.1)) part(o.x + rand(-20, 20), o.y - 60, rand(-30, 30), -60, 0.6, 4, '#d0f2ff', 0, 300);
  }
  if (G.props.some(o => o.gone)) G.props = G.props.filter(o => !o.gone);
}
// 房間內容
function fillRoom(r, th, idx) {
  const at = (k, x, y, o) => addProp(k, x, y, o);
  if (r.type === 'start') { at('sign', r.cx - 130, r.cy - 90); at('crate', r.x + 80, r.y + 90); at('crate', r.x + 130, r.y + 90); at('crate', r.x + 80, r.y + 140); return; }
  if (r.type === 'shop') { at('stall', r.cx, r.cy - 40, { goods: null }); at('crate', r.x + 80, r.y + 90); at('crate', r.x + r.pw - 80, r.y + 90); return; }
  if (r.type === 'treasure') { at('chest', r.cx, r.cy - 40, { n: 2, min: 1 }); at('chest', r.cx - 150, r.cy + 60, { mimic: chance(0.55) }); at('chest', r.cx + 150, r.cy + 60, { mimic: chance(0.3) }); return; }
  if (r.type === 'altar') { evRoom(r); return; }
  if (r.type === 'fun') { at('slots', r.cx - 160, r.cy - 60); at('fountain', r.cx + 140, r.cy - 40); at('soccer', r.cx, r.cy + 110); return; }
  const doorClear = q => Math.abs(q.y - r.cy) > 150 && Math.abs(q.x - r.cx) > 150, spot = m => { let q; for (let i = 0; i < 30; i++) { q = freeSpot(r, m || 110); if (doorClear(q)) return q; } return q; };
  const n = r.type === 'boss' ? 2 : r.type === 'arena' ? 14 : randi(5, 8); for (let i = 0; i < n; i++) { const q = spot(); at(pick(th.obs), q.x, q.y); }
  const c = r.type === 'boss' ? 3 : r.type === 'arena' ? 14 : randi(4, 7); for (let i = 0; i < c; i++) { const q = spot(70); at('crate', q.x, q.y); }
  const b = r.type === 'boss' ? 2 : r.type === 'arena' ? 6 : randi(2, 4); for (let i = 0; i < b; i++) { const q = spot(); at('barrel', q.x, q.y); }
  if (r.type !== 'boss') for (let i = 0, t = r.type === 'arena' ? 3 : randi(0, 3); i < t; i++) { const q = spot(); at(th.trap, q.x, q.y + 14); }
  if (r.type === 'boss' || chance(0.4)) { const q = spot(); at('cannon', q.x, q.y); } if (chance(0.45)) { const q = spot(); at('spring', q.x, q.y); } if (chance(0.3)) { const q = spot(); at('soccer', q.x, q.y); }
}
