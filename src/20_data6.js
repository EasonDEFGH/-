// ---------- 第 13~18 關:櫻花神社、恐龍谷、水晶礦坑、夜市、玩具王國、霓虹音樂城 ----------
Object.assign(EN, {
  kasa: { n: '雨傘妖', d: '單腳跳過來,打開傘會一直旋轉', art: 'kasa', c: ['#e8503a', '#f4e0b0', '#ffd23a'], hp: 54, dmg: 11, spd: 84, r: 17, xp: 2, ai: 'kasa' },
  kappa: { n: '河童', d: '丟水球,地上的水會讓你滑倒', art: 'kappa', c: ['#5ec05a', '#f2d46a', '#8a5a2c'], hp: 52, dmg: 11, spd: 76, r: 18, xp: 2, ai: 'kappa' },
  kitsubi: { n: '狐火', d: '繞著你飛一圈,留下一圈藍色的火', art: 'kitsubi', c: ['#4fd8ff', '#e8fbff', '#2f7fe0'], hp: 44, dmg: 10, spd: 104, r: 16, xp: 3, ai: 'circ', fly: 1 },
  raptor: { n: '迅猛龍', d: '成群跑過來,會連續跳兩次撲你', art: 'raptor', c: ['#e8853a', '#ffe0a0', '#8a3a2a'], hp: 50, dmg: 12, spd: 122, r: 18, xp: 2, ai: 'pounce' },
  trice: { n: '三角龍', d: '直直衝過來,撞到牆會頭昏', art: 'trice', c: ['#5a9ad8', '#ffb53d', '#dcefff'], hp: 125, dmg: 16, spd: 58, r: 26, xp: 5, ai: 'ram', heavy: 1 },
  ptero: { n: '翼龍', d: '抓著大石頭飛過來,丟到你頭上', art: 'ptero', c: ['#b06ad8', '#ffcf7a', '#7a3fa8'], hp: 46, dmg: 12, spd: 112, r: 18, xp: 3, ai: 'ptero', fly: 1 },
  mole: { n: '鑽地鼠', d: '從地下冒出來丟石頭,丟完又躲起來', art: 'mole', c: ['#8a6450', '#ffb0a0', '#ffd23a'], hp: 52, dmg: 11, spd: 80, r: 18, xp: 2, ai: 'mole' },
  cgolem: { n: '小晶像', d: '用力踩地板,倒下時水晶會往外噴', art: 'cgolem', c: ['#8a6ae8', '#5ff0ff', '#c8b8ff'], hp: 120, dmg: 15, spd: 54, r: 24, xp: 4, ai: 'stomp', heavy: 1, death: 'shard' },
  cart: { n: '礦車怪', d: '衝出去以後會一直撞牆反彈', art: 'cart', c: ['#7a8098', '#a5672b', '#5ff0ff'], hp: 80, dmg: 13, spd: 62, r: 22, xp: 3, ai: 'cart', heavy: 1 },
  tofu: { n: '臭豆腐', d: '會噴出一大團臭氣,別站在裡面', art: 'tofu', c: ['#e8a83c', '#fbe2a0', '#8ec04a'], hp: 70, dmg: 11, spd: 62, r: 20, xp: 2, ai: 'stink' },
  tako: { n: '章魚燒', d: '滾過來壓人,停下來會留一灘醬', art: 'tako', c: ['#e8a04a', '#7a3a1c', '#fff4d0'], hp: 56, dmg: 12, spd: 78, r: 18, xp: 2, ai: 'rolls' },
  tang: { n: '糖葫蘆', d: '一顆一顆射出來,射完就趕快跑', art: 'tang', c: ['#e8323e', '#ff9a9a', '#e0b870'], hp: 48, dmg: 11, spd: 88, r: 16, xp: 2, ai: 'tang' },
  tinsol: { n: '錫兵', d: '瞄準好才開槍,看到紅線就閃', art: 'tinsol', c: ['#e8323e', '#2a2a4a', '#ffd23a'], hp: 58, dmg: 13, spd: 70, r: 17, xp: 3, ai: 'aim' },
  wmouse: { n: '發條鼠', d: '上緊發條後亂衝,衝完會累', art: 'wmouse', c: ['#9aaad0', '#ffb0c8', '#ffd23a'], hp: 50, dmg: 11, spd: 74, r: 17, xp: 2, ai: 'windup' },
  blocky: { n: '積木怪', d: '打倒後會散成兩個小的', art: 'blocky', c: ['#ff5a5a', '#ffd23a', '#4a9af8'], hp: 72, dmg: 12, spd: 72, r: 19, xp: 3, ai: 'hop', death: 'split' },
  speaker: { n: '喇叭怪', d: '一圈一圈的聲波往外推', art: 'speaker', c: ['#4a4470', '#ff5ab8', '#5ff0ff'], hp: 96, dmg: 12, spd: 56, r: 22, xp: 4, ai: 'boomb', heavy: 1 },
  vinyl: { n: '唱片怪', d: '彎彎地飛過來,碰到牆會彈開', art: 'vinyl', c: ['#3a3450', '#ff5ab8', '#ffe14d'], hp: 50, dmg: 12, spd: 86, r: 18, xp: 2, ai: 'disc' },
  note: { n: '音符精靈', d: '放出會追人的小音符', art: 'note', c: ['#5ff0ff', '#ff8ad8', '#ffffff'], hp: 44, dmg: 10, spd: 78, r: 16, xp: 3, ai: 'notes', fly: 1 },
});
Object.assign(BOSS, {
  kyubi: { n: '九尾狐', d: '九團狐火、櫻花風暴、尾巴橫掃', hp: 5200, dmg: 30, spd: 82, r: 54, c: '#ffd87a', moves: ['tails', 'foxfire', 'sakst', 'charge', 'summon'], sum: 'kitsubi', shot: 'foxb' },
  trex: { n: '暴龍王', d: '大口咬、甩尾巴、吼到石頭掉下來', hp: 5600, dmg: 32, spd: 70, r: 60, c: '#8ed04a', moves: ['chomp', 'tsweep', 'roarq', 'stampede', 'summon'], sum: 'raptor', shot: 'cshard' },
  golem: { n: '水晶巨像', d: '水晶牢籠、會反彈的雷射、水晶碎片', hp: 5800, dmg: 31, spd: 52, r: 62, c: '#8af0ff', moves: ['cprison', 'reflect', 'shardf', 'quake', 'summon'], sum: 'cgolem', shot: 'cshard' },
  bobak: { n: '珍奶大王', d: '滾珍珠、插吸管、灑奶茶', hp: 5600, dmg: 31, spd: 60, r: 56, c: '#e8b070', moves: ['pearls', 'straws', 'teapool', 'jump', 'summon'], sum: 'tako', shot: 'bpearl' },
  jack: { n: '彈簧小丑', d: '拳頭彈出來、驚喜盒、丟雜耍球', hp: 5600, dmg: 31, spd: 64, r: 54, c: '#ff8ad0', moves: ['spunch', 'jboxes', 'juggle', 'carousel', 'summon'], sum: 'wmouse', shot: 'jball' },
  djking: { n: 'DJ 大喇叭', d: '踩著節拍打、唱片來回飛、旋轉雷射', hp: 6000, dmg: 32, spd: 60, r: 58, c: '#ff6ad0', moves: ['beatg', 'scratch', 'bassr', 'lasers', 'summon'], sum: 'note', shot: 'noteb' },
});
STAGES.push(
  { n: '櫻花神社', boss: 'kyubi', en: ['kasa', 'kasa', 'kappa', 'kitsubi', 'ghost', 'kappa'], obs: ['sakt', 'lantn', 'lantn'], f: ['#d8c8b8', '#c23a3a', '#e8d8c4'], w: ['#8a2a30', '#e86a5a', '#5a1a24'], deco: 'shrine', trap: 'foxtr' },
  { n: '恐龍谷', boss: 'trex', en: ['raptor', 'raptor', 'trice', 'ptero', 'raptor', 'bat'], obs: ['fern', 'dbone', 'fern'], f: ['#a8b464', '#b8844a', '#9aa858'], w: ['#6a4a34', '#b0785a', '#4a3024'], deco: 'dino', trap: 'geyz' },
  { n: '水晶礦坑', boss: 'golem', en: ['mole', 'mole', 'cgolem', 'cart', 'spider', 'mole'], obs: ['crysp', 'minel', 'crysp'], f: ['#4e4a78', '#7a5a48', '#565288'], w: ['#2a2450', '#6a5aa8', '#1a1638'], deco: 'mine', trap: 'crysk' },
  { n: '熱鬧夜市', boss: 'bobak', en: ['tofu', 'tako', 'tang', 'tako', 'zombie', 'tang'], obs: ['ystal', 'redl', 'ystal'], f: ['#5a5468', '#8a6a5a', '#625c72'], w: ['#3a2438', '#c0503a', '#24141f'], deco: 'market', trap: 'fryer' },
  { n: '玩具王國', boss: 'jack', en: ['tinsol', 'wmouse', 'blocky', 'wmouse', 'robot', 'blocky'], obs: ['blkt', 'ballp', 'blkt'], f: ['#ffe0a8', '#8ac8f0', '#ffd48a'], w: ['#3a6ac0', '#ffd23a', '#274a8a'], deco: 'toy', trap: 'jbox' },
  { n: '霓虹音樂城', boss: 'djking', en: ['vinyl', 'note', 'speaker', 'vinyl', 'note', 'fixer'], obs: ['ampp', 'neonp', 'ampp'], f: ['#2e2850', '#4a2a78', '#342e5a'], w: ['#1a1238', '#ff4ab0', '#100a24'], deco: 'neon', trap: 'lasfl' },
);
Object.assign(TRAPS, { foxtr: '#5ff0ff', geyz: '#ffffff', crysk: '#c8a0ff', fryer: '#ffb52a', jbox: '#ff8ad0', lasfl: '#ff5ab8' });
ACH.push(['s13', '神社祈福', '通過櫻花神社', s => s.clear[0][12] ? 1 : 0, 1, 8500], ['s14', '恐龍獵人', '通過恐龍谷', s => s.clear[0][13] ? 1 : 0, 1, 9000], ['s15', '挖到寶了', '通過水晶礦坑', s => s.clear[0][14] ? 1 : 0, 1, 9500], ['s16', '夜市吃到飽', '通過熱鬧夜市', s => s.clear[0][15] ? 1 : 0, 1, 10000], ['s17', '玩具總司令', '通過玩具王國', s => s.clear[0][16] ? 1 : 0, 1, 10500], ['s18', '全場焦點', '通過霓虹音樂城', s => s.clear[0][17] ? 1 : 0, 1, 14000]);
