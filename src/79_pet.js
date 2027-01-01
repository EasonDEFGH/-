// ---------- 寵物:抓怪物、養大、進化、帶出門 ----------
const PETMAX = 30, PEVL = [0, 10, 22]; // 幾級可以進化
const PETS = { // 種類: [進化成哪個頭目('' = 自己變大隻), 專屬招式, 喜歡吃的]
  zombie: ['zking', 'scare', 't'], fat: ['zking', 'stomp', 't'], bat: ['', 'sound', 'f'], slime: ['', 'split', 'g'],
  skeleton: ['', 'volley', 'f'], ghost: ['', 'scare', 'c'], bomber: ['pking', 'boom', 't'], spider: ['squeen', 'root', 'f'], mummy: ['pharaoh', 'root', 'g'],
  yeti: ['frost', 'ice', 'f'], icezombie: ['frost', 'ice', 'c'], imp: ['dragon', 'fire', 't'], firebat: ['dragon', 'fire', 't'],
  crab: ['', 'dash', 'f'], jelly: ['kraken', 'zap', 'f'], puffer: ['', 'volley', 'g'], ginger: ['cake', 'heal', 'c'], donut: ['cake', 'dash', 't'], gummy: ['', 'split', 'c'],
  robot: ['mecha', 'zap', 'c'], fixer: ['', 'heal', 'g'], gear: ['', 'dash', 'c'], scarab: ['', 'dig', 'g'], cobra: ['', 'pois', 'f'], anubis: ['pharaoh', 'stomp', 'f'],
  flytrap: ['flora', 'root', 'f'], monkey: ['', 'dig', 'c'], frog: ['', 'pois', 'f'], cloudy: ['roc', 'zap', 'g'], harpy: ['roc', 'wind', 'f'], windy: ['', 'wind', 'g'],
  alien: ['overlord', 'volley', 't'], ufo: ['overlord', 'zap', 'c'], blinker: ['', 'scare', 'c'], kasa: ['', 'wind', 'g'], kappa: ['', 'heal', 'g'], kitsubi: ['kyubi', 'fire', 't'],
  raptor: ['trex', 'dash', 'f'], trice: ['', 'dash', 'g'], ptero: ['', 'wind', 'f'], mole: ['', 'dig', 'c'], cgolem: ['golem', 'stomp', 'c'], cart: ['', 'boom', 'c'],
  tofu: ['bobak', 'pois', 'g'], tako: ['kraken', 'boom', 'g'], tang: ['', 'heal', 't'], tinsol: ['jack', 'volley', 'c'], wmouse: ['', 'dig', 'c'], blocky: ['', 'split', 't'],
  gemdrg: ['', 'volley', 'c'], speaker: ['djking', 'sound', 't'], vinyl: ['djking', 'sound', 'c'], note: ['', 'sound', 'g'],
};
const PETK = Object.keys(PETS), PSH = { skeleton: 'bone', imp: 'evil', puffer: 'spine', robot: 'plasb', cobra: 'poisonb', monkey: 'banana', alien: 'plasb', ufo: 'plasb', blinker: 'evil', kitsubi: 'fireb', tinsol: 'cball', cloudy: 'note', note: 'note', speaker: 'note', vinyl: 'vinyb', cart: 'rockb', tang: 'haw', kappa: 'water', tako: 'inkball' }; delete PSH.cloudy; // 會射東西的射什麼
const PMV = { // 招式: 名字、圖示、說明、冷卻、敵人多近才用
  dash: ['衝撞', 'dash', '一路衝過去,把擋路的怪物都撞飛', 7, 380], stomp: ['震地', 'g_stomp', '跳起來重重踩下去,把旁邊的怪物震暈', 9, 260], fire: ['噴火', 'fire', '噴出一大片火,燒到前面的怪物', 9, 230],
  ice: ['冰凍', 'ice', '把旁邊的怪物都凍住', 10, 170], pois: ['毒液', 'poison', '吐出一大灘毒,踩到的怪物一直受傷', 9, 320], zap: ['放電', 'thunder', '閃電在怪物之間跳來跳去', 8, 300], heal: ['補血', 'heal', '你受傷的時候,幫大家補血', 13, 0],
  volley: ['亂射', 'multi', '一次射出一大把', 8, 330], root: ['纏住', 'fring', '把附近的怪物都綁起來,動不了', 10, 260], sound: ['大叫', 'n_echo', '叫一聲,震退旁邊的怪物', 8, 190], dig: ['挖寶', 'coins', '從地上挖出金幣,有時候會挖到補血的', 16, 0],
  wind: ['龍捲風', 'tornado', '颳起龍捲風,把怪物捲走', 10, 360], split: ['分身', 't_clone', '變出兩隻小的一起打', 15, 330], scare: ['嚇人', 'gn_roar', '嚇得旁邊的怪物不敢動', 10, 190], boom: ['丟炸彈', 'bomb', '丟出一顆大炸彈', 8, 340],
};
const FOODK = ['t', 'c', 'g', 'f'], FOODN = { t: '番茄', c: '紅蘿蔔', g: '青菜', f: '魚' };
const petRow = (s, k) => s.pet[k], petSv = p => NET ? NET.sv[p.i] : SV, petOn = p => { const s = petSv(p), k = s && s.pon[NET ? 0 : p.i]; return k && s.pet[k] ? k : ''; }, petNeed = l => 25 + l * 10;
const petReady = q => q[2] < 2 && q[0] >= PEVL[q[2] + 1], petB = (k, ev) => ev && BOSS[PETS[k][0]] ? PETS[k][0] : '', petName = (k, ev) => { const b = petB(k, ev), n = b ? BOSS[b].n : EN[k].n; return ev > 1 ? '傳說' + n : ev && !b ? '大' + n : n; };
const petSc = (k, ev) => petB(k, ev) ? ev > 1 ? 0.55 : 0.47 : [1, 1.3, 1.55][ev] * (EN[k].r > 22 && ev ? 0.88 : 1), petSpr = (k, ev, f) => { const b = petB(k, ev); return b ? bossSpr(b, f) : enSpr(EN[k].art, f, EN[k].c, k); }, petH = (k, ev) => petB(k, ev) ? 195 * petSc(k, ev) : EN[k].r * 2.7 * petSc(k, ev);
const petAtk = a => { const p = a.p, q = petRow(petSv(p), a.kind) || [1, 0, 0]; return p.s.atk * (0.5 + q[0] * 0.03) * (1 + q[2] * 0.2) * (1 + p.s.summ / 100) * (a.mini ? 0.5 : 1); };
function ownSave(p) { if (NET) { NET.own = 1; if (p.i === NET.me) saveGame(); } else saveGame(); }
function cleanPet(s, o, int, obj) { // 匯入存檔時檢查
  for (const k of PETK) { const q = obj(o.pet)[k]; if (!Array.isArray(q)) continue; const l = int(q[0], 1, PETMAX, 1); s.pet[k] = [l, int(q[1], 0, petNeed(PETMAX), 0), int(q[2], 0, l >= PEVL[2] ? 2 : l >= PEVL[1] ? 1 : 0, 0)]; }
  for (const i of [0, 1]) { const k = Array.isArray(o.pon) ? o.pon[i] : ''; s.pon[i] = typeof k === 'string' && hasK(s.pet, k) && !(i && s.pon[0] === k) ? k : ''; } for (const k of FOODK) s.food[k] = int(obj(o.food)[k], 0, 999, 0);
}
// ---- 抓:剩一口氣的怪物有機會暈頭轉向,丟網子,掙扎三下沒逃走就抓到了 ----
function petDizzy(e, p) {
  const R = G.run; if (!PETS[e.kind] || e.dzN || e.quiet || e.mini || e.smB || e.boss || e.under || (e.z || 0) > 30 || !R || R.won || R.over || R.nopet || G.room && !R.endless && G.room.state !== 'active' || (R.dzT || 0) > R.t || !G.players.includes(p)) return 0;
  if (!chance(e.elite ? 0.5 : petSv(p).pet[e.kind] ? 0.035 : 0.13)) return 0; R.dzT = R.t + 22; e.dzN = 1; e.dz = 5; e.dzP = p; e.net = null; e.hp = 1; e.under = 1; e.burnT = e.poiT = e.freezeT = e.stunT = e.slowT = e.stone = e.kx = e.ky = 0; e.st = 0;
  sfx('q_star1', e.x); sfx('q_char', e.x); vfx(() => { spk5(e.x, e.y - e.h * 0.5, 60, 'gold'); }); const s = petSv(p); if (!s.tut.net) { s.tut.net = 1; if (!NET || p.i === NET.me) toast('怪物暈頭轉向了!走過去按互動鍵丟網子,抓回家養', '#ffe14d', 6); } return 1;
}
function dizzyTick(e, dt) {
  const N = e.net, p = N ? N.p : null; e.hp = Math.max(1, e.hp); e.under = 1; if (e.z > 0) e.z = Math.max(0, e.z - 170 * dt); /* 在半空中暈倒的會掉下來 */ if (G.room && G.room.state === 'active' && !N && !G.players.some(q => !q.down)) e.dz -= dt;
  if (!N) { e.dz -= dt; if (e.dz <= 0) { e.dz = e.under = 0; const q = G.players.includes(e.dzP) ? e.dzP : G.players[0]; e.hp = 0; kill(e, q); } return; }
  if (!G.players.includes(p)) { e.net = null; e.dz = 0.1; return; } N.t += dt; if (N.t < 0.34) return; if (!N.on) { N.on = 1; sfx('k_lasso', e.x); vfx(() => { spk5(e.x, e.y - e.h * 0.4, 80, 'gold'); dust6(e.x, e.y, 8); }); }
  const u = (N.t - 0.34) / 0.52, i = Math.floor(u); N.jit = i < 3 && u % 1 > 0.35 && u % 1 < 0.75 ? 1 : 0; if (i > N.n) { N.n = i; const safe = !G.room || !G.run.endless && G.room.state !== 'active'; if (!safe && chance(0.07 + (e.heavy ? 0.05 : 0) + (e.elite ? 0.05 : 0))) { petFlee(e); return; } sfx('gem', e.x); vfx(() => dust6(e.x, e.y, 5)); if (i >= 3) petCaught(e, p); }
}
function petFlee(e) { e.net = null; e.dz = e.under = 0; e.hp = e.mhp * 0.35; e.spd *= 1.25; e.stunT = 0.25; sfx('swing', e.x); sfx('d_' + e.kind, e.x); vfx(() => { burst(e.x, e.y - e.h * 0.4, 14, ['#fff6da', '#f4e2b4', '#c8a870'], 420, 8, 0.5, 0, 500); shok(e.x, e.y, 80, ['#fff', '#f4e2b4', '#c8a870'], 0.3, 12); }); }
function petThrow(p, e) { if (e.net || !(e.dz > 0)) return; e.net = { t: 0, p, n: 0 }; p.face = e.x < p.x ? -1 : 1; sfx('w_toss', p.x); lob(p.x, p.y - 34, e.x, e.y - e.h * 0.4, 0.34, 'netb6', () => { }, 70, 1.05); }
function petCaught(e, p) {
  const s = petSv(p), k = e.kind, had = s.pet[k], me = !NET || p.i === NET.me, l = Math.min(9, 1 + Math.floor((G.run.stage || 0) / 3) + (e.elite ? 3 : 0)); s.stat.catch++;
  if (had) petXpAdd(s, k, 60); else { s.pet[k] = [l, 0, 0]; const j = NET ? 0 : p.i; if (!s.pon[j]) s.pon[j] = k; } if (me) toast(had ? '又抓到一隻' + EN[k].n + ',牠變強了' : '抓到「' + EN[k].n + '」了!' + (s.pon.includes(k) ? '牠會跟著你' : '回基地就看得到牠'), '#7fdc4a', 4); if (me && !had) banner('抓到' + EN[k].n + '了!', '', '#ffe14d', 1.6);
  sfx('legend', e.x); vfx(() => { gold6(e.x, e.y - e.h * 0.4, 130); conf6(e.x, e.y - e.h * 0.6, 26); hearts6(e.x, e.y - e.h, 5); }); e.caught = 1; e.net = null; e.dz = 0; kill(e, p); if (G.scene === 'run') ownSave(p);
}
const gold6 = (x, y, r) => { spk5(x, y, r, 'gold'); shok(x, y + 14, r * 1.1, ['#fff', '#ffe14d', '#ff9a2a'], 0.4, 14); burst(x, y, 14, ['#fff6c4', '#ffe14d', '#ffd12e', '#fff'], 360, 9, 0.6, 0, 500); }, hearts6 = (x, y, n) => { for (let i = 0; i < n; i++) fxAdd({ k: 'hrt6', x: x + rand(-26, 26), y: y + rand(-8, 8), v: rand(60, 110), s: rand(0.4, 0.62), T: rand(0.7, 1.1) }); };
FX3.hrt6 = (f, k) => { const q = Math.min(1, (1 - k) * 7, k * 5); ds(bspr('lheart'), f.x + Math.sin(f.t * 6 + f.v) * 6, f.y - f.t * f.v, f.s * q + 0.01); };
function drawNet6(x, y, r, h) { // 看得到裡面的網子:繩子交叉成菱形,下面一圈有球
  const at = (u, v) => { const w = Math.cos(v * 1.32), a = (u - 0.5) * 2; return [x + a * r * (0.24 + 0.76 * Math.pow(w, 0.6)), y + 6 - Math.sin(v * 1.571) * h * (1 - a * a * 0.12)]; };
  for (const s of [1, -1]) for (let k = -4; k <= 9; k += 2) { const Q = []; for (let j = 0; j <= 7; j++) { const v = j / 7, u = k / 6 + s * v * 0.62 + (s < 0 ? 0.31 : -0.31); if (u >= 0 && u <= 1) Q.push(...at(u, v)); } if (Q.length > 3) { pline(Q, OUT, 3); pline(Q, '#fff6da', 1.6); } }
  const L = [], R = []; for (let j = 0; j <= 7; j++) { L.push(...at(0, j / 7)); R.push(...at(1, j / 7)); } for (const q of [L, R]) { pline(q, OUT, 4); pline(q, '#f4e2b4', 2); } for (let i = 0; i <= 6; i++) { const q = at(i / 6, 0); pel(q[0], q[1], 6.5, 6.5, OUT); pel(q[0], q[1], 4.5, 4.5, '#c8a0ff'); pel(q[0] - 1.5, q[1] - 1.5, 1.5, 1.5, '#fff'); } const t = at(0.5, 1); pel(t[0], t[1], 9, 7, OUT); pel(t[0], t[1], 6.5, 4.5, '#c8a0ff');
}
function drawDizzy(e) { // 頭上轉圈圈的星星、網子、掙扎了幾下
  const N = e.net, w = e.r * 1.5 + 24, h = e.h + 22; if (N && N.on) { const s = N.jit ? 1 + Math.sin(G.t * 40) * 0.06 : 1; drawNet6(e.x, e.y + 2, w * s, h / s); for (let i = 0; i < 3; i++) { const u = e.x + (i - 1) * 30, v = e.y - h - 28, on = i < N.n; pel(u, v, 12, 12, OUT); pel(u, v, 9, 9, on ? '#7fdc4a' : '#4a3f63'); if (on) pel(u - 3, v - 3, 3, 3, '#eaffd0'); } return; }
  if (e.dz < 1.4 && Math.sin(G.t * 26) > 0) return; for (let i = 0; i < 3; i++) { const q = G.t * 5 + i * TAU / 3; ds(icon('star'), e.x + Math.cos(q) * (e.r + 12), e.y - h + 2 + Math.sin(q) * 8, 0.3); }
}
// ---- 帶出門的那一隻 ----
function petSync() {
  const P = G.play || G.run && G.run.nopet ? [] : G.players; for (const a of G.allies) if (a.k === 'pet' && !a.gone && (!P.includes(a.p) || petOn(a.p) !== a.kind)) a.gone = 1;
  for (const p of P) { const k = petOn(p); if (k && !G.allies.some(a => a.k === 'pet' && !a.mini && !a.gone && a.p === p)) G.allies.push({ k: 'pet', kind: k, x: p.x - p.face * 50, y: p.y + 26, p, cd: 0.5, sk: 4, face: p.face, walk: 0, z: 0, lx: 0, hit: 0, n: 0 }); }
}
function petXpAdd(s, k, n) { const q = s.pet[k]; if (!q || q[0] >= PETMAX) return 0; q[1] += n; let up = 0; while (q[0] < PETMAX && q[1] >= petNeed(q[0])) { q[1] -= petNeed(q[0]); q[0]++; up = 1; } if (q[0] >= PETMAX) q[1] = 0; return up; }
function petKill(e) { // 打倒怪物,每個人帶的那隻都長經驗
  const n = e.boss ? 25 : e.elite ? 6 : 1; for (const p of G.players) { const k = petOn(p); if (!k) continue; const s = petSv(p), q = s.pet[k], r = petReady(q); if (!petXpAdd(s, k, n)) continue; const a = G.allies.find(a => a.k === 'pet' && !a.mini && a.p === p); if (a) { sfx('gem', a.x); vfx(() => { shok(a.x, a.y, 64, ['#fff', '#b0f58a', '#5cc044'], 0.35, 11); burst(a.x, a.y - 30, 10, ['#fff', '#b0f58a', '#ffe14d'], 240, 8, 0.5, 0, 300); hearts6(a.x, a.y - petH(k, q[2]), 2); }); } if (!r && petReady(q) && (!NET || p.i === NET.me)) toast(petName(k, q[2]) + '可以進化了!回基地找牠', '#ffe14d', 5); }
}
function petTick(a, dt) {
  const p = a.p, s = petSv(p), q = petRow(s, a.kind); if (!q || a.gone) { a.gone = 1; return; } if (a.mini && (a.life -= dt) <= 0) { a.gone = 1; pfx('poof', a.x, a.y); return; }
  const ev = a.ev = a.mini ? 0 : q[2], sh = PSH[a.kind], run = G.scene === 'run', M = PMV[PETS[a.kind][1]]; a.sp = petB(a.kind, ev) ? 1.2 : 1; a.t0 = (a.t0 || 0) + dt; if (a.lg > 0) a.lg -= dt; if (a.cd > 0) a.cd -= dt; if (a.sk > 0) a.sk -= dt; if (dist(a, p) > 480) { a.mv = null; a.z = 0; a.x = p.x - p.face * 40; a.y = p.y + 10; } if (a.mv) { petMove(a, dt); return; }
  const e = run ? seeFoe(a.x, a.y - 20, 380) : null, near = e && dist(e, p) < 360 ? e : null; let tx = p.x - p.face * (a.mini ? 90 : 62), ty = p.y + (a.mini ? a.mini * 36 : 24), sp = 215, d;
  if (near) { d = dist(a, near); const w = sh ? 190 : near.r + 26 + (ev ? 12 : 0); if (d > w) { tx = near.x; ty = near.y; sp = 250; } else { tx = a.x; ty = a.y; } a.face = near.x > a.x ? 1 : -1;
    if (!a.mini && a.sk <= 0 && M[4] && d < M[4]) { a.sk = M[3]; petCast(a, near); return; }
    if (a.cd <= 0 && d < w + 12) { const D = petAtk(a), g = Math.atan2(near.y - near.h * 0.4 - a.y + 20, near.x - a.x); if (sh) { a.cd = 1.05; a.lg = 0.16; shoot(p, a.x + Math.cos(g) * 16, a.y - 22, g, 480, { d: D, sp: sh, r: 10, life: 0.8, pierce: ev, spin: /bone|haw|vinyb|banana|rockb/.test(sh) ? 12 : 0, kb: 90 }); sfx('w_toss', a.x); } else { a.cd = 0.85; a.lg = 0.22; a.lx = Math.cos(g); hitEnemy(near, D * 1.15, p, { a: g, kb: 150, np: 1 }); vfx(() => spk5(near.x - Math.cos(g) * 12, near.y - near.h * 0.45, 42 + ev * 8, 'gold')); sfx('b_smack', a.x); if (ev) eachNear(a.x + Math.cos(g) * 40, a.y - 14, 52, o => { if (o !== near) hitEnemy(o, D * 0.6, p, { a: g, kb: 120, np: 1 }); }); } } }
  else if (dist(a, p) > 190) sp = 320; if (!a.mini && a.sk <= 0 && run && !M[4]) { const t = PETS[a.kind][1]; if (t === 'heal' ? G.players.some(o => !o.down && o.hp < o.s.hp * 0.72 && dist(o, a) < 320) : G.room && G.room.state === 'active') { a.sk = M[3]; petCast(a, near); return; } }
  const l = Math.hypot(tx - a.x, ty - a.y); if (l > 12) { const v = Math.min(sp, l * 6) * dt; moveEnt(a, (tx - a.x) / l * v, (ty - a.y) / l * v, 13); a.walk += dt * 9; if (!near) a.face = tx > a.x ? 1 : -1; } else a.walk = 0;
}
// ---- 專屬招式 ----
function petCast(a, e) {
  const p = a.p, D = petAtk(a), ev = a.ev || 0, S = 1 + ev * 0.18, m = PETS[a.kind][1], X0 = a.x, Y0 = a.y; a.lg = 0.3; if (e) a.face = e.x > a.x ? 1 : -1; const g = e ? Math.atan2(e.y - a.y, e.x - a.x) : 0; sfx(petB(a.kind, ev) ? 'r_' + petB(a.kind, ev) + '2' : 'd_' + a.kind, a.x); vfx(() => shok(X0, Y0, 46 * S, ['#fff', '#b0f58a', '#5cc044'], 0.25, 9));
  if (m === 'dash') a.mv = { k: m, t: 0, g, H: [] };
  else if (m === 'stomp') a.mv = { k: m, t: 0, x: a.x, y: a.y, u: clamp(e.x, a.x - 170, a.x + 170), v: clamp(e.y, a.y - 120, a.y + 120) };
  else if (m === 'fire') { const L = 200 * S; sfx('fire', X0); zone({ x: a.x, y: a.y, r: 0, T: 1.15, k: 'petf', p, tall: 1, big: L * 2, iv: 0.14, up(z, hit) { z.x = a.x; z.y = a.y + 1; const b = g + Math.sin(z.t * 5.4) * 0.34; if (z.t < 0.95) jetOn(z, 'f', { a: b, dx: Math.cos(g) * 22, dy: -petH(a.kind, ev) * 0.42 + Math.sin(g) * 10, m: 8, L: L - 40, arc: 0.6, mist: 1, w: 46 * S, c: 'fire', hold: 0.1, life: 0.36, st: 0.007, hot: 1 }); if (hit && z.t < 1) eachNear(a.x, a.y - 20, L, q => { const c = Math.atan2(q.y - q.h * 0.35 - a.y + 20, q.x - a.x); if (Math.abs(angDiff(b, c)) < 0.55 || Math.hypot(q.x - a.x, q.y - a.y) < 44 + q.r) hitEnemy(q, D * 0.75, p, { np: 1, a: c, el: 'fire', kb: 50 }); }); }, dr() { } }); }
  else if (m === 'ice') { const r = 135 * S; iceFx(X0, Y0, r); sfx('ice', X0); eachNear(X0, Y0, r, q => { hitEnemy(q, D * 2.4, p, { np: 1, a: Math.atan2(q.y - Y0, q.x - X0), kb: 60 }); freeze(q, 1.7); }); hitProps(X0, Y0, r * 0.8, p); }
  else if (m === 'pois') { const r = 86 * S; sfx('w_toss', X0); lob(X0, Y0 - 30, e.x, e.y, 0.42, 'venomb', () => { }, 90, 1.5); const u = e.x, v = e.y; later(0.42, () => { gooFx(u, v, r / 118); sfx('b_goo', u); zone({ x: u, y: v, r, T: 4, k: 'poison', d: D * 0.75, p }); eachNear(u, v, r, q => { hitEnemy(q, D * 1.6, p, { np: 1, el: 'poison' }); }); }); }
  else if (m === 'zap') for (let i = 0; i < 3; i++) later(i * 0.2, () => { if (!a.gone) { a.lg = 0.16; chainZap(a.x, a.y - petH(a.kind, ev) * 0.55, p, D * 1.3, 4 + ev, [], 300); } });
  else if (m === 'heal') { const v = 0.12 + ev * 0.03; sfx('q_puri', X0); for (const o of G.players) if (!o.down && dist(o, a) < 340) { heal(o, o.s.hp * v); vfx(() => { hearts6(o.x, o.y - 50, 4); shok(o.x, o.y, 58, ['#fff', '#ffc8dc', '#ff6a9a'], 0.35, 10); }); } vfx(() => hearts6(X0, Y0 - 40, 4)); }
  else if (m === 'volley') { const n = 9 + ev * 3, sp = PSH[a.kind] || 'spine'; for (let j = 0; j < 2; j++) later(j * 0.22, () => { if (a.gone) return; a.lg = 0.16; sfx('w_toss', a.x); for (let i = 0; i < n; i++) shoot(p, a.x, a.y - 20, g + (i - (n - 1) / 2) * 0.17 + j * 0.08, 520, { d: D * 0.85, sp, r: 10, life: 0.7, pierce: 1, spin: 12, kb: 110 }); }); }
  else if (m === 'root') { const L = []; for (let i = 0; i < 6 + ev * 2; i++) { const q = nearestEnemy(X0, Y0, 280, L); if (!q) break; L.push(q); } L.forEach((q, i) => later(i * 0.05, () => { if (q.dead) return; const web = a.kind === 'spider' || a.kind === 'mummy'; if (web) webFx6(q.x, q.y, 30 + q.r * 0.8, a.kind === 'mummy' ? '#f0e0b0' : '#fff'); else rootFx(q.x, q.y); sfx(web ? 'k_lasso' : 'k_vine', q.x); hitEnemy(q, D * 1.7, p, { np: 1, stun: 1.8 }); })); }
  else if (m === 'sound') { for (let i = 0; i < 3; i++) later(i * 0.18, () => { if (a.gone) return; a.lg = 0.14; const r = (130 + i * 34) * S; sfx('b_bass', a.x); shok(a.x, a.y - 8, r, ['#fff', '#ffb0e8', '#b04dff'], 0.34, 13); eachNear(a.x, a.y - 14, r, q => { hitEnemy(q, D * 0.95, p, { np: 1, a: angTo(a, q), kb: 260, stun: 0.5 }); }); }); }
  else if (m === 'dig') { sfx('b_dust', X0); vfx(() => { burst(X0, Y0 - 4, 14, ['#8a6a4a', '#6a4a30', '#b89060'], 300, 10, 0.5, 0, 700); puffC(X0, Y0, 40, 'sand', 0.6); }); later(0.25, () => { sfx('coin', X0); for (let i = 0; i < 4 + ev * 2; i++) drop('coin', X0, Y0); if (chance(0.22)) drop('heal', X0, Y0); }); }
  else if (m === 'wind') { sfx('k_torn', X0); zone({ x: a.x + Math.cos(g) * 36, y: a.y + Math.sin(g) * 30, vx: Math.cos(g) * 170, vy: Math.sin(g) * 170, r: 76 * S, T: 3, k: 'torn', d: D * 1.5, p }); }
  else if (m === 'split') for (const s of [-1, 1]) { G.allies.push({ k: 'pet', mini: s, life: 7 + ev, kind: a.kind, x: a.x + s * 26, y: a.y + 10, p, cd: 0.3, sk: 99, face: a.face, walk: 0, z: 0, lx: 0 }); pfx('poof', a.x + s * 26, a.y + 6); }
  else if (m === 'scare') { const r = 180 * S; shok(X0, Y0, r, ['#fff', '#d0b0ff', '#7a48c8'], 0.42, 18); sfx('k_gaze', X0); eachNear(X0, Y0 - 14, r, q => { q.slowT = Math.max(q.slowT || 0, 3); hitEnemy(q, D * 1.5, p, { np: 1, a: angTo(a, q), kb: 220, stun: 1.2 }); }); }
  else if (m === 'boom') { const u = e.x, v = e.y; sfx('w_toss', X0); lob(X0, Y0 - 34, u, v, 0.5, a.kind === 'bomber' && ev ? 'pumpb' : 'bomb', () => explode(u, v, 112 * S, D * 4, p, { kb: 280 }), 110, 1.3); }
}
function petMove(a, dt) { // 衝撞、跳起來踩
  const M = a.mv, p = a.p, D = petAtk(a), S = 1 + (a.ev || 0) * 0.18; M.t += dt; a.walk += dt * 14;
  if (M.k === 'dash') { if (M.t < 0.2) { a.lean = -0.12; return; } if (!M.go) { M.go = 1; sfx('k_drft', a.x); } const c = Math.cos(M.g), n = Math.sin(M.g), x = a.x, y = a.y; moveEnt(a, c * 760 * dt, n * 760 * dt, 13); a.face = c < 0 ? -1 : 1; a.lean = 0.14; vfx(() => { if (chance(0.7)) dust6(a.x - c * 30, a.y, 2); }); eachNear(a.x, a.y - 14, 54 * S, e => { if (M.H.includes(e)) return; M.H.push(e); hitEnemy(e, D * 3.6, p, { a: M.g, kb: 520, stun: 0.5, np: 1 }); sfx('h_heavy', e.x); vfx(() => { spk5(e.x, e.y - e.h * 0.4, 80, 'gold'); shok(e.x, e.y, 54, ['#fff', '#ffe14d', '#ff9a2a'], 0.25, 9); }); }); hitProps(a.x, a.y - 10, 26, p); if (M.t > 0.72 || Math.hypot(a.x - x, a.y - y) < 200 * dt) { a.mv = null; a.lean = 0; vfx(() => dust6(a.x, a.y, 6)); } return; }
  if (M.t < 0.16) { a.sq = 0.8; return; } const u = Math.min(1, (M.t - 0.16) / 0.46); a.sq = 1.08; if (!M.w) { M.w = 1; sfx('bounce', a.x); } const x = lerp(M.x, M.u, u), y = lerp(M.y, M.v, u); if (!solidPx(x, y)) { a.x = x; a.y = y; } a.z = Math.sin(u * Math.PI) * 96;
  if (u >= 1) { a.z = 0; a.sq = 1; a.mv = null; const r = 128 * S; slamFx(a.x, a.y, r); sfx('b_quake', a.x); eachNear(a.x, a.y - 10, r, e => { hitEnemy(e, D * 3.2, p, { np: 1, a: angTo(a, e), kb: 300, stun: 1.2 }); }); hitProps(a.x, a.y, r * 0.8, p); }
}
function webFx6(x, y, r, c) { zone({ x, y, r: 0, T: 1.8, k: 'web6', big: r * 2, up() { }, dr(z) { const q = Math.min(1, z.t * 9) * Math.min(1, (z.T - z.t) * 5); if (q < 0.05) return; const R = r * q; for (const [w, k] of [[4, OUT], [2, c]]) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; pline([x, y - 8, x + Math.cos(a) * R, y - 8 + Math.sin(a) * R * 0.62], k, w); } for (const f of [0.45, 0.8]) { const P = []; for (let i = 0; i <= 8; i++) { const a = i * TAU / 8 + 0.2; P.push(x + Math.cos(a) * R * f, y - 8 + Math.sin(a) * R * 0.62 * f); } pline(P, k, w); } } } }); }
// ---- 畫 ----
const topOf = s => { if (s.top6 != null) return s.top6; try { const c = s.c, w = c.width, h = c.height, D = c.getContext('2d').getImageData(0, 0, w, h).data; let y = 0; for (; y < h; y++) { let n = 0; for (let x = 0; x < w; x++) if (D[(y * w + x) * 4 + 3] > 90) n++; if (n > 1) break; } s.top6 = s.oy - y / h * s.h; } catch (e) { s.top6 = s.oy * 0.8; } return s.top6; };
function drawPet(a) { // 跟著人的那隻:腳下綠色的圈,才不會跟敵人搞混
  const ev = a.ev || 0, k = a.kind, S = petSc(k, ev) * (a.mini ? 0.62 : 1), f = Math.floor((a.t0 || 0) * (a.walk ? 7 : 3)) % 2, fly = EN[k].fly ? 12 + Math.sin((a.t0 || 0) * 5) * 4 : 0, b = petB(k, ev), r = (b ? 40 : EN[k].r * 1.25 * S) + 6, lg = a.lg > 0 ? Math.sin(Math.min(1, a.lg / 0.22) * Math.PI) * 12 : 0, z = a.z || 0;
  X.globalAlpha = 0.75; ds(shadowS(), a.x, a.y, r / 22); X.globalAlpha = 1; pel(a.x, a.y, r, r * 0.46, null, ev > 1 ? '#ffd12e' : '#7fdc4a', 2); const s = petSpr(k, ev, f), sq = a.sq || 1; ds(s, a.x + a.face * lg, a.y - z - fly + (a.walk && !EN[k].fly ? -Math.abs(Math.sin(a.walk)) * 4 : 0), S * a.face * (2 - sq), S * sq, (a.lean || 0) * a.face); if (ev > 1) ds(icon('crownx'), a.x + a.face * lg, a.y - z - fly - Math.min(petH(k, ev), topOf(s) * S) + 2, 0.6); petEmo(a);
}
function petEmo(a) { const q = petRow(petSv(a.p), a.kind); if (q && !a.mini && G.scene === 'base' && petReady(q)) ds(bspr('starb'), a.x, a.y - petH(a.kind, a.ev || 0) - 30 + Math.sin(G.t * 5) * 4, 0.9); }
ACH.push(['pet1', '第一隻寵物', '抓到 1 種怪物', s => PETK.filter(k => s.pet[k]).length, 1, 500], ['pet15', '動物園長', '抓到 15 種怪物', s => PETK.filter(k => s.pet[k]).length, 15, 4000], ['petall', '全部帶回家', '每一種怪物都抓到', s => PETK.filter(k => s.pet[k]).length, PETK.length, 20000], ['evo1', '長大了', '讓 1 隻寵物進化', s => s.stat.evo, 1, 1500], ['evo10', '進化大師', '讓寵物進化 10 次', s => s.stat.evo, 10, 8000]);
