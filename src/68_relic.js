// ---------- 寶物:打贏菁英怪三選一,只在這一場有效。每一個都會改變玩法,不是只加數字 ----------
const RSQ = (g, c) => rr(g, -34, -34, 68, 68, 12, c), feat = (g, c, d) => { g.beginPath(); g.moveTo(-20, 24); g.bezierCurveTo(-26, -6, -4, -28, 24, -26); g.bezierCurveTo(26, 0, 6, 18, -12, 18); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); ln(g, [-20, 24, 12, -14], d, 4); };
Object.assign(ART_I, {
  rl1: g => { RSQ(g, '#6a2a1c'); g.save(); g.translate(-5, -4); g.scale(0.86, 0.86); po(g, [-16, -28, 6, -28, 6, 2, 26, 8, 28, 20, -16, 20], '#e8a03a'); rr(g, -18, 18, 48, 7, 2, '#5a3a1c'); rr(g, -18, -30, 26, 9, 2, '#fff'); g.restore(); el(g, 17, -13, 11, 11, '#3a3450'); ln(g, [23, -22, 29, -28], '#d8c8a0', 3); el(g, 29, -28, 4, 4, '#ffd12e', 0); },
  rl2: g => { RSQ(g, '#1c4a3a'); g.lineCap = 'round'; for (const [c, w] of [[OUT, 13], ['#7ff0b0', 7]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-24, 22); g.bezierCurveTo(-24, -30, 22, -30, 18, 8); g.stroke(); } g.strokeStyle = OUT; po(g, [4, 4, 31, 4, 18, 25], '#fff'); },
  rl3: g => { RSQ(g, '#4a2a5a'); heart(g, 0, 3, 28, '#ff8ac0'); el(g, -12, -9, 6, 5, '#fff', 0); ln(g, [1, -14, -6, -2, 6, 5, -3, 22], '#fff', 4); },
  rl4: g => { RSQ(g, '#1c3f7a'); ln(g, [-26, -26, 0, 22], '#9fd0ff', 5); ln(g, [0, 22, 12, 4], '#9fd0ff', 5); rr(g, -32, 24, 64, 8, 2, '#8a93b0'); el(g, 14, -8, 16, 16, '#ff5a7a'); el(g, 9, -14, 5, 4, '#ffd0d8', 0); },
  rl5: g => { RSQ(g, '#2a2f6a'); rr(g, -5, -31, 10, 8, 2, '#ffd12e'); el(g, 0, 3, 26, 26, '#ffd12e'); el(g, 0, 3, 19, 19, '#fff', 0); ln(g, [0, 3, 0, -11], OUT, 5); ln(g, [0, 3, 10, 9], '#e0302f', 4); el(g, 0, 3, 3.4, 3.4, OUT, 0); },
  rl6: g => { RSQ(g, '#5a3a1c'); po(g, [-24, -20, 0, -29, 24, -20, 22, 8, 0, 29, -22, 8], '#4a9ae8'); el(g, 0, -1, 15, 15, '#ffd12e'); el(g, 0, -1, 9, 9, '#fff3a0', 0); rr(g, -2.5, -8, 5, 14, 0, '#d8981a', 0); },
  rl7: g => { RSQ(g, '#7a3a1c'); el(g, 0, 7, 24, 21, '#ffe14d'); po(g, [-6, 5, 6, 5, 0, 14], '#ff8a2a'); el(g, -10, 0, 3.6, 4.6, OUT, 0); el(g, 10, 0, 3.6, 4.6, OUT, 0); ln(g, [0, -14, 6, -24], '#d8c8a0', 4); po(g, [7, -34, 11, -27, 18, -26, 12, -21, 13, -14, 7, -19, 1, -15, 2, -22, -3, -27, 4, -27], '#ff5a2a', 0); el(g, 8, -24, 3, 3, '#fff', 0); },
  rl8: g => { RSQ(g, '#1c4a6a'); po(g, [-16, -28, 6, -28, 6, 0, 24, 6, 26, 16, -16, 16], '#e8f6ff'); rr(g, -18, -30, 26, 8, 2, '#5cb4ff'); ln(g, [-14, 16, -14, 24], '#c4d0e0', 4); ln(g, [18, 16, 18, 24], '#c4d0e0', 4); ln(g, [-22, 26, 28, 26, 32, 21], '#6fe0ff', 5); },
  rl9: g => { RSQ(g, '#24603a'); for (const [x, c] of [[-13, '#8affb0'], [9, '#ffffff']]) po(g, [x - 13, -24, x - 1, -24, x + 17, 0, x - 1, 24, x - 13, 24, x + 3, 0], c); },
  rl10: g => { RSQ(g, '#5a4a2a'); const P = []; for (let i = 0; i < 22; i++) { const a = i * TAU / 22, r = i % 2 ? 17 : 30; P.push(Math.cos(a) * r, Math.sin(a) * r); } po(g, P, '#c98a4a'); el(g, 0, 2, 15, 13, '#ffe0b0'); el(g, -6, 0, 2.8, 3.6, OUT, 0); el(g, 6, 0, 2.8, 3.6, OUT, 0); el(g, 0, 7, 3.6, 2.8, OUT, 0); },
  rl11: g => { RSQ(g, '#3a2a6a'); po(g, [-6, -18, 14, -18, 26, 28, -4, 28], '#1c1430'); el(g, 6, -18, 11, 12, '#1c1430'); po(g, [-20, -14, 0, -14, 12, 28, -28, 28], '#8a5ae8'); el(g, -10, -14, 13, 14, '#8a5ae8'); el(g, -10, -11, 8, 9, '#1c1430', 0); el(g, -13, -12, 2.4, 3.2, '#ffe14d', 0); el(g, -6, -12, 2.4, 3.2, '#ffe14d', 0); },
  rl12: g => { RSQ(g, '#6a4a10'); rr(g, -17, 6, 32, 22, 5, '#ffd12e'); for (let i = 0; i < 4; i++) rr(g, -17 + i * 8, -22 + (i === 0 || i === 3 ? 6 : 0), 8, 30, 4, '#ffe27a'); po(g, [15, 12, 27, -4, 31, 3, 18, 26], '#ffe27a'); rr(g, -19, 20, 36, 9, 2, '#e0302f'); },
  rl13: g => { RSQ(g, '#1c4a5a'); rr(g, -4, -20, 34, 12, 2, '#cdd6e6'); el(g, -8, 2, 20, 20, '#cdd6e6'); el(g, -8, 2, 11, 11, '#8a94b0', 0); el(g, -8, 0, 7, 8, '#eafff6', 0); el(g, -11, 0, 1.8, 2.6, OUT, 0); el(g, -5, 0, 1.8, 2.6, OUT, 0); ln(g, [24, -32, 28, -26], '#8affe0', 4); ln(g, [14, -33, 14, -27], '#8affe0', 4); },
  rl14: g => { RSQ(g, '#5a2a6a'); rr(g, -8, -29, 16, 14, 2, '#d8f0ff'); rr(g, -11, -32, 22, 7, 2, '#a5672b'); po(g, [-8, -16, 8, -16, 24, 18, 17, 28, -17, 28, -24, 18], '#d8f0ff'); po(g, [-15, 2, 15, 2, 22, 18, 16, 26, -16, 26, -22, 18], '#ff7ad0', 0); po(g, [-9, 8, 9, 8, 0, 21], '#fff', 0); },
  rl15: g => { RSQ(g, '#2a5a2a'); rr(g, -11, 0, 22, 28, 6, '#fff0d0'); g.beginPath(); g.moveTo(-30, 6); g.bezierCurveTo(-30, -38, 30, -38, 30, 6); g.closePath(); g.fillStyle = '#ff4a4a'; g.fill(); g.stroke(); for (const [x, y, r] of [[-15, -6, 6], [4, -18, 7], [18, -3, 5]]) el(g, x, y, r, r * 0.9, '#fff', 0); el(g, -4.5, 13, 2.4, 4, OUT, 0); el(g, 4.5, 13, 2.4, 4, OUT, 0); },
  rl16: g => { RSQ(g, '#2a3a5a'); ln(g, [-10, 30, -10, -8], '#c4d0e0', 6); el(g, -10, -13, 6.5, 6.5, '#ffd12e'); rr(g, -21, 25, 22, 7, 2, '#8a5a3a'); po(g, [14, -32, 26, -32, 18, -12, 28, -12, 4, 20, 10, -4, 1, -4], '#ffe14d'); },
  rl17: g => { RSQ(g, '#14593a'); ln(g, [-30, 30, 4, -2], '#e8b46a', 7); ln(g, [2, 0, 8, -6], '#fff', 7); el(g, 17, -14, 14, 14, '#fff'); el(g, 17, -14, 7, 7, '#e0302f', 0); },
  rl18: g => { RSQ(g, '#6a2a1c'); rr(g, -20, -16, 38, 32, 10, '#ff4a3a'); rr(g, -26, -2, 14, 18, 6, '#ff7a5a'); rr(g, -13, 16, 26, 11, 2, '#fff'); el(g, -6, -8, 7, 4, '#ffb0a0', 0); for (const [a, b, c, d] of [[22, -20, 30, -28], [25, -6, 33, -8], [16, -26, 18, -33]]) ln(g, [a, b, c, d], '#ffe14d', 4); },
  rl19: g => { RSQ(g, '#7a1c3a'); g.save(); g.rotate(-0.22); rr(g, -21, -21, 42, 42, 8, '#fff'); for (const [x, y] of [[-10, -11], [-10, 0], [-10, 11], [10, -11], [10, 0], [10, 11]]) el(g, x, y, 4.2, 4.2, '#e0302f', 0); g.restore(); },
  rl20: g => { RSQ(g, '#7a2a10'); feat(g, '#ff7a1e', '#ffe14d'); po(g, [8, -18, 20, -20, 12, -4, 0, 6], '#ffd84a', 0); },
  rl21: g => { RSQ(g, '#1c4a7a'); g.beginPath(); g.ellipse(0, 2, 30, 12, -0.5, 0, TAU); g.lineWidth = 4; g.strokeStyle = '#7fd8ff'; g.stroke(); g.lineWidth = 3; g.strokeStyle = OUT; po(g, [-16, -20, 0, -26, 16, -20, 15, 4, 0, 21, -15, 4], '#e8f0ff'); po(g, [0, -20, 10, -16, 9, 3, 0, 13], '#5cb4ff', 0); },
  rl22: g => { RSQ(g, '#6a1c4a'); for (const [x, y, a] of [[-13, 11, 0.75], [13, -11, 0.75]]) { g.save(); g.translate(x, y); g.rotate(-a); g.beginPath(); g.ellipse(0, 0, 17, 10, 0, 0, TAU); g.lineWidth = 12; g.strokeStyle = OUT; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ff9ad0'; g.stroke(); g.restore(); } g.lineWidth = 3; g.strokeStyle = OUT; heart(g, 0, 1, 11, '#ff4a7a'); },
  rl23: g => { RSQ(g, '#2a2440'); el(g, 0, 0, 25, 25, '#fff'); for (const [a, c] of [[0, '#ff7a2a'], [1, '#6fd0ff'], [2, '#ffe14d'], [3, '#8ff04a']]) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 22, a * TAU / 4 - 0.8, a * TAU / 4 + 0.77); g.closePath(); g.fillStyle = c; g.fill(); } el(g, 0, 0, 8, 8, '#fff'); el(g, -11, -12, 5, 4, '#fff', 0); },
  rl24: g => { RSQ(g, '#2a2a6a'); po(g, [0, -22, 20, 26, -20, 26], '#ff5a9a'); po(g, [-7, -4, 7, -4, 11, 6, -11, 6], '#ffe14d', 0); po(g, [-14, 14, 14, 14, 18, 23, -18, 23], '#6fe0ff', 0); el(g, 0, 26, 21, 5, '#ff9ac8'); star(g, 0, -24, 10, '#ffe14d'); el(g, -24, -14, 3, 3, '#6fe87a', 0); el(g, 24, -8, 3, 3, '#6fe0ff', 0); el(g, 22, -24, 3, 3, '#ff9ac8', 0); },
});
Object.assign(ART_B, {
  featb: [64, 28, g => { po(g, [-26, 0, -10, -9, 14, -9, 28, 0, 14, 9, -10, 9], '#fff'); po(g, [-22, 1, -8, -4, 12, -5, 22, 0, 8, 5, -8, 5], '#7ff0b0', 0); ln(g, [-30, 0, 20, 0], '#2f9a6a', 3); }],
  quill: [64, 18, g => { po(g, [-26, 0, -18, -5, 28, 0, -18, 5], '#e8c088'); po(g, [-22, -1, -14, -3, 14, -0.5], '#fff4dc', 0); po(g, [-29, 0, -20, -5, -14, 0, -20, 5], '#c98a4a'); }],
  chickb: [72, 78, g => { ln(g, [0, -20, 5, -30], '#d8c8a0', 4); el(g, 0, 6, 25, 23, '#ffe14d'); el(g, -8, -5, 10, 7, '#fff3a0', 0); po(g, [-24, 4, -34, 2, -26, 16], '#ffc42e'); po(g, [16, 4, 31, 8, 16, 13], '#ff8a2a'); el(g, 9, 0, 3.8, 5, OUT, 0); el(g, 10, -2, 1.5, 1.7, '#fff', 0); ln(g, [-8, 28, -8, 35, -2, 35], '#ff8a2a', 4); ln(g, [6, 28, 6, 35, 12, 35], '#ff8a2a', 4); }],
  icesg: [104, 40, g => { po(g, [-46, 0, -30, -7, 6, -9, 50, 0, 6, 9, -30, 7], '#35b45e'); po(g, [-34, -2, 6, -6, 44, -0.5], '#f0fff0', 0); po(g, [-34, 2, 6, 5, 40, 0.8], '#a8f0b4', 0); for (const s of [-1, 1]) po(g, [-22, s * 5, -40, s * 17, -30, s * 4], '#c8ffd0'); }],
  chfth: [34, 18, g => { po(g, [-14, 0, -4, -6, 12, -3, 14, 0, 4, 6, -8, 5], '#ffe55a'); ln(g, [-12, 1, 10, 0], '#fffdf0', 2); }],
  chegg: [56, 64, g => { el(g, 0, 4, 19, 24, '#fff4dc'); el(g, -6, -5, 6, 8, '#fff', 0); el(g, 7, 10, 4, 4, '#ffcf9a', 0); el(g, -8, 14, 3, 3, '#ffcf9a', 0); }],
  orbsh: [58, 66, g => { po(g, [-22, -24, 0, -30, 22, -24, 21, 4, 0, 29, -21, 4], '#e8f0ff'); po(g, [-15, -18, 0, -23, 15, -18, 14, 2, 0, 20, -14, 2], '#5cb4ff', 0); po(g, [0, -23, 15, -18, 14, 2, 0, 20], '#2f7ad0', 0); po(g, [-11, -15, -3, -18, -3, 4, -10, -3], '#c4e4ff', 0); }],
  ghwis: [58, 62, g => { po(g, [-20, 20, -21, -6, -12, -23, 0, -27, 12, -23, 21, -6, 20, 20, 12, 14, 6, 24, 0, 16, -7, 24, -13, 14], '#eafff6'); el(g, -9, -16, 6, 5, '#fff', 0); el(g, -3, -6, 3.6, 5.4, OUT, 0); el(g, 10, -6, 3.6, 5.4, OUT, 0); el(g, 4, 4, 4, 5, OUT, 0); el(g, -11, 3, 4, 2.6, '#7af0c4', 0); }],
  glfist: [60, 52, g => { rr(g, -20, -19, 40, 36, 12, '#ffcf2e'); rr(g, -26, -4, 15, 19, 7, '#ffe27a'); for (const y of [-9, 0, 9]) ln(g, [6, y, 19, y], '#c8861a', 3); el(g, -4, -12, 8, 4, '#fff3a0', 0); }],
});
ART_P.relic = [104, 70, g => { el(g, 0, -7, 46, 13, '#5a4a8a'); po(g, [-38, -10, -30, -30, 30, -30, 38, -10], '#7a68b4'); rr(g, -34, -38, 68, 11, 3, '#b7a6ea'); el(g, 0, -38, 30, 6, '#fff3b0', 0); for (const x of [-20, 0, 20]) po(g, [x - 5, -20, x, -26, x + 5, -20, x, -14], '#ffe14d', 0); }];
PROPS.relic = { solid: 1, r: 30, h: 128, lab: '寶物', verb: '選寶物', can: (o, p) => !(o.got && p && o.got[p.i]), use(p, o) { relicOpen(p, o); } };
// [名字, 圖示, 底色, 說明]。順序就是圖鑑的順序
const RELIC = {
  bombshoe: ['炸彈靴', 'rl1', '#7a3322', '衝刺經過的地方會留下炸彈'],
  feather: ['追蹤羽毛', 'rl2', '#22594a', '射出去的東西會自己轉彎找敵人;近戰和丟東西的角色,攻擊時會多飛一根羽毛'],
  glass: ['玻璃心', 'rl3', '#5a3570', '生命只剩一半,但每個技能都會再放一次'],
  rubber: ['彈力球', 'rl4', '#24508e', '射出去的東西飛得更遠,打到牆會彈回來,而且越彈越大'],
  clock: ['慢動作鐘', 'rl5', '#363c80', '放大招的時候,敵人和子彈都變成慢動作'],
  amulet: ['金幣護符', 'rl6', '#6e4824', '撿金幣會慢慢變成護身金幣,一枚可以幫你擋一次傷害'],
  chick: ['爆炸小雞', 'rl7', '#8a4422', '養一隻小雞,會自己衝去炸敵人,炸完再孵一隻'],
  icewalk: ['冰霜鞋', 'rl8', '#24587e', '走過的地方會結冰,敵人踩到會變慢,有時會凍住'],
  dash2: ['連跳靴', 'rl9', '#2c7046', '可以連續衝刺兩次'],
  urchin: ['刺蝟背包', 'rl10', '#6a5834', '被打到的時候,往四面八方射出尖刺'],
  cloak: ['影子斗篷', 'rl11', '#48367e', '多一個影子跟著你,你攻擊,它也跟著攻擊'],
  midas: ['黃金手套', 'rl12', '#7a581c', '打倒的敵人有時會炸成一堆金幣,還會炸傷旁邊的敵人'],
  whistle: ['幽靈哨子', 'rl13', '#24586a', '打倒的敵人有時會變成小幽靈,飛去撞別的敵人'],
  tiny: ['縮小藥水', 'rl14', '#6c367e', '變成小小的,跑得更快,子彈很難打到你'],
  mush: ['巨大蘑菇', 'rl15', '#346c34', '變得又大又壯,直接把小怪踩扁'],
  rod: ['避雷針', 'rl16', '#36486c', '站著不動的時候,雷會一直劈旁邊的敵人'],
  cue: ['撞球桿', 'rl17', '#1c6a46', '衝刺撞到敵人,會把他像撞球一樣撞飛,一路撞倒別人'],
  fist: ['蓄力手套', 'rl18', '#7a3424', '放完技能以後,下一次普通攻擊會打出一道巨大的衝擊波'],
  dice: ['命運骰子', 'rl19', '#8a2446', '放技能時會擲骰子,擲到六點就馬上可以再放一次'],
  phoenix: ['鳳凰羽毛', 'rl20', '#8a3418', '倒下的時候變成一團大火重新站起來(一場一次)'],
  orbsh: ['盾牌衛星', 'rl21', '#24588a', '兩面盾牌繞著你轉,擋掉子彈,還會把敵人撞開'],
  link: ['連心鎖', 'rl22', '#7c2658', '把靠近的敵人鎖在一起,打一隻,旁邊的也會痛'],
  prism: ['元素寶珠', 'rl23', '#383052', '普通攻擊輪流變成火、冰、雷、毒,可以自己引發屬性反應'],
  party: ['煙火帽', 'rl24', '#363682', '升級的時候,對全場敵人放煙火'],
}, RELK = Object.keys(RELIC), RLMAX = 8;
// 放在一起特別好玩的組合:選的時候會提示,也比較容易出現
const RLS = [['bombshoe', 'dash2'], ['cue', 'dash2'], ['bombshoe', 'cue'], ['feather', 'rubber'], ['amulet', 'midas'], ['whistle', 'midas'], ['icewalk', 'prism'], ['glass', 'phoenix'], ['glass', 'amulet'], ['glass', 'dice'], ['mush', 'urchin'], ['fist', 'dice'], ['link', 'party'], ['cloak', 'prism'], ['tiny', 'orbsh'], ['clock', 'rod'], ['chick', 'link'], ['tiny', 'glass']];
const rlMate = (p, k) => { for (const [a, b] of RLS) { if (a === k && p.rl[b]) return b; if (b === k && p.rl[a]) return a; } return null; };
const rlShot = p => /^(shot|drive|wicon|books|gems|pxls|pearl|twin|scut|dwave|boom)$/.test(p.W.pat) || !!p.W.also && /^(shot|drive)$/.test(p.W.also.pat);
const rlCan = (p, k) => !p.rl[k] && !(k === 'rubber' && !rlShot(p)) && !(k === 'tiny' && p.rl.mush) && !(k === 'mush' && p.rl.tiny), rlN = p => Object.keys(p.rl).length;
const rlZ = p => p.rl.tiny ? 0.66 : p.rl.mush ? 1.4 : 1; // 人物畫多大
function rlPick(p, n = 3) { const L = RELK.filter(k => rlCan(p, k)), out = []; while (out.length < n && L.length) { const k = weighted(L, q => rlMate(p, q) ? 2.4 : 1); out.push(k); L.splice(L.indexOf(k), 1); } return out; }
function relicOpen(p, o) { o.ch = o.ch || {}; if (!o.ch[p.i]) o.ch[p.i] = rlPick(p, o.cn || 3); if (!o.ch[p.i].length || rlN(p) >= RLMAX) { (o.got = o.got || {})[p.i] = 1; relicLeft(o); num(p.x, p.y - 90, '寶物已經拿滿了', '#ffe14d', 1); return; } openUI('relic', { o, p }); }
function relicTake(p, o, i) { // i:選第幾個
  const k = o.ch && o.ch[p.i] && o.ch[p.i][i]; if (!k || o.got && o.got[p.i]) return; (o.got = o.got || {})[p.i] = 1; relicGive(p, k); if (o.fn) o.fn(p); relicLeft(o);
}
function relicLeft(o) { if (G.players.every(q => o.got && o.got[q.i] || !rlOne(q))) { o.lab = ''; rmProp(o); pfx('poof', o.x, o.y - 20); } }
function relicGive(p, k) {
  p.rl[k] = 1; p.r = p.rl.tiny ? 10 : p.rl.mush ? 18 : 14; asP(p, () => { recalc(p); SV.rls[k] = 1; }); needFx();
  sfx('legend'); vfx(() => { shok(p.x, p.y + 4, 120, ['#fff', '#ffe14d', '#ff9a2a'], 0.4, 14); fxAdd({ k: 'rlget', p, x: p.x, y: p.y, i: RELIC[k][1], T: 1.3 }); }); toast('得到寶物「' + RELIC[k][0] + '」!', '#ffe14d', 4);
}
FX3.rlget = (f, k) => { const t = f.T - f.t, u = Math.min(1, t * 6), y = f.p.y - 70 - 46 * ease_(Math.min(1, t * 2.4)); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * 1.4, r = 54 * u * (i % 2 ? 1 : 0.8); X.globalAlpha = Math.min(1, k * 2.5); pel(f.p.x + Math.cos(a) * r, y + Math.sin(a) * r, 5, 5, i % 2 ? '#fff6c4' : '#ffe14d'); } X.globalAlpha = Math.min(1, k * 4); ds(icon(f.i), f.p.x, y, 1.05 * (0.3 + 0.7 * u) * (1 + 0.25 * Math.sin(Math.min(1, t * 4) * Math.PI))); X.globalAlpha = 1; };
// 什麼時候給:菁英房一定有;其他房間打贏菁英怪、而且隔了兩間以上也會有(怪物塔隔四層)。每個人最多 8 個
const rlOne = p => rlN(p) < RLMAX && RELK.some(k => rlCan(p, k)), rlOk = () => G.players.some(rlOne);
function rlGone(me) { // 有人離開:剩下的人都拿過的寶物台收起來。me:只剩自己時原本是第幾個人(記錄要跟著換成第一個)
  for (const o of G.props.slice()) { if (me > 0) for (const k of ['got', 'ch', 'sp']) if (o[k] && o.k !== 'cage') o[k] = { 0: o[k][me] }; if (o.k === 'relic') relicLeft(o); if (o.k === 'ev_wheel' && o.sp && !(o.spT > G.t) && G.players.every(q => o.sp[q.i])) o.used = 1; }
}
function relicAt(x, y, o) { const q = addProp('relic', x, y, o); vfx(() => { shok(x, y, 130, ['#fff', '#ffe14d', '#ff9a2a'], 0.45, 16); spk5(x, y - 50, 110, 'gold'); }); pfx('sbirth', x, y); sfx('item'); return q; }
function relicRoom(r) {
  const R = G.run, k = R.elK; R.elK = 0; R.rlW = (R.rlW == null ? 1 : R.rlW) + 1; if (!(r.type === 'elite' || k && R.rlW >= (R.tower ? 4 : 3)) || !rlOk()) return; R.rlW = 0; let x = r.cx, y = r.cy - 104; if (r.type !== 'elite' || solidPx(x, y) || solidPx(x - 40, y) || solidPx(x + 40, y)) { const q = freeSpot(r, 170); x = q.x; y = q.y; }
  later(0.8, () => { if (!G.map.rooms.includes(r)) { R.rlW = 9; return; } relicAt(x, y); toast('打倒菁英怪!去選一個寶物', '#ffe14d', 5); });
}
function relicEndless(e) { const R = G.run; if (R.t - (R.rlT || 0) < 80 || !rlOk() || G.props.some(o => o.k === 'relic')) return; R.rlT = R.t; const q = freeSpot(G.room, 150); relicAt(q.x, q.y); toast('打倒菁英怪!去選一個寶物', '#ffe14d', 5); }
function rlProp(o) { const b = Math.sin(o.t * 3) * 5, g = Math.min(1, (o.a0 = (o.a0 || 0) + 0.04)); fxDraw('beam5', o.x, o.y - 26, o.t, 0.9); X.globalAlpha = 1; for (let i = 0; i < 5; i++) { const a = o.t * 1.5 + i * TAU / 5; pel(o.x + Math.cos(a) * 36, o.y - 74 + b + Math.sin(a) * 13, 4, 4, i % 2 ? '#fff' : '#ffe14d'); } ds(icon('gift'), o.x, o.y - 76 + b, 0.94 * g); }
// ---------- 每一個寶物的效果 ----------
const slowAll = T => { G.fsT = Math.max(G.fsT || 0, G.t + T); }, foeSlow = () => G.fsT > G.t ? 0.32 : 1; // 只有敵人和敵人的子彈變慢,隊友不受影響
const rlHit = (x, y, r, d, p, o) => eachNear(x, y - 8, r, e => { hitEnemy(e, d, p, Object.assign({ np: 1, a: Math.atan2(e.y - y, e.x - x) }, o)); });
function rlTick(p, dt) { // 每一格:跟著人走的東西
  const L = p.rl; p.rlA = 0; for (const k in L) { p.rlA = 1; break; } if (!p.rlA || p.down || p.rz > 0) return; const A = p.s.atk, big = p.tf || p.gi;
  if (L.dash2 && p.d2T > 0 && (p.d2T -= dt) <= 0) p.d2 = 0;
  if (!big && p.dashT > 0) {
    if (L.bombshoe && (p.bmT = (p.bmT || 0) - dt) <= 0) { p.bmT = 0.075; const x = p.x, y = p.y; lob(x, y - 8, x, y, 0.5, 'tnt', () => explode(x, y, 86, A * 2.4, p), 22, 0.8); }
    if (L.cue) eachNear(p.x, p.y - 12, 34 * rlZ(p), e => { if (!hitGap(e, 'cueT', p, 0.5)) rlCue(e, Math.atan2(p.dy, p.dx), p); });
  } else p.bmT = 0;
  if (big) return;
  if (L.mush) eachNear(p.x, p.y - 4, 40, e => { if (rlSmall(e) && !hitGap(e, 'msT', p, 0.45)) { hitEnemy(e, A * 2.6, p, { np: 1, a: angTo(p, e), kb: 260 }); sfx('h_heavy', e.x); vfx(() => shok(e.x, e.y + 4, 46, ['#fff', '#ffe0a0', '#c98a4a'], 0.24, 8)); } });
  if (L.orbsh) { p.obA = (p.obA || 0) + dt * 3; for (const s of [0, Math.PI]) { const x = p.x + Math.cos(p.obA + s) * 74, y = p.y - 20 + Math.sin(p.obA + s) * 52; eachNear(x, y, 22, e => { if (!hitGap(e, 'obT', p, 0.4)) { hitEnemy(e, A * 1.1, p, { np: 1, a: angTo(p, e), kb: 430 }); } }); for (const b of G.es) if (!b.big && b.life > 0 && Math.hypot(b.x - x, b.y - y) < 27) { b.life = 0; sfx('h_metal', x); vfx(() => spk5(b.x, b.y, 34, 'ice', 0.2)); } } }
  if (L.icewalk) { const Z = p.ice || (p.ice = []), q = Z[Z.length - 1]; if (p.air <= 0 && (!q || Math.hypot(p.x - q.x, p.y - q.y) > 34)) Z.push({ x: p.x, y: p.y, t: 0 }); for (const z of Z) z.t += dt; while (Z.length && Z[0].t > 2.6) Z.shift(); if ((p.icT = (p.icT || 0) - dt) <= 0) { p.icT = 0.3; const S = new Set(); for (const z of Z) if (z.t < 2.4) eachNear(z.x, z.y - 6, 26, e => { if (S.has(e) || e.fly && !e.boss) return; S.add(e); hitEnemy(e, A * 0.4, p, { np: 1, nc: 1, el: 'ice' }); e.slowT = Math.max(e.slowT || 0, 0.7); if (chance(0.08)) freeze(e, 0.9); }); } }
  if (L.rod) { if (p.mx || p.my || p.dashT > 0 || p.air > 0) p.rdT = -0.45; else if ((p.rdT = (p.rdT ?? -0.45) + dt) > 0.4) { p.rdT = 0; const l = foeL(e => dist(e, p) < 430); if (l.length) { const e = pick(l); skyZap(e, p, A * 2.1, 64); vfx(() => fxAdd({ k: 'zap', x: p.x, y: p.y - 66, P: jagP(p.x, p.y - 66, p.x + rand(-26, 26), p.y - 104), T: 0.16 })); } } }
  if (L.chick) rlChick(p, dt, A);
  if (L.cloak) { const H = p.shH || (p.shH = []), s = p.shd || (p.shd = { x: p.x, y: p.y, face: p.face, walk: 0, aim: 0, tT: 0 }); if (s.swT > 0) s.swT -= dt; H.push(p.x, p.y); while (H.length > 2 * Math.round(0.3 / Math.max(dt, 0.001)) && H.length > 4) H.splice(0, 2); if (s.tT > 0) s.tT -= dt; else { const tx = H[0] - p.face * 46, ty = H[1] + 14, d = Math.hypot(tx - s.x, ty - s.y); if (d > 420) { s.x = tx; s.y = ty; } else if (d > 5) { const v = Math.min(d, (d * 6 + 60) * dt); s.x += (tx - s.x) / d * v; s.y += (ty - s.y) / d * v; s.walk += dt * 10; if (Math.abs(tx - s.x) > 4) s.face = tx > s.x ? 1 : -1; } else { s.walk = 0; s.face = p.face; } } s.aim = p.aim; }
}
Object.assign(TAIL, { icesg: ['#fff', '#6fd89a'], quill: 0, chfth: 0 }); PUFP.chick = ['#fffdf0', '#fff6b8', '#ffe55a', '#f7bd2e', '#c07f16'];
const chickPop = (x, y, r) => { sfx('b_bomb', x); sfx('x_hen', x); vfx(() => { spk5(x, y - 18, r * 1.15, 'gold'); puff6(x, y - 10, r, 'chick', 0.8, { up: 0.25, hd: 0.4 }); shok(x, y, r * 1.15, ['#fff', '#ffe14d', '#ff9a2a'], 0.34, 16); for (let i = 0; i < 9; i++) fxAdd({ k: 'fth', x, y: y - 20, a: i * TAU / 9 + rand(-0.3, 0.3), r: r * rand(0.7, 1.35), s: rand(0, 9), T: rand(0.8, 1.25) }); }); };
FX3.fth = (f, k) => { const t = f.T - f.t, u = 1 - pw(1 - t / f.T, 3), x = f.x + Math.cos(f.a) * f.r * u + Math.sin(t * 7 + f.s) * 9 * u, y = f.y + Math.sin(f.a) * f.r * u * 0.6 - 34 * u + 60 * pw(t / f.T, 2); X.globalAlpha = Math.min(1, k * 4); ds(bspr('chfth'), x, y, 0.9, 0.9, Math.sin(t * 7 + f.s) * 0.9 + f.a || 0.001); X.globalAlpha = 1; }; // 羽毛慢慢飄下來
const rlSmall = e => !e.boss && !e.elite && !e.heavy && !e.still && !(e.z > 40);
const rlSafe = (e, p) => p.rl.mush && rlSmall(e); // 變大的人踩小怪,不會被小怪撞傷
function rlChick(p, dt, A) { // 小雞:0 跟著走、1 衝過去、2 變成蛋
  const c = p.chk || (p.chk = { x: p.x - 40, y: p.y + 10, st: 2, t: 0.8, w: 0, face: 1 }); c.t -= dt;
  if (c.st === 2) { const d = dist(c, p); if (d > 60) { c.x += (p.x - p.face * 40 - c.x) * Math.min(1, dt * 7); c.y += (p.y + 12 - c.y) * Math.min(1, dt * 7); } if (c.t <= 0) { c.st = 0; c.t = 0.5; sfx('bounce', c.x); burst(c.x, c.y - 14, 8, ['#fff4dc', '#fff'], 170, 7, 0.4, 0, 300); } return; }
  let tx = p.x - p.face * 44, ty = p.y + 12, v = 260; if (c.st === 0 && c.t <= 0) { const e = seeFoe(p.x, p.y - 20, 360); if (e) { c.st = 1; c.t = 2.4; c.tg = e; sfx('x_hen', c.x); } }
  if (c.st === 1) { if (!c.tg || c.tg.dead) c.tg = seeFoe(c.x, c.y - 10, 300); if (!c.tg) { c.st = 0; c.t = 0.3; } else { tx = c.tg.x; ty = c.tg.y; v = 440; if (Math.hypot(tx - c.x, ty - c.y) < c.tg.r + 18 || c.t <= 0) { const x = c.x, y = c.y; chickPop(x, y, 128); rlHit(x, y, 126, A * 5, p, { kb: 420 }); hitProps(x, y, 90, p); shake(4); c.st = 2; c.t = 2.1; c.tg = null; c.x = p.x - p.face * 40; c.y = p.y + 12; return; } } }
  const d = Math.hypot(tx - c.x, ty - c.y); if (d > 500) { c.x = tx; c.y = ty; } else if (d > 8) { const q = Math.min(d, v * dt); c.x += (tx - c.x) / d * q; c.y += (ty - c.y) / d * q; c.w += dt * v / 24; if (Math.abs(tx - c.x) > 4) c.face = tx > c.x ? 1 : -1; } else c.w = 0;
}
function rlCue(e, a, p) { // 像撞球一樣一路撞過去,碰到牆會彈
  const A = p.s.atk; sfx('b_smack', e.x); vfx(() => { spk5(e.x, e.y - e.h * 0.4, 70, 'gold', 0.22); }); hitEnemy(e, A * 2.4, p, { np: 1, a, kb: 0 }); if (e.boss || e.still) return; const S = new Set([e]), T = e.heavy || e.elite ? 0.32 : 0.62; let vx = Math.cos(a), vy = Math.sin(a); hitstop(0.03, 0.05);
  zone({ x: e.x, y: e.y, r: 0, T, k: 'cue', p, big: 300, up(z, h, dt) { if (e.dead) { z.cut = 1; return; } const v = 780 * (1 - 0.65 * z.t / T) * (e.heavy || e.elite ? 0.6 : 1) * dt, r = Math.min(e.r, 22), x0 = e.x, y0 = e.y; e.stunT = Math.max(e.stunT || 0, 0.12); e.kx = e.ky = 0; moveEnt(e, vx * v, vy * v, r, 1); if (Math.abs(vx) > 0.2 && Math.abs(e.x - x0) < Math.abs(vx * v) * 0.4) { vx *= -1; sfx('bounce', e.x); } if (Math.abs(vy) > 0.2 && Math.abs(e.y - y0) < Math.abs(vy * v) * 0.4) { vy *= -1; sfx('bounce', e.x); } z.x = e.x; z.y = e.y; if (c60(0.6)) part(e.x + rand(-8, 8), e.y - 8, -vx * 60, -vy * 60, 0.35, 9, pick(['#fff', '#e8dcc4']));
    eachNear(e.x, e.y - 10, e.r + 14, q => { if (S.has(q)) return; S.add(q); hitEnemy(q, A * 2, p, { np: 1, a: Math.atan2(q.y - e.y, q.x - e.x), kb: 620 }); sfx('b_smack', q.x); vfx(() => spk5(q.x, q.y - q.h * 0.4, 54, 'gold', 0.2)); }); }, dr() { } });
}
function rlDash(p) { // 按下衝刺的時候叫一次。連跳靴:第一次衝完馬上可以再衝一次
  if (!p.rl.dash2) return; if (p.d2) { p.d2 = 0; p.d2T = 0; } else { p.d2 = 1; p.d2T = p.dashCd; p.dashCd = 0.21; }
}
function rlShoot(p, b) { // 射出去的東西
  const L = p.rl; if (!p.rlA || b.tk || b.nrl) return;
  if (L.rubber && !b.boom && b.r < 60) { b.wb = 3; b.life *= 1.7; b.L0 *= 1.7; }
  if (L.feather && !b.home && !b.boom && !b.dr) { b.home = 4.2; b.hr = 300; }
}
function rlWall(b, mx, my) { b.wb--; b.x -= mx; b.y -= my; if (solidPx(b.x + mx, b.y + 12)) b.vx *= -1; else b.vy *= -1; if (b.wb < 2 || b.sc < 1.6) { b.sc *= 1.18; b.r *= 1.18; b.d *= 1.25; } b.hit = []; b.life += 0.35; if (!b.spin) b.rot = Math.atan2(b.vy, b.vx); sfx('bounce', b.x); vfx(() => spk5(b.x, b.y, 30, 'gold', 0.18)); }
let SXQ = 1; // 影子攻擊的聲音小聲一點
function rlAtk(p, W, tx, ty, mul) { // 每一次普通攻擊
  const L = p.rl, a = Math.atan2(ty - p.y + 22, tx - p.x), A = p.s.atk; if (!p.rlA) return;
  if (L.prism) p.prN = ((p.prN || 0) + 1) % 4;
  if (L.feather && !rlShot(p) && !(p.ftT > G.t)) { p.ftT = G.t + 0.34; shoot(p, p.x, p.y - 26, a + rand(-0.9, 0.9), 520, { d: A * 1.05, sp: 'featb', r: 10, sc: 0.8, life: 1.5, home: 6, hr: 420, pierce: 1, tc: ['#ffffff', '#2fae74', '#9cf5c0'], nrl: 1 }); }
  if (L.fist && p.fsC) { p.fsC = 0; p.fsN = G.t + 1.5; sfx('b_smack', p.x); sfx('w_rocket', p.x); shoot(p, p.x + Math.cos(a) * 30, p.y - 20 + Math.sin(a) * 24, a, 640, { d: A * 3.4, sp: 'glfist', r: 58, life: 0.72, pierce: 99, kb: 460, dr: drawFistW, tk: noTk, nrl: 1 }); }
  if (L.cloak && p.shd) later(0.16, () => { const s = p.shd; if (p.down || !s || !p.rl.cloak) return; if (W.k === '近戰') { const r = W.r * 0.5, q = freeAt(s, tx + Math.cos(a) * r, ty + 18 + Math.sin(a) * r); vfx(() => { burst(s.x, s.y - 18, 5, ['#8a5ae8', '#4a2a8a'], 120, 9, 0.35); burst(q.x, q.y - 18, 5, ['#8a5ae8', '#c0a0ff'], 120, 9, 0.35); }); s.x = q.x; s.y = q.y; s.tT = 0.3; } s.face = tx > s.x ? 1 : -1; s.aim = Math.atan2(ty - s.y + 22, tx - s.x); SXQ = 0.4; fire(p, W, s, tx, ty, mul * 0.4); SXQ = 1; });
}
const noTk = () => { };
function drawFistW(b) { // 一道往前衝的月牙
  const t = b.L0 - b.life, g = Math.min(1, t * 9), k = Math.min(1, b.life * 6), c = Math.cos(b.a), s = Math.sin(b.a), at = (u, v) => [b.x + (c * u - s * v) * g, b.y + (s * u + c * v) * g];
  wbuf(1, () => { for (const [R, w, col] of [[76, 38, '#ff7a1e'], [72, 27, '#ffc42e'], [67, 13, '#fff6c4']]) { const O = [], N = 14; for (let i = 0; i <= N; i++) { const q = (i / N - 0.5) * 2.5; O.push(...at(Math.cos(q) * R - R * 0.5, Math.sin(q) * R)); } for (let i = N; i >= 0; i--) { const q = (i / N - 0.5) * 2.5, h = w * (1 - pw(i / N * 2 - 1, 2)) * k; O.push(...at(Math.cos(q) * R - R * 0.5 - h, Math.sin(q) * R)); } hardPoly(O, col, 1); } });
  ds(bspr('glfist'), b.x - c * 8, b.y - s * 8, 1.3 * g, 1.3 * g * (c < 0 ? -1 : 1), b.a || 0.001); if (D60) for (let i = 0; i < 2; i++) { const v = rand(-50, 50); part(b.x - c * 26 - s * v, b.y - s * 26 + c * v, -c * 90, -s * 90, 0.3, 9, pick(['#ffc42e', '#fff6c4', '#ff7a1e'])); }
}
function rlCast(p, k, t, cd) { // 自動放技能:玻璃心再放一次、骰子馬上好。t:本來要等多久
  const L = p.rl; if (!p.rlA) return t; if (L.dice && cd >= 1.3 && chance(0.19)) { t = Math.min(t, 0.25); rlDice(p); }
  if (L.glass) { const g = p.rg || (p.rg = {}); if (g[k]) g[k] = 0; else { g[k] = 1; t = Math.min(t, clamp(cd * 0.22, 0.08, 0.42)); } } return t;
}
function rlDice(p) { if (p.dcF > G.t) return; p.dcF = G.t + 0.8; sfx('q_dice', p.x); fxAdd({ k: 'rldice', p, x: p.x, y: p.y, T: 0.85 }); }
FX3.rldice = (f, k) => { const t = f.T - f.t, u = Math.min(1, t / 0.42), y = f.p.y - 84 - Math.abs(Math.sin(u * Math.PI * 1.5)) * 40 * (1 - u * 0.6), n = u < 1 ? 1 + Math.floor(t * 26) % 6 : 6; X.globalAlpha = Math.min(1, k * 5); if (u >= 1) for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 26 + 34 * clamp((t - 0.42) * 6, 0, 1); pel(f.p.x + Math.cos(a) * r, y + Math.sin(a) * r, 5 * k * 2, 5 * k * 2, i % 2 ? '#fff6c4' : '#ffe14d'); } ds(bspr('die' + n), f.p.x + (1 - u) * 26, y, u < 1 ? 0.5 : 0.5 + 0.2 * Math.sin(clamp((t - 0.42) * 6, 0, 1) * Math.PI), undefined, u < 1 ? t * 14 : 0.001); X.globalAlpha = 1; };
function rlOnCast(p) { if (p.rl.fist && !p.fsC && !(p.fsN > G.t)) p.fsC = 1; }
function rlUlt(p) { if (!p.rl.clock) return; slowAll(3.4); sfx('k_tstop', p.x); vfx(() => { shok(p.x, p.y, 420, ['#fff', '#8fb4ff', '#4a5ae0'], 0.6, 22); }); pfx('tstop', p.x, p.y - 20, 1.5); }
function rlCoin(p) { if (!p.rl.amulet || (p.am || 0) > 2) return; if ((p.amN = (p.amN || 0) + 1) >= 10) { p.amN = 0; p.am = (p.am || 0) + 1; sfx('y5coi', p.x); vfx(() => spk5(p.x, p.y - 30, 60, 'gold')); } }
function rlBlock(p) { // 護身金幣:擋掉一次
  if (!(p.am > 0) || !p.rl.amulet) return false; p.am--; p.inv = 0.8 * (1 + p.s.invt / 100); p.dgT = 3; sfx('y5coi', p.x); vfx(() => { spk5(p.x, p.y - 26, 90, 'gold'); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; part(p.x, p.y - 26, Math.cos(a) * 260, Math.sin(a) * 200 - 80, 0.5, 9, i % 2 ? '#ffe14d' : '#fff6c4', 0, 500); } }); return true;
}
function rlHurt(p) { if (!p.rl.urchin || p.uqT > G.t) return; p.uqT = G.t + 0.5; sfx('k_spike', p.x); vfx(() => shok(p.x, p.y - 10, 90, ['#fff', '#e8c088', '#8a5a2c'], 0.25, 10)); for (let i = 0; i < 16; i++) shoot(p, p.x, p.y - 20, i * TAU / 16, 620, { d: p.s.atk * 2, sp: 'quill', sc: 1.15, r: 10, life: 0.5, pierce: 3, kb: 200, nrl: 1, tc: ['#fff4dc', '#b07a3c'] }); }
function rlDown(p) { // 鳳凰羽毛:快倒下時變成一團火站起來。用過的羽毛還留著,但變灰
  if (p.rl.phoenix !== 1) return false; p.rl.phoenix = 2; p.hp = p.s.hp * 0.5; p.inv = 3; G.hit = 0; sfx('q_phoe', p.x); drama(p); shake(12); popX(p.x, p.y, 230, 'fire'); craterAt(p.x, p.y, 90, 1.4); fxAdd({ k: 'rlphx', p, x: p.x, y: p.y, T: 1.5 }); rlHit(p.x, p.y, 270, p.s.atk * 9, p, { kb: 620, el: 'fire' }); for (const b of G.es) if (Math.hypot(b.x - p.x, b.y - p.y) < 420) b.life = 0; toast('鳳凰羽毛讓你重新站起來了!', '#ffb53d', 4); return true;
}
FX3.rlphx = (f, k) => { const t = f.T - f.t, u = ease_(Math.min(1, t / 0.5)), y = f.p.y - 40 - 90 * u - 40 * Math.max(0, t - 0.5), z = 0.5 + 0.75 * u; if (D60 && k > 0.2) for (let i = 0; i < 3; i++) part(f.p.x + rand(-90, 90) * u, y + rand(-20, 50), rand(-40, 40), -rand(60, 190), rand(0.35, 0.7), rand(8, 13), pick(['#ff7a1e', '#ffc42e', '#fff6c4', '#ff4a2a'])); X.globalAlpha = Math.min(1, k * 3); ds(bspr('phx' + [0, 1, 2, 1][Math.floor(t * 9) % 4]), f.p.x, y, z); X.globalAlpha = 1; };
function rlKill(e, p) {
  const L = p.rl; if (!p.rlA || e.quiet || e.still) return; const x = e.x, y = e.y;
  if (L.midas && chance(e.elite ? 1 : 0.13)) { goldPop(x, y - 8, e.elite ? 130 : 88); sfx('y5coi', x); for (let i = e.elite ? 5 : 2; i > 0; i--) drop('coin', x, y); later(0.03, () => rlHit(x, y, e.elite ? 150 : 100, p.s.atk * 2, p, { kb: 280 })); }
  if (L.whistle && chance(0.3) && G.shots.reduce((n, b) => n + (b.sp === 'ghwis' && b.p === p ? 1 : 0), 0) < 9) { const a = rand(0, TAU); later(0.12, () => shoot(p, x, y - 20, a, 300, { d: p.s.atk * 2.2, sp: 'ghwis', up: 1, r: 13, sc: 0.8, life: 3, home: 5, hr: 520, kb: 160, nrl: 1, tc: ['#ffffff', '#2fb088', '#9cf5d8'] })); if (!(p.whT2 > G.t)) { p.whT2 = G.t + 0.5; sfx('k_spok', x); } }
}
const goldPop = (x, y, r) => vfx(() => { spk5(x, y, r, 'gold'); shok(x, y + 14, r * 1.2, ['#fff', '#ffe14d', '#ff9a2a'], 0.4, 14); for (let i = 0, n = Q === FXL[0] ? 10 : 24; i < n; i++) { const a = rand(0, TAU), v = rand(0.6, 2.6) * r; part(x, y, Math.cos(a) * v, Math.sin(a) * v * 0.5 - rand(200, 420), rand(0.5, 0.95), rand(6, 11), pick(['#fff6c4', '#ffe14d', '#ffd12e', '#f0a21c', '#fff']), 0, 760); } });
function rlLink(e, d, p) { // 打一隻,旁邊最近的兩隻也會痛
  if (hitGap(e, 'lkT', p, 0.14)) return; const L = []; eachNear(e.x, e.y - 12, 180, q => { if (q !== e && !q.dead) L.push([pw(q.x - e.x, 2) + pw(q.y - e.y, 2), q]); }); L.sort((a, b) => a[0] - b[0]); for (const [, q] of L.slice(0, 2)) { fxAdd({ k: 'rllink', x: e.x, y: e.y, a: e, b: q, T: 0.3 }); hitEnemy(q, d * 0.4, p, { np: 1, nc: 1, raw: 1, lk: 1 }); }
}
FX3.rllink = (f, k) => { const x0 = f.a.x, y0 = f.a.y - f.a.h * 0.4, x1 = f.b.x, y1 = f.b.y - f.b.h * 0.4, D = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(D / 17)), sg = Math.sin(k * 9) * 5; X.globalAlpha = Math.min(1, k * 3); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (12 + sg); pel(x, y, i % 2 ? 8.5 : 5.5, i % 2 ? 5.5 : 7.5, OUT); pel(x, y, i % 2 ? 6 : 3.4, i % 2 ? 3.4 : 5, '#ff9ad0'); pel(x, y, i % 2 ? 2.6 : 1.4, i % 2 ? 1.4 : 2.4, '#fff0f8'); } X.globalAlpha = 1; };
const PRSM = ['fire', 'ice', 'thunder', 'poison'], PRSC = ['#ff7a2a', '#6fd0ff', '#ffe14d', '#8ff04a'];
function rlLevel() { for (const p of G.players) if (p.rl.party && !p.down) { const L = G.en.filter(e => !e.dead && !e.under && dist(e, p) < 760).sort((a, b) => dist(a, p) - dist(b, p)).slice(0, 12); while (L.length < 5) L.push({ x: p.x + rand(-230, 230), y: p.y + rand(-170, 170) }); L.forEach((e, i) => later(0.1 + i * 0.07, () => { if (!p.down) bloomAt(p, e.x, e.y, 104, p.s.atk * 3.2, i); })); } }
// ---------- 畫出來 ----------
const RLD = DRAW.push((o, sh) => { // 影子、小雞(跟怪物一起照前後順序畫)
  const p = o.p; if (o.k) { const s = p.shd; X.globalAlpha = 0.5; ds(sh, s.x, s.y, 0.9); X.globalAlpha = 0.78; const f = s.walk ? 1 + Math.floor(s.walk) % 4 : 0; ds(tinted('sh' + p.h + f, heroSpr(p.h, f), '#4a2a9a', 0.72), s.x, s.y, s.face * 0.96, 0.96); drawHeld(s, p.wid, s.x, s.y - 20, 0.7); X.globalAlpha = 1; return; }
  const c = p.chk; ds(sh, c.x, c.y, c.st === 2 ? 0.5 : 0.66); if (c.st === 2) { const g = clamp((2.1 - c.t) * 3, 0.05, 1), j = c.t < 0.7 ? Math.sin(G.t * 40) * 2.4 : 0; ds(bspr('chegg'), c.x + j, c.y - 17 * g, 0.72 * g); return; } const h = c.w ? Math.abs(Math.sin(c.w * 2.4)) * (c.st ? 10 : 6) : 0, r = c.st && Math.sin(G.t * 30) > 0; ds(r ? tinted('chkr', bspr('chickb'), '#ff3a1e', 0.55) : bspr('chickb'), c.x, c.y - 24 - h, 0.78 * c.face, 0.78, c.w ? Math.sin(c.w * 2.4) * 0.12 || 0.001 : 0.001); if (D60 && c.st && chance(0.7)) part(c.x + c.face * 4, c.y - 52 - h, rand(-30, 30), -60, 0.25, 7, pick(['#ffe14d', '#ff7a1e']));
}) - 1;
function rlEnts(D) { if (G.play) { playEnts(D); return; } for (const p of G.players) { if (!p.rlA || p.down || p.rz > 0 || p.tf || p.gi) continue; if (p.rl.cloak && p.shd) D.push([p.shd.y, RLD, { p, k: 1 }]); if (p.rl.chick && p.chk) D.push([p.chk.y, RLD, { p, k: 0 }]); } }
const WRLG = {}; const icePg = (x, y, r, h) => { const P = []; for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + h * 6, q = r * (0.78 + 0.34 * hash(i, Math.round(h * 97))); P.push(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.6); } return P; };
function rlGround() { // 冰:一片一片有稜有角的薄冰,連成一條
  for (const p of G.players) { const Z = p.rlA && p.rl.icewalk && p.ice; if (!Z || !Z.length) continue; const S = Z.map(z => { const g = Math.min(1, z.t * 7) * clamp((2.6 - z.t) * 1.8, 0, 1), h = hash(Math.round(z.x), Math.round(z.y)); return [z.x + (h - 0.5) * 8, z.y + 2, (29 + h * 8) * g, h]; }).filter(q => q[2] > 3);
    wbuf(1, () => { for (const [x, y, r, h] of S) hardPoly(icePg(x, y, r + 4, h), '#3f8fd4', 1); for (const [x, y, r, h] of S) hardPoly(icePg(x, y, r, h), '#8fd6fa', 1); for (const [x, y, r, h] of S) { hardPoly(icePg(x - r * 0.08, y - r * 0.06, r * 0.66, h), '#b4e8ff', 1); if (r > 16) { const k = (h - 0.5) * r * 0.5; pline([x - r * 0.42 + k, y + r * 0.2, x - r * 0.12 + k, y - r * 0.24], '#ffffff', 1); pline([x + k, y + r * 0.22, x + r * 0.2 + k, y - r * 0.06], '#ffffff', 1); pline([x - r * 0.7, y + r * 0.02, x - r * 0.3, y + r * 0.1, x + r * 0.1, y + r * 0.02, x + r * 0.6, y + r * 0.16], '#6cbcec', 1); } } });
    if (D60 && chance(0.3)) { const z = pick(Z); part(z.x + rand(-20, 20), z.y + rand(-10, 10), 0, -26, 0.5, 5, '#fff'); } }
}
function rlAura(p, f, y) { // 畫在人身上的:f 是 0 先畫(在人後面)、1 後畫(在人前面)
  const L = p.rl; if (!p.rlA) return; const Z = rlZ(p);
  if (L.orbsh && p.obA !== undefined) for (const s of [0, Math.PI]) { const a = p.obA + s, q = Math.sin(a); if (q > 0 === !!f) ds(bspr('orbsh'), p.x + Math.cos(a) * 74, y - 20 + q * 52, 0.74 * (0.3 + 0.7 * Math.abs(q)) + 0.1, 0.8); }
  if (L.amulet && p.am) for (let i = 0; i < p.am; i++) { const a = G.t * 2.2 + i * TAU / p.am, q = Math.sin(a); if (q > 0 === !!f) { const w = Math.abs(Math.cos(G.t * 5 + i)); ds(bspr('coinb'), p.x + Math.cos(a) * 38 * Z, y - 28 * Z + q * 14, 0.8 * Math.max(0.25, w), 0.8); } }
  if (f && L.prism) { const c = PRSC[(p.prN || 0) % 4], x = p.x - p.face * 24 * Z, v = y - 56 * Z + Math.sin(G.t * 4) * 3; pel(x, v, 8, 8, OUT); pel(x, v, 6, 6, c); pel(x - 1.6, v - 2, 2.4, 2, '#fff'); }
  if (f && L.fist && p.fsC) { const j = Math.sin(G.t * 14) * 1.6; ds(bspr('glfist'), p.x + p.face * 26 * Z, y - 48 * Z + j, 0.62 * p.face, 0.62); if (D60 && chance(0.5)) part(p.x + p.face * 26 * Z + rand(-9, 9), y - 40 * Z, 0, -80, 0.3, 6, pick(['#ffe14d', '#ff9a2a'])); }
  if (f && L.rod && !(p.mx || p.my) && p.rdT > -0.2 && G.en.length && D60 && chance(0.4)) part(p.x + rand(-16, 16), y - rand(10, 70), 0, -40, 0.2, 5, pick(['#ffe14d', '#fff', '#9fe4ff']));
}
ACH.push(['rl8', '寶物獵人', '拿過 8 種寶物', s => Object.keys(s.rls).length, 8, 1500], ['rl24', '寶物收藏家', '拿過全部 24 種寶物', s => Object.keys(s.rls).length, 24, 8000]);
