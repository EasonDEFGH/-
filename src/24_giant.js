// ---------- 巨人:哪個職業會變成哪個巨人、巨人的招式、場外「巨人」解鎖頁的資料 ----------
const GIANTS = { mount: { h: 'shepherd', n: '山岳巨人', sk: ['g_stomp', 'g_sweep', 'g_rocks', 'g_drop'] } }, GIANTK = Object.keys(GIANTS), GHERO = {}; for (const k of GIANTK) GHERO[GIANTS[k].h] = k;
// 招式:cd 冷卻秒數、m 傷害倍率、c 以自己為中心的範圍、R 丟多遠、s 落點的範圍、w/as 直線的寬度和角度
const GSK = { g_stomp: { cd: 5, m: 11, c: 290 }, g_sweep: { cd: 6, m: 8, c: 350 }, g_rocks: { cd: 9, m: 5, R: 640, w: 130, as: [-0.28, 0, 0.28] }, g_drop: { cd: 15, m: 22, R: 560, s: 320 } };
const gMul = l => 1 + 0.1 * (l - 1), gPc = v => Math.round(v * GDM * 10) * 10 + '%'; // 說明寫的是真正打出來的傷害(GDM 在 61_giant)
const GNODE = {}, GNODEK = [];
{ // 一格:第幾欄、第幾列、名字、最高幾級、第一級多少金幣、要先練哪一格、說明、滿級時多出來的東西;act 是招式
  const N = (k, x, y, n, max, c, up, d, o) => { GNODE[k] = Object.assign({ x, y, n, max, c, up, d, i: k }, o); GNODEK.push(k); };
  N('g_stomp', 2, 0, '大腳踩', 5, 300, '', l => '抬起大腳用力踩,震飛四周的敵人。傷害 ' + gPc(GSK.g_stomp.m * gMul(l)) + ',冷卻 5 秒', { act: 1, free: 1, top: '震波再往外推一圈' });
  N('gn_atk', 0, 1, '石拳', 5, 240, 'g_stomp', l => '巨人的所有傷害 +' + l * 4 + '%');
  N('gn_hp', 1, 1, '厚岩層', 5, 220, 'g_stomp', l => '巨人的血量 +' + l * 12 + '%');
  N('g_sweep', 2, 1, '橫掃', 5, 500, 'g_stomp', l => '整隻手臂貼著地面掃過去,連子彈一起掃掉。傷害 ' + gPc(GSK.g_sweep.m * gMul(l)) + ',冷卻 6 秒', { act: 1, top: '掃過去再掃回來' });
  N('gn_time', 3, 1, '站得更久', 5, 240, 'g_stomp', l => '變成巨人的時間 +' + l + ' 秒');
  N('gn_cd', 4, 1, '熱身', 5, 240, 'g_stomp', l => '巨人的招式冷卻 -' + l * 4 + '%');
  N('gn_step', 0, 2, '重腳步', 5, 200, 'gn_atk', l => '走路踩到敵人的傷害 +' + l * 30 + '%');
  N('gn_skin', 1, 2, '石頭皮膚', 5, 260, 'gn_hp', l => '巨人受到的傷害 -' + l * 4 + '%');
  N('g_rocks', 2, 2, '巨石山崩', 5, 1000, 'g_sweep', l => '雙手砸地,滾出 ' + (l > 4 ? 5 : 3) + ' 顆大石頭,一路輾過去。每顆傷害 ' + gPc(GSK.g_rocks.m * gMul(l)) + ',冷卻 9 秒', { act: 1, top: '一次滾出 5 顆' });
  N('gn_roar', 3, 2, '怒吼', 3, 800, 'gn_time', l => '變身完的大吼會嚇暈敵人 ' + (0.5 + l * 0.5) + ' 秒');
  N('gn_spd', 4, 2, '大步走', 5, 200, 'gn_cd', l => '巨人走路速度 +' + l * 6 + '%');
  N('gn_kill', 0, 3, '越打越久', 3, 900, 'gn_step', l => '巨人每打倒一個敵人,變身時間 +' + (l * 0.03).toFixed(2) + ' 秒,一次變身最多加 5 秒');
  N('gn_heal', 1, 3, '大地之力', 3, 800, 'gn_skin', l => '變回人的時候,回復 ' + l * 8 + '% 生命');
  N('g_drop', 2, 3, '整座山砸下來', 5, 2000, 'g_rocks', l => '跳到天上,再整個人砸下來。傷害 ' + gPc(GSK.g_drop.m * gMul(l)) + ',冷卻 15 秒', { act: 1, top: '落地時長出一圈石柱' });
  N('gn_fall', 3, 3, '落石告別', 3, 800, 'gn_roar', l => '變回人的時候,掉下來的石頭會砸傷敵人,傷害 ' + gPc(l * 5));
}
// 存檔裡 gtr 記每一格的等級,glook 記選了哪一款外觀
const gLv = k => Math.max(GNODE[k].free || 0, SV.gtr[k] || 0), gCost = (k, l) => Math.round(GNODE[k].c * pw(GNODE[k].act ? 1.7 : 1.55, l) / 10) * 10, gNeed = N => N.up ? GNODE[N.up].act ? 1 : 2 : 0;
const gOpen = k => { const N = GNODE[k]; return gLv(k) > 0 || !N.up || gLv(N.up) >= gNeed(N); };
const gSpent = () => GNODEK.reduce((s, k) => { for (let i = GNODE[k].free || 0; i < gLv(k); i++) s += gCost(k, i); return s; }, 0), gSum = () => GNODEK.reduce((s, k) => s + gLv(k), 0), gLookOf = k => SV.glook[k] || 'base';
function gBuy(k) { // 花金幣練一級;不行的話說明原因
  const N = GNODE[k], l = gLv(k), c = gCost(k, l), no = s => { sfx('no'); toast(s, '#ff8a8a'); return false; };
  if (l >= N.max) return no('已經練到最高了'); if (!gOpen(k)) return no('要先把「' + GNODE[N.up].n + '」練到 ' + gNeed(N) + ' 級'); if (SV.coins < c) return no('金幣不夠');
  SV.coins -= c; SV.gtr[k] = l + 1; sfx('level'); saveGame(); return true;
}
function gRefund() { const c = gSpent(); SV.coins += c; SV.gtr = {}; saveGame(); sfx('coin'); return c; }
function cleanGiant(s, o, int, obj) { // 讀存檔:看不懂的格子和外觀就丟掉
  const a = obj(o.gtr), b = obj(o.glook); for (const k of GNODEK) { const v = int(a[k], 0, GNODE[k].max, 0); if (v) s.gtr[k] = v; }
  for (const k of GIANTK) if (typeof b[k] === 'string' && Object.prototype.hasOwnProperty.call(GLOOK, b[k])) s.glook[k] = b[k];
}
