// ---------- 自己放技能(按鍵施放、冷卻、自動瞄準) ----------
// cd:冷卻秒數;n:一次連放幾輪(一般, 滿級)、iv:每輪間隔;T:持續秒數、m:傷害倍率;near:附近要有敵人才放得出來
const CAST = {
  orbit: { cd: 9, T: 6, m: 2, d: l => '6 秒內 ' + (l > 5 ? 6 : 1 + l) + ' 顆強力籃球繞著你轉' }, zap: { cd: 6, n: [4, 6], iv: 0.22, near: 460, d: l => '連劈 ' + (l + 1 + (l > 5 ? 3 : 0)) * (l > 5 ? 6 : 4) + ' 道閃電' },
  bomb: { cd: 7, n: [3, 4], iv: 0.3, near: 400, d: l => '丟出 ' + (l > 5 ? 16 : Math.ceil(l / 2) * 3) + ' 顆炸彈' }, peel: { cd: 7, n: [4, 6], iv: 0.12, d: l => '撒出 ' + (l > 5 ? 24 : Math.ceil(l / 2) * 4) + ' 片香蕉皮' },
  star: { cd: 5, n: [3, 5], iv: 0.18, d: l => '連放 ' + (l > 5 ? 5 : 3) + ' 圈手裡劍,每圈 ' + (4 + l * 2) + ' 枚' }, trail: { cd: 8, T: 5, m: 2, d: l => '5 秒內腳下燃起烈焰,傷害 ' + (200 + l * 80) + '%' },
  frost: { cd: 8, n: [3, 4], iv: 0.45, d: l => '連續 ' + (l > 5 ? 4 : 3) + ' 波冰霜,凍住周圍敵人' }, cloud: { cd: 8, T: 5, m: 2.2, d: l => '5 秒內身邊充滿劇毒,範圍 ' + (80 + l * 14) },
  boom: { cd: 5, n: [3, 4], iv: 0.2, d: l => '丟出 ' + (l > 5 ? 20 : Math.ceil(l / 2) * 3) + ' 支迴力鏢' }, drone: { cd: 10, T: 7, m: 2, d: l => '叫出 ' + (l > 5 ? 4 : l > 3 ? 2 : 1) + ' 台無人機,掃射 7 秒' },
  meteor: { cd: 9, n: [3, 4], iv: 0.4, near: 460, d: l => '召喚 ' + (l > 5 ? 24 : (Math.ceil(l / 2) + 1) * 3) + ' 顆隕石' }, beam: { cd: 6, n: [3, 5], iv: 0.2, d: l => '連射 ' + (l > 5 ? 5 : 3) + ' 次' + (l > 5 ? '四方' : l > 2 ? '雙向' : '') + '雷射' },
  shield: { cd: 11, d: l => '得到 ' + (l > 5 ? 3 : l > 2 ? 2 : 1) + ' 層護盾,並震退敵人' }, bowl: { cd: 7, n: [3, 4], iv: 0.25, d: l => '滾出 ' + (l > 5 ? 20 : Math.ceil(l / 2) * 3) + ' 顆保齡球' },
};
const MANSLOT = 4, manSkill = () => OPT.skill === 'manual', manAtk = () => OPT.atk === 'manual', maxAct = () => manSkill() ? MANSLOT : MAXACT;
const slots = p => Object.keys(p.sk).slice(0, MANSLOT), isMan = (p, k) => manSkill() && slots(p).includes(k);
const skillOn = (p, k) => p.sk[k] > 0 && (!isMan(p, k) || p.on[k] > 0); // 持續型技能現在有沒有開著
const castCd = (p, k) => CAST[k].cd * (1 - p.s.cdr / 100) / (1 + p.s.aspd / 250);
const skillD = (k, l, p) => { const S = skV(k, p); return S.act && manSkill() ? CAST[k].d(l) + '。冷卻 ' + CAST[k].cd + ' 秒' : S.d(l); };
// 一次升 n 級的說明:固定數字的能力要乘上 n(例如 攻擊 +12% → +24%)
const gainD = (k, l, n, p) => { const S = skV(k, p), D = S.own ? 0 : skillD(k, l, p); return S.own ? S.d(l, n) : S.act && l > n && D === skillD(k, l - n, p) ? D + '。效果更強' : S.act || S.d.length || n < 2 ? D : S.d().replace(/([+-]|(?:多射|穿過|多彈|另加|回復) )(\d+(?:\.\d+)?)/g, (m, a, v) => a + +(v * n).toFixed(1)); };
const castSkill = (p, k) => inSnd('s_' + k, () => castSkill1(p, k));
function castSkill1(p, k) {
  const C = CAST[k], l = p.sk[k], S = l > 5; if (p.scd[k] > 0 || onlyNo(p, k)) { sfx('no'); return false; }
  if (C.near && !p.aimS[k] && !nearestEnemy(p.x, p.y - 22, C.near)) { sfx('no'); num(p.x, p.y - 92, '附近沒有敵人', '#cfc6e6', 0); return false; }
  onCast(p); p.scd[k] = castCd(p, k) * (p.only ? 0.4 : 1); if (p.s.sp.has('reset') && chance(0.25)) { p.scd[k] = 0.25; ringFx(p.x, p.y, 60, '#ffb53d', 0.3, 8); } p.swT = p.swD = 0.2; sfx('cast'); if (Q.glow) ringFx(p.x, p.y - 8, 46, '#ffe14d', 0.25, 5);
  if (p.rl.dice && chance(0.19)) { p.scd[k] = Math.min(p.scd[k], 0.25); rlDice(p); } const again = pas(p, 'skx') && chance(pas(p, 'skx') * 0.1); if (again) ringFx(p.x, p.y, 60, '#ff8ad5', 0.3, 8); if (C.T) { p.on[k] = C.T; p.tm[k] = 0; if (k === 'trail') for (let i = 0; i < 6; i++) { const a = i * TAU / 6; zone({ x: p.x + Math.cos(a) * 56, y: p.y + Math.sin(a) * 44, r: (S ? 40 : 27) * areaMul(p), T: 3, k: 'fire', d: p.s.atk * (1 + l * 0.4) * C.m * (1 + p.s.skd / 100), p }); } }
  else if (C.n) { p.vol[k] = C.n[S ? 1 : 0] * (again ? 2 : 1) * (p.rl.glass ? 2 : 1); p.tm[k] = 0; }
  else { p.shield = Math.max(p.shield, S ? 3 : l > 2 ? 2 : 1); sfx('ice'); ringFx(p.x, p.y - 20, 130 * areaMul(p), '#6fd6ff', 0.35, 9); eachNear(p.x, p.y - 14, 130 * areaMul(p), e => { hitEnemy(e, p.s.atk * (1 + l * 0.4) * (1 + p.s.skd / 100), p, { np: 1, a: angTo(p, e), kb: 420 }); }); }
  return true;
}
// 按住:顯示範圍;放開:施放。按住時滑鼠有動就照滑鼠瞄準(單人),按互動鍵或滑鼠右鍵取消
function castInput(p, K, dt, fh) { // fh:這一下按鍵已經拿去蓋東西(收起卡片的 Q 不能順便放大招)
  for (const o of [p.scd, p.on]) for (const k in o) if (o[k] > 0) o[k] -= dt;
  if (p.bd != null || fh) { p.hold = null; return; }
  const solo = G.players.length === 1, A = manSkill() ? slots(p) : [], begin = (k, ks) => holdOn(p, k, ks, solo, holdGo);
  if (solo && mouse.down) G.mUse = G.t;
  A.forEach((k, i) => { if (!(k in p.scd)) p.scd[k] = 0; begin(k, K.sk[i]); if (p.botSk && p.scd[k] <= 0) { p.aimS[k] = null; castSkill(p, k); } }); begin('ult', K.ult); treeSlots(p).forEach((k, i) => { if (k) begin('t_' + k, K.tk[i]); });
  const H = p.hold; if (!H) return; if (solo && Math.hypot(mouse.fx - H.x, mouse.fy - H.y) > 0.012) H.m = true;
  if (NET) H.v = NET.av[p.i]; if (anyPressed(K.act) || mouse.right) { p.hold = null; for (const c of K.act) delete pressed[c]; return; }
  if (anyKey(H.ks)) return; p.hold = null; holdGo(p, H);
}
// 開始按住一招。快速連按時,前一個鍵常常還沒放開:剛按下去的那一招要先放出來,不能被吃掉;已經瞄準一陣子才按別招,就是改變主意
function holdOn(p, k, ks, solo, go) { if (!anyPressed(ks)) return; const o = p.hold; p.hold = { k, ks, t: G.t, m: solo && G.t - (G.mUse || -9) < 2, x: mouse.fx, y: mouse.fy }; if (o && o.k !== k && G.t - o.t < 0.25) go(p, o); }
function holdGo(p, H) { // 放開:施放
  if (H.k === 'ult') { const S = shapeOf(p, 'ult'); if (!castUlt(p, uAims(S) && (H.m || holdVec(H)) ? aimAt(p, H, S.R) : null)) sfx('no'); return; }
  if (H.k.startsWith('t_')) { const k = H.k.slice(2), S = TACT[k].sh; castTree(p, k, H.m || holdVec(H) ? aimAt(p, H, S.R || 200) : null); return; }
  if (p.sk[H.k]) { p.aimS[H.k] = H.m || holdVec(H) ? aimAt(p, H, shapeOf(p, H.k).R) : null; castSkill(p, H.k); }
}
// 瞄準點:滑鼠位置(不超過範圍),或最近的敵人,或面對的方向
function aimAt(p, H, R) {
  const v = holdVec(H); if (v) { const a = Math.atan2(v.y, v.x), d = R * Math.hypot(v.x, v.y); return { x: p.x + Math.cos(a) * d, y: p.y - 10 + Math.sin(a) * d, h: 0, a }; }
  if (H.m) { const m = mouseW(), a = Math.atan2(m.y - (p.y - 10), m.x - p.x), d = Math.min(R, Math.hypot(m.x - p.x, m.y - p.y + 10)); return { x: p.x + Math.cos(a) * d, y: p.y - 10 + Math.sin(a) * d, h: 0, a }; }
  const e = seeFoe(p.x, p.y - 22, R); return e ? { x: e.x, y: e.y, h: 0, a: angTo(p, e) } : { x: p.x + Math.cos(p.aim) * 180, y: p.y + Math.sin(p.aim) * 180, h: 0, a: p.aim, none: 1 };
}
// 範圍的形狀。R:距離;c:以自己為中心的圈;s:落點的圈;w/as:直線的寬度和角度
function shapeOf(p, k) {
  if (k.startsWith('t_')) return TACT[k.slice(2)].sh;
  const am = areaMul(p), l = p.sk[k] || 0, S = l > 5, fan = (n, g) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * g), n = Math.ceil(l / 2) + (S ? 2 : 0);
  if (k === 'ult') return { batter: { R: 500, s: 240 * am }, archer: { R: 560, s: 200 * am }, hooper: { R: 440, s: 230 * am }, ninja: { c: 340 * am }, mage: { R: 640 }, chef: { R: 440, s: 210 * am }, engineer: { R: 560 }, nurse: { c: 315 * am },
    priest: { c: 620 }, lumber: { c: 460 }, boxer: { c: 320 }, samurai: { c: 560 }, knight: { R: 420, s: 245 * am }, pirate: { c: 560 }, scientist: { c: 150 + 150 * am }, fisher: { c: 480 }, farmer: { c: 440 }, magician: { c: 540 }, rocker: { c: 240 + 190 * am }, bee: { c: 420 }, astronaut: { c: 340 + 60 * am }, delivery: { c: 350 }, miner: { c: 560 } }[p.h] || ulS(ULTC[p.h], am) || { c: 300 };
  const s2 = SHAPE2(k, l, S, am) || SHAPE3(k, l, S, am) || SHAPE4(k, l, S, am) || SHAPE5(k, l, S, am) || SHAPE6(k, l, S, am) || SHAPEF(k, am); if (s2) return s2;
  return { orbit: { c: 108 * am }, zap: { R: 460, s: 90 * am }, bomb: { R: 400, s: (S ? 150 : 95) * am }, peel: { c: 104 }, star: { R: 420 }, trail: { c: 56 + (S ? 40 : 27) * am }, frost: { c: (120 + l * 16) * am }, cloud: { c: (80 + l * 14) * am }, boom: { R: 235, w: 36, as: S ? fan(n, TAU / n) : fan(n, 0.4) },
    drone: { R: 420 }, meteor: { R: 460, s: 110 * am }, beam: { R: 600, w: (18 + l * 3) * am, as: S ? [0, TAU / 4, TAU / 2, TAU * 0.75] : l > 2 ? [0, TAU / 2] : [0] }, shield: { c: 130 * am }, bowl: { R: 520, w: 44 * am, as: fan(n, 0.35) } }[k];
}
// 大招的瞄準:自己指的位置要真的用到;沒有指就找頭目、菁英或敵人最多的地方(L、H:一整條橫的)
const uAims = S => S.s || S.as || S.L, ulS = (S, am) => S && Object.assign({}, S, S.s ? { s: S.s * am } : S.H ? { H: S.H * am } : S.m ? { c: (S.b || 0) + S.c * am } : null);
const uAuto = (p, R) => { const t = spotOf(p, R); return { x: t.x, y: t.y, h: 0, a: Math.atan2(t.y - p.y + 10, t.x - p.x) }; };
function aimU(p, P) { p.uP = null; const S = shapeOf(p, 'ult'); if (P) { const [x, y] = openTo(p, P); p.uP = { x, y }; p.aim = P.a; if (Math.abs(x - p.x) > 4) p.face = x < p.x ? -1 : 1; } else if (S.as) p.aim = uAuto(p, S.R).a; }
function drawRange(p) {
  if (p.down || p.tf || p.ai) return; const H = p.hold, gs = p.gi && H && GSK[H.k]; if (p.gi && !gs) return;
  if (!H) { if (manAtk() && (mouse.down && G.players.length === 1 || anyKey(NET ? KMSOLO.atk : keyMap(p).atk))) { X.globalAlpha = 0.35; const R = p.W.r * areaMul(p); pel(p.x, p.y - 10, R, R, null, '#ff8a5a', 1); X.globalAlpha = 1; } return; }
  const ult = H.k === 'ult', tk = H.k.startsWith('t_') ? H.k.slice(2) : ''; if (!gs && !ult && !tk && !p.sk[H.k]) return; const S = gs ? gShape(H.k) : shapeOf(p, H.k), R = S.R || S.c, ok = gs ? !(p.gcd[H.k] > 0) : ult ? ultOk(p) : (tk ? p.tcd[tk] || 0 : p.scd[H.k]) <= 0, c = !ok ? '#a89fc0' : ult ? '#ffe14d' : '#4ac8ff', y = p.y - 10, f = 0.13 + Math.sin(G.t * 8) * 0.03;
  if (gs && S.c) hardPoly(gArea(p, H.k), c, 0.3, 1, c); else { X.globalAlpha = S.R ? f * 0.6 : f * 1.5; pel(p.x, y, R, R, c); X.globalAlpha = 0.95; pel(p.x, y, R, R, null, c, 2); }
  if (uAims(S)) { const T = ult && !H.m && !holdVec(H) ? uAuto(p, S.R) : aimAt(p, H, S.R); if (S.L) { const u = S.px ? p.x : T.x, L = S.L, h = S.H; hardPoly([u - L, T.y - h, u + L, T.y - h, u + L, T.y + h, u - L, T.y + h], c, 0.4, 1, '#fff'); } else if (S.s) { X.globalAlpha = 0.35; pel(T.x, T.y, S.s, S.s, '#fff'); X.globalAlpha = 1; pel(T.x, T.y, S.s, S.s, null, '#fff', 2); X.globalAlpha = 0.7; pline([p.x, y, T.x, T.y], c, 1); } else for (const q of S.as) { const a = Math.cos(T.a + q), b = Math.sin(T.a + q), w = S.w / 2, at = (u, v) => [p.x + a * u - b * v, y + b * u + a * v]; hardPoly([].concat(at(18, -w), at(S.R, -w), at(S.R, w), at(18, w)), c, 0.4, 1, '#fff'); } }
  X.globalAlpha = 1; txt((gs ? GNODE[H.k].n : ult ? HEROES[p.h].u : tk ? TNODE[tk].n : SKILLS[H.k].n) + (ok ? ' 放開施放' : ' 還在冷卻'), p.x, p.y + (gs ? 48 : -104), 16 / Math.min(1, G.cam.z), ok ? '#fff' : '#cfc6e6');
}
// 滑鼠指到的世界座標
const mouseW = () => ({ x: G.cam.x + (mouse.fx - 0.5) * VW / G.cam.z, y: G.cam.y + (mouse.fy - 0.5) * VH / G.cam.z });
