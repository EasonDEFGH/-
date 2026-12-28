// ---------- 遊戲資料 ----------
const RAR = [
  { n: '普通', c: '#d5dae3', bg: '#5b6070', m: 1.0, af: 0 }, { n: '優良', c: '#6fe87a', bg: '#2f7a3a', m: 1.2, af: 1 }, { n: '稀有', c: '#5cb4ff', bg: '#265f9e', m: 1.45, af: 2 },
  { n: '史詩', c: '#cf82ff', bg: '#6a35a0', m: 1.75, af: 3 }, { n: '傳說', c: '#ffb53d', bg: '#a8651a', m: 2.1, af: 4 }, { n: '神話', c: '#ff6472', bg: '#a02434', m: 2.6, af: 5 },
];
// pct:以百分比顯示;w:計算戰力用的權重;af:詞條範圍
const STAT = {
  hp: { n: '生命', d: '生命歸零就會倒地', w: 0.35, af: [10, 18], lv: 1 }, atk: { n: '攻擊', d: '所有傷害的基礎', w: 5, af: [1.2, 2.4], lv: 1 }, def: { n: '防禦', d: '減少受到的傷害', w: 2.2, af: [2, 4], lv: 1 },
  aspd: { n: '攻速', d: '攻擊得更快', w: 3, af: [4, 10], pct: 1 }, mspd: { n: '移速', d: '跑得更快', w: 2, af: [3, 7], pct: 1 }, crit: { n: '暴擊率', d: '有機會打出更高傷害', w: 4, af: [3, 7], pct: 1 }, critD: { n: '暴擊傷害', d: '暴擊時多打多少', w: 1.2, af: [10, 24], pct: 1 },
  life: { n: '吸血', d: '造成傷害時回復生命', w: 9, af: [0.5, 1.5], pct: 1 }, dodge: { n: '閃避', d: '有機會完全不受傷', w: 4, af: [2, 5], pct: 1 }, pick: { n: '撿取範圍', d: '從更遠的地方吸東西', w: 0.5, af: [12, 30], pct: 1 }, luck: { n: '幸運', d: '更容易掉好東西', w: 1.5, af: [4, 10] },
  fire: { n: '火', d: '點燃敵人,持續燒傷', w: 2, af: [6, 14], pct: 1 }, ice: { n: '冰', d: '讓敵人變慢,有機會結冰', w: 2, af: [6, 14], pct: 1 }, thunder: { n: '雷', d: '有機會閃電連鎖', w: 2, af: [6, 14], pct: 1 }, poison: { n: '毒', d: '中毒可以一直疊加', w: 2, af: [6, 14], pct: 1 },
  regen: { n: '回血', d: '每秒回復生命', w: 12, af: [0.3, 0.8] }, cdr: { n: '冷卻縮減', d: '技能和大招更快準備好', w: 1.5, af: [4, 9], pct: 1 }, area: { n: '範圍', d: '攻擊範圍更大', w: 2, af: [5, 10], pct: 1 }, exp: { n: '經驗', d: '升級更快', w: 1.5, af: [5, 10], pct: 1 }, gold: { n: '金幣', d: '撿到更多金幣', w: 0.8, af: [8, 18], pct: 1 },
  basic: { n: '普攻傷害', d: '普通攻擊更痛', w: 2, af: [6, 14], pct: 1 }, skd: { n: '技能傷害', d: '技能更痛', w: 2, af: [6, 14], pct: 1 }, ultd: { n: '大招傷害', d: '大招更痛', w: 1, af: [10, 22], pct: 1 }, boss: { n: '獵王', d: '對頭目和菁英的傷害', w: 1.4, af: [8, 18], pct: 1 },
  exec: { n: '處決', d: '對生命低於 30% 的敵人傷害', w: 1, af: [12, 26], pct: 1 }, first: { n: '先制', d: '對生命 90% 以上的敵人傷害', w: 1, af: [12, 26], pct: 1 }, run: { n: '疾行', d: '移動時的傷害', w: 1.6, af: [5, 12], pct: 1 }, stand: { n: '穩重', d: '站著不動時的傷害', w: 0.8, af: [10, 20], pct: 1 },
  rng: { n: '射程', d: '武器打得更遠', w: 1.4, af: [5, 12], pct: 1 }, red: { n: '減傷', d: '受到的所有傷害減少', w: 5, af: [2, 5], pct: 1 }, refl: { n: '反彈', d: '受傷時,用攻擊力的百分比反擊附近敵人', w: 0.3, af: [40, 90], pct: 1 }, healb: { n: '治療加成', d: '所有補血的效果', w: 0.8, af: [8, 20], pct: 1 },
  killh: { n: '收割', d: '每打倒一個敵人回復生命', w: 9, af: [0.4, 1], lv: 1 }, dcd: { n: '衝刺冷卻', d: '衝刺更快準備好', w: 1.2, af: [5, 12], pct: 1 },
};
const STATK = Object.keys(STAT);
const statStr = (k, v) => { const s = STAT[k], q = Math.abs(v) < 10 && v % 1 ? (Math.round(v * 10) / 10) : Math.round(v); return s.n + ' +' + fmt2(q) + (s.pct ? '%' : ''); };
const fmt2 = v => v >= 1e5 ? fmt(v) : String(v);

// 武器。pat:攻擊方式;d:傷害倍率;cd:間隔秒數;r:射程/範圍
const WPN = {
  bat: { n: '球棒', k: '近戰', pat: 'swing', d: 1.5, cd: 0.55, r: 98, arc: 2.2, kb: 300, t: '大力揮擊,把敵人打飛' }, pan: { n: '平底鍋', k: '近戰', pat: 'swing', d: 1.7, cd: 0.62, r: 90, arc: 2.2, kb: 200, stun: 0.25, t: '敲暈敵人' },
  katana: { n: '武士刀', k: '近戰', pat: 'swing', d: 1.25, cd: 0.38, r: 112, arc: 1.9, kb: 80, st: ['crit', 6], t: '又快又利,容易暴擊' }, hammer: { n: '大鐵鎚', k: '近戰', pat: 'slam', d: 3.1, cd: 1.0, r: 98, kb: 260, stun: 0.4, t: '砸地震出衝擊波' },
  spear: { n: '長矛', k: '近戰', pat: 'thrust', d: 1.5, cd: 0.5, r: 175, w: 26, kb: 120, t: '刺穿一整排敵人' }, pencil: { n: '巨大鉛筆', k: '近戰', pat: 'thrust', d: 1.7, cd: 0.55, r: 150, w: 34, kb: 160, st: ['exp', 10], t: '好好讀書,經驗更多' },
  chainsaw: { n: '電鋸', k: '近戰', pat: 'swing', d: 0.5, cd: 0.13, r: 88, arc: 1.3, kb: 20, t: '一直鋸一直鋸' }, saber: { n: '光劍', k: '近戰', pat: 'swing', d: 1.45, cd: 0.42, r: 116, arc: 2.6, kb: 90, st: ['thunder', 15], t: '嗡嗡作響的雷電劍' },
  popsicle: { n: '冰棒', k: '近戰', pat: 'swing', d: 1.4, cd: 0.52, r: 98, arc: 2.2, kb: 120, st: ['ice', 25], t: '打到就凍僵' }, torch: { n: '火把', k: '近戰', pat: 'swing', d: 1.35, cd: 0.5, r: 98, arc: 2.2, kb: 100, st: ['fire', 25], t: '打到就著火' },
  nunchuck: { n: '雙截棍', k: '近戰', pat: 'spin', d: 0.95, cd: 0.42, r: 98, kb: 120, t: '轉一圈打到四周' }, fish: { n: '鹹魚', k: '近戰', pat: 'swing', d: 1.45, cd: 0.5, r: 105, arc: 2.3, kb: 220, st: ['poison', 20], t: '臭到讓敵人中毒' },
  axe: { n: '斧頭', k: '近戰', pat: 'swing', d: 2.1, cd: 0.75, r: 98, arc: 2.6, kb: 160, st: ['critD', 25], t: '暴擊非常痛' }, glove: { n: '拳擊手套', k: '近戰', pat: 'swing', d: 0.85, cd: 0.22, r: 78, arc: 1.5, kb: 170, t: '快速連打' },
  bow: { n: '弓箭', k: '遠程', pat: 'shot', d: 1.5, cd: 0.55, r: 480, spd: 760, spr: 'arrow', pierce: 1, t: '射得遠,能穿透' }, crossbow: { n: '十字弓', k: '遠程', pat: 'shot', d: 2.6, cd: 0.95, r: 520, spd: 900, spr: 'bolt', pierce: 4, t: '重箭貫穿一排敵人' },
  basketball: { n: '籃球', k: '遠程', pat: 'shot', d: 1.25, cd: 0.62, r: 420, spd: 520, spr: 'basketball', bounce: 4, sz: 13, sc: 0.75, spin: 6, kb: 180, t: '在敵人之間彈來彈去' }, shuriken: { n: '手裡劍', k: '遠程', pat: 'shot', d: 0.75, cd: 0.42, r: 400, spd: 700, spr: 'shuriken', n2: 3, sp: 0.2, sz: 9, sc: 0.62, spin: 20, t: '一次丟出三枚' },
  boomerang: { n: '迴力鏢', k: '遠程', pat: 'boom', d: 1.2, cd: 0.85, r: 330, spd: 560, spr: 'boomerang', sz: 18, spin: 16, t: '飛出去還會飛回來' }, baseball: { n: '棒球', k: '遠程', pat: 'shot', d: 1.45, cd: 0.48, r: 460, spd: 840, spr: 'baseball', sz: 10, sc: 0.62, spin: 14, kb: 260, t: '快速直球' },
  soccer: { n: '足球', k: '遠程', pat: 'shot', d: 1.9, cd: 0.8, r: 440, spd: 640, spr: 'soccer', bounce: 2, sz: 15, sc: 0.85, spin: 10, kb: 380, t: '踢飛敵人' }, bowling: { n: '保齡球', k: '遠程', pat: 'shot', d: 2.0, cd: 1.1, r: 520, spd: 380, spr: 'bowling', pierce: 99, sz: 22, spin: 7, kb: 260, t: '慢慢滾過去,全部撞倒' },
  watergun: { n: '水槍', k: '遠程', pat: 'shot', d: 0.42, cd: 0.1, r: 320, spd: 640, spr: 'water', sp: 0.12, sz: 7, kb: 70, st: ['ice', 10], t: '噴個不停,讓敵人變慢' }, slingshot: { n: '彈弓', k: '遠程', pat: 'shot', d: 1.2, cd: 0.4, r: 420, spd: 720, spr: 'pebble', sz: 8, st: ['crit', 8], t: '小石頭打得很準' },
  kunai: { n: '苦無', k: '遠程', pat: 'shot', d: 0.95, cd: 0.27, r: 400, spd: 860, spr: 'kunai', sz: 9, sc: 0.75, home: 5, t: '會追蹤敵人' }, rocket: { n: '火箭筒', k: '遠程', pat: 'shot', d: 2.4, cd: 1.15, r: 520, spd: 560, spr: 'rocketb', splash: 95, sz: 12, kb: 200, t: '打到就大爆炸' },
  bubble: { n: '泡泡槍', k: '遠程', pat: 'shot', d: 0.7, cd: 0.2, r: 340, spd: 300, spr: 'bub', sp: 0.5, sz: 15, home: 2.5, drag: 0.6, t: '慢慢飄向敵人的泡泡' }, snowball: { n: '雪球', k: '遠程', pat: 'shot', d: 1.25, cd: 0.5, r: 420, spd: 620, spr: 'snowball', sz: 13, sc: 0.8, splash: 45, st: ['ice', 25], t: '丟中會變慢或結冰' },
  tomato: { n: '番茄', k: '遠程', pat: 'shot', d: 1.35, cd: 0.52, r: 400, spd: 580, spr: 'tomato', sz: 12, sc: 0.7, splash: 65, spin: 8, t: '砸爛濺得到處都是' }, guitar: { n: '電吉他', k: '遠程', pat: 'shot', d: 0.95, cd: 0.55, r: 380, spd: 420, spr: 'note', n2: 3, sp: 0.4, sz: 13, pierce: 2, wave: 1, st: ['thunder', 12], t: '用音符攻擊' },
  machinegun: { n: '玩具機關槍', k: '遠程', pat: 'shot', d: 0.5, cd: 0.11, r: 440, spd: 900, spr: 'bullet', sp: 0.14, sz: 6, t: '噠噠噠噠噠' },
  bomb: { n: '炸彈', k: '魔法', pat: 'lob', d: 2.6, cd: 1.05, r: 400, spr: 'bomb', splash: 115, kb: 280, t: '丟出去炸一大圈' }, lightning: { n: '閃電法杖', k: '魔法', pat: 'chain', d: 1.25, cd: 0.7, r: 380, n2: 4, st: ['thunder', 15], t: '閃電在敵人之間跳' },
  banana: { n: '香蕉皮', k: '魔法', pat: 'peel', d: 2.0, cd: 0.7, r: 300, spr: 'banana', t: '敵人踩到就滑倒' }, firestaff: { n: '火焰法杖', k: '魔法', pat: 'shot', d: 1.6, cd: 0.72, r: 440, spd: 540, spr: 'fireball', splash: 78, sz: 13, st: ['fire', 25], t: '發射會爆炸的火球' },
  icestaff: { n: '冰霜法杖', k: '魔法', pat: 'shot', d: 0.85, cd: 0.55, r: 420, spd: 680, spr: 'iceshard', n2: 3, sp: 0.16, sz: 10, pierce: 1, st: ['ice', 25], t: '三根冰錐' }, poison: { n: '毒藥瓶', k: '魔法', pat: 'lob', d: 0.9, cd: 1.0, r: 380, spr: 'poisonb', splash: 75, pool: 'poison', st: ['poison', 30], t: '留下一灘毒液' },
  blackhole: { n: '黑洞球', k: '魔法', pat: 'lob', d: 0.6, cd: 1.7, r: 380, spr: 'hole', splash: 40, pool: 'hole', t: '把敵人吸成一團' }, meteor: { n: '隕石召喚書', k: '魔法', pat: 'meteor', d: 3.0, cd: 1.25, r: 430, splash: 110, st: ['fire', 15], t: '從天上砸隕石' },
  laser: { n: '雷射槍', k: '魔法', pat: 'beam', d: 1.35, cd: 0.7, r: 520, w: 22, t: '一條線全部打穿' }, starwand: { n: '星星魔杖', k: '魔法', pat: 'shot', d: 0.8, cd: 0.42, r: 420, spd: 460, spr: 'starb', n2: 2, sp: 0.7, sz: 12, home: 7, spin: 8, t: '星星會自己找敵人' },
  lantern: { n: '幽靈燈籠', k: '魔法', pat: 'shot', d: 1.15, cd: 0.62, r: 460, spd: 340, spr: 'ghostb', n2: 2, sp: 1.6, sz: 14, home: 6, pierce: 2, upright: 1, t: '放出幫你打架的小鬼' },
};
const SLOTS = [['weapon', '副武器'], ['helmet', '頭盔'], ['armor', '衣服'], ['shoes', '鞋子'], ['acc', '飾品']];
const SLOTN = Object.fromEntries(SLOTS);
// 裝備:m 主屬性、s 附帶屬性、set 套裝
const E_ = (slot, n, m, v, s, sv, set) => ({ slot, n, m, v, s, sv, set });
const EQP = {
  cap: E_('helmet', '棒球帽', 'hp', 18, 'crit', 3, 'base'), hood: E_('helmet', '獵人兜帽', 'hp', 15, 'aspd', 5, 'hunt'), headband: E_('helmet', '運動頭帶', 'hp', 15, 'mspd', 4, 'hoop'), ninjamask: E_('helmet', '忍者面罩', 'hp', 14, 'dodge', 3, 'ninja'), knighthelm: E_('helmet', '騎士頭盔', 'hp', 22, 'def', 3, 'knight'), potlid: E_('helmet', '湯鍋', 'hp', 26, 'regen', 0.4),
  wizardhat: E_('helmet', '巫師帽', 'hp', 14, 'area', 7, 'mage'), crown: E_('helmet', '皇冠', 'hp', 18, 'gold', 18), headphone: E_('helmet', '耳機', 'hp', 16, 'cdr', 8), pumpkinhead: E_('helmet', '南瓜頭套', 'hp', 20, 'poison', 9), dragonhelm: E_('helmet', '龍頭盔', 'hp', 24, 'fire', 10, 'dragon'), hardhat: E_('helmet', '工程帽', 'hp', 24, 'def', 2),
  tshirt: E_('armor', '愛心T恤', 'def', 4, 'hp', 14), jersey: E_('armor', '籃球衣', 'def', 4, 'aspd', 6, 'hoop'), baseuniform: E_('armor', '棒球衣', 'def', 5, 'critD', 14, 'base'), hoodie: E_('armor', '連帽外套', 'def', 5, 'luck', 8), leather: E_('armor', '皮甲', 'def', 6, 'crit', 4, 'hunt'), chain: E_('armor', '鎖子甲', 'def', 8, 'hp', 8), plate: E_('armor', '騎士鎧甲', 'def', 10, 'hp', 16, 'knight'),
  ninjasuit: E_('armor', '忍者裝', 'def', 5, 'dodge', 4, 'ninja'), robe: E_('armor', '魔法長袍', 'def', 4, 'thunder', 10, 'mage'), raincoat: E_('armor', '雨衣', 'def', 6, 'ice', 9), dragonmail: E_('armor', '龍鱗甲', 'def', 9, 'fire', 9, 'dragon'), bear: E_('armor', '熊熊裝', 'def', 7, 'life', 1),
  sneaker: E_('shoes', '運動鞋', 'mspd', 8, 'hp', 10), slipper: E_('shoes', '藍白拖', 'mspd', 6, 'dodge', 4), spike: E_('shoes', '棒球釘鞋', 'mspd', 7, 'atk', 1.2, 'base'), basketshoe: E_('shoes', '籃球鞋', 'mspd', 8, 'dodge', 2, 'hoop'), tabi: E_('shoes', '忍者鞋', 'mspd', 10, 'crit', 3, 'ninja'), boots: E_('shoes', '獵人靴', 'mspd', 7, 'pick', 18, 'hunt'), steelboot: E_('shoes', '鋼鐵靴', 'mspd', 4, 'def', 5, 'knight'),
  skate: E_('shoes', '溜冰鞋', 'mspd', 13, 'gold', 8), iceskate: E_('shoes', '冰刀鞋', 'mspd', 11, 'ice', 9), rocketboot: E_('shoes', '火箭鞋', 'mspd', 14, 'fire', 6), dragonboot: E_('shoes', '龍爪靴', 'mspd', 8, 'atk', 1.6, 'dragon'),
  ring: E_('acc', '紅寶石戒指', 'atk', 2.2, 'crit', 3), icering: E_('acc', '冰戒指', 'atk', 1.8, 'ice', 12), clover: E_('acc', '幸運草', 'luck', 14, 'gold', 14), magnet: E_('acc', '大磁鐵', 'pick', 45, 'exp', 8), fang: E_('acc', '吸血鬼牙', 'life', 1.6, 'atk', 1), heartneck: E_('acc', '愛心項鍊', 'hp', 24, 'regen', 0.6), glasses: E_('acc', '眼鏡', 'crit', 8, 'exp', 6), watch: E_('acc', '手錶', 'cdr', 14, 'aspd', 5),
  battery: E_('acc', '電池', 'thunder', 16, 'aspd', 4, 'mage'), flamegem: E_('acc', '火焰寶石', 'fire', 18, 'atk', 1), poisonvial: E_('acc', '毒藥小瓶', 'poison', 18, 'area', 4), gloves: E_('acc', '拳擊護具', 'aspd', 10, 'atk', 1), backpack: E_('acc', '大背包', 'gold', 24, 'hp', 12), trophy: E_('acc', '冠軍獎盃', 'atk', 2, 'exp', 9), whistle: E_('acc', '哨子', 'cdr', 10, 'mspd', 5), dice: E_('acc', '骰子', 'crit', 5, 'luck', 10), thorn: E_('acc', '刺蝟', 'def', 5, 'hp', 12),
};
const SETS = {
  base: { n: '棒球套裝', b2: ['critD', 25], b3: ['atk%', 20] }, hunt: { n: '獵人套裝', b2: ['aspd', 12], b3: ['basic', 30] }, hoop: { n: '籃球套裝', b2: ['mspd', 10], b3: ['run', 25] }, ninja: { n: '忍者套裝', b2: ['dodge', 7], b3: ['exec', 45] },
  knight: { n: '騎士套裝', b2: ['red', 10], b3: ['hp%', 30] }, mage: { n: '魔法套裝', b2: ['cdr', 12], b3: ['skd', 40] }, dragon: { n: '龍族套裝', b2: ['fire', 25], b3: ['atk%', 30] },
};
const setStr = b => b[0] === 'atk%' ? '攻擊 +' + b[1] + '%' : b[0] === 'hp%' ? '生命 +' + b[1] + '%' : statStr(b[0], b[1]);
// 傳說以上才有的特殊能力
const SPECIAL = {
  boom: { n: '爆炸', d: '打倒敵人有 20% 機率爆炸' }, zap: { n: '雷神', d: '每 6 秒從天上劈下閃電' }, guard: { n: '守護', d: '每 12 秒擋住一次傷害' }, rage: { n: '狂暴', d: '生命低於一半時傷害 +35%' }, rich: { n: '發財', d: '打倒敵人有機會多掉金幣' },
  frost: { n: '冰封', d: '受傷時凍住周圍敵人' }, vamp: { n: '嗜血', d: '打倒敵人回復 1% 生命' }, giant: { n: '巨人殺手', d: '對頭目和菁英傷害 +30%' }, swift: { n: '疾風', d: '衝刺冷卻減少 35%' }, double: { n: '連擊', d: '攻擊有 18% 機率再打一次' },
  reset: { n: '連發', d: '自己放技能時,25% 機率馬上可以再放' }, echo: { n: '迴響', d: '放大招時,所有技能立刻準備好' }, last: { n: '不屈', d: '每一關一次,倒地前留住 1 滴血並無敵 3 秒' }, burst: { n: '震地', d: '衝刺結束時震飛周圍敵人' },
};
// 強化被動:裝備強化到 +5、+10、+15 各長出一個,不同裝備的同一種可以疊加(最多算 3 個)
const TRAIT = {
  combo: { n: '連殺', d: '每打倒一個敵人傷害 +2%,最多 20%,4 秒沒打倒就歸零' }, dashb: { n: '突襲', d: '衝刺後 2 秒內傷害 +20%' }, full: { n: '從容', d: '生命 95% 以上時傷害 +12%' }, crowd: { n: '人來瘋', d: '附近每有一個敵人傷害 +2%,最多 20%' },
  clutch: { n: '硬撐', d: '生命低於 30% 時受到的傷害 -20%' }, cheal: { n: '施法回春', d: '放技能時回復 3% 生命' }, ushield: { n: '大招護體', d: '放大招時得到 1 層護盾' }, killcd: { n: '越戰越勇', d: '打倒敵人時技能冷卻 -0.12 秒' },
  room: { n: '有備而來', d: '每進一個戰鬥房間得到 1 層護盾' }, ember: { n: '灼熱暴擊', d: '暴擊會點燃敵人' }, chill: { n: '寒冰暴擊', d: '暴擊會讓敵人變慢,有機會凍住' }, food: { n: '大胃王', d: '補血道具的效果 +50%' },
};
const BASE = {};
for (const k in WPN) BASE[k] = Object.assign({ slot: 'weapon', kind: 'weapon' }, WPN[k]);
for (const k in EQP) BASE[k] = Object.assign({ kind: 'eq' }, EQP[k]);
const BASEK = Object.keys(BASE);

const HEROES = {
  batter: { n: '棒球員', s: 'bowl', like: '遠程', w: 'baseball', st: { hp: 20, atk: 1 }, u: '全壘打', ud: '一棒轟飛身邊敵人,打上天的球再像隕石砸回來,最後一顆超級大', c: '#e8323e', cost: 0 },
  archer: { n: '弓箭手', s: 'boom', like: '遠程', w: 'slingshot', st: { crit: 8, aspd: 5 }, u: '箭雨', ud: '三波箭雨掃過全場,最後一支巨箭從天上釘下來', c: '#4c9a3f', cost: 0 },
  hooper: { n: '籃球員', s: 'orbit', like: '遠程', w: 'soccer', st: { mspd: 8, hp: 10 }, u: '灌籃', ud: '跳到敵人最多的地方灌籃,火球四處彈開,最後砸下一顆巨大籃球', c: '#ff8a2a', cost: 0 },
  ninja: { n: '忍者', s: 'star', like: '遠程', w: 'kunai', st: { dodge: 8, mspd: 6 }, u: '影分身', ud: '叫出三個分身一起打 10 秒,兩枚巨大手裡劍繞著你越轉越遠', c: '#5a68c0', cost: 0 },
  priest: { n: '牧師', s: 'shield', like: '魔法', w: 'starwand', st: { regen: 0.8, healb: 15 }, u: '聖光降臨', ud: '全隊回血,聖光劈向敵人', c: '#f2d680', cost: 0 },
  lumber: { n: '伐木工', s: 'trail', like: '近戰', w: 'torch', st: { hp: 25, critD: 15 }, u: '滾木大隊', ud: '兩圈木頭往四面八方滾出去,最後一根巨木砸下來一路輾過去', c: '#c0453a', cost: 0 },
  mage: { n: '魔法師', s: 'meteor', like: '魔法', w: 'starwand', st: { area: 12, thunder: 10 }, u: '雷電風暴', ud: '閃電連續劈向所有敵人', c: '#9a62f0', cost: 800 },
  chef: { n: '廚師', s: 'peel', like: '遠程', w: 'tomato', st: { hp: 30, regen: 0.5 }, u: '天降巨鍋', ud: '噴出一圈火焰還會掉出食物,最後巨大平底鍋砸下來', c: '#f0f0f0', cost: 800 },
  boxer: { n: '拳擊手', s: 'zap', like: '近戰', w: 'nunchuck', st: { aspd: 10, hp: 15 }, u: '無敵連打', ud: '無敵狀態下狂打附近所有敵人,最後巨大拳套從天而降', c: '#e8323e', cost: 800 },
  farmer: { n: '農夫', s: 'peel', like: '遠程', w: 'tomato', st: { luck: 10, regen: 0.4 }, u: '雞群暴動', ud: '30 隻雞衝出來到處亂啄,最後雞媽媽從天而降,雞蛋炸滿地', c: '#e8c04a', cost: 800 },
  delivery: { n: '外送員', s: 'boom', like: '遠程', w: 'soccer', st: { mspd: 12, gold: 15 }, u: '披薩派對', ud: '兩圈披薩飛出去再飛回來,自己吃飽回血,最後砸下巨大披薩', c: '#2fc0a0', cost: 1200 },
  samurai: { n: '武士', s: 'beam', like: '近戰', w: 'saber', st: { crit: 10, atk: 0.6 }, u: '一閃', ud: '一刀橫貫全場,再連斬所有敵人,收刀時最強的那隻整個炸開', c: '#5a7ad8', cost: 1200 },
  fisher: { n: '漁夫', s: 'bowl', like: '近戰', w: 'fish', st: { hp: 15, pick: 25 }, u: '鯊魚來襲', ud: '把敵人捲成一團,鯊魚跳出來咬', c: '#6aa87a', cost: 1200 },
  miner: { n: '礦工', s: 'bomb', like: '魔法', w: 'bomb', st: { def: 5, gold: 20 }, u: '山崩', ud: '大石頭從天上一直砸下來', c: '#c8803a', cost: 1200 },
  engineer: { n: '工程師', s: 'drone', like: '遠程', w: 'machinegun', st: { def: 6, aspd: 5 }, u: '機關砲塔', ud: '放下兩座自動砲塔 14 秒,每隔幾秒一起朝天發射飛彈', c: '#ffcf2e', cost: 2000 },
  nurse: { n: '護理師', s: 'cloud', like: '魔法', w: 'poison', st: { regen: 1, cdr: 8 }, u: '急救治療', ud: '全隊回血、救起隊友並無敵 4 秒,再用心跳和巨大針筒攻擊', c: '#ff9ac4', cost: 2000 },
  knight: { n: '騎士', s: 'shield', like: '近戰', w: 'hammer', st: { def: 8, red: 4 }, u: '神聖衝鋒', ud: '無敵 6 秒,舉起聖光長槍往前衝,再落下光劍和巨大十字架', c: '#aeb8cc', cost: 2000 },
  pirate: { n: '海盜', s: 'bomb', like: '遠程', w: 'boomerang', st: { gold: 25, atk: 0.8 }, u: '全船開火', ud: '28 顆砲彈轟炸全場', c: '#b05a4a', cost: 2000 },
  magician: { n: '魔術師', s: 'star', like: '魔法', w: 'lantern', st: { luck: 12, cdr: 6 }, u: '大變戲法', ud: '飛牌一圈一圈射出去,巨大禮帽蓋住敵人,最後整頂爆開', c: '#d85a8a', cost: 2000 },
  rocker: { n: '搖滾歌手', s: 'zap', like: '遠程', w: 'guitar', st: { thunder: 12, aspd: 5 }, u: '瘋狂演唱會', ud: '六波超強音浪震暈敵人,最後把巨大電吉他砸在地上', c: '#ff5ab0', cost: 2800 },
  scientist: { n: '科學家', s: 'cloud', like: '魔法', w: 'icestaff', st: { poison: 14, exp: 8 }, u: '危險實驗', ud: '大爆炸,到處都是強酸', c: '#7be03a', cost: 2800 },
  bee: { n: '養蜂人', s: 'cloud', like: '遠程', w: 'slingshot', st: { poison: 10, dodge: 4 }, u: '萬蜂齊出', ud: '巨大蜂窩砸下來,40 隻毒蜜蜂湧出來,最後蜂窩炸開', c: '#ffc83a', cost: 2800 },
  astronaut: { n: '太空人', s: 'drone', like: '遠程', w: 'rocket', st: { red: 4, rng: 10 }, u: '衛星砲', ud: '三座衛星繞場掃射光束,最後在中間引爆', c: '#8fd8ff', cost: 2800 },
};
const HEROK = Object.keys(HEROES);

// ---------- 敵人 ----------
// ai: chase 追、fly 飛、leap 跳、shoot 射、ghost 穿、bomb 自爆
const EN = {
  zombie: { n: '殭屍', d: '慢慢走過來,數量很多', art: 'zombie', c: ['#8fca68', '#5a7de0', '#3a5a2a'], hp: 24, dmg: 9, spd: 72, r: 16, xp: 1, ai: 'chase' },
  bat: { n: '蝙蝠', d: '飛得很快,會繞來繞去', art: 'bat', c: ['#8f58c4', '#6a3a96'], hp: 13, dmg: 7, spd: 135, r: 13, xp: 1, ai: 'fly', fly: 1 },
  spider: { n: '蜘蛛', d: '會突然跳過來', art: 'spider', c: ['#5a4570', '#3a2a48', '#ff5a62'], hp: 20, dmg: 10, spd: 92, r: 15, xp: 1, ai: 'leap' },
  skeleton: { n: '骷髏', d: '站在遠處射骨頭', art: 'skeleton', c: ['#f4f1e4', '#a5672b'], hp: 22, dmg: 10, spd: 66, r: 15, xp: 2, ai: 'shoot', shot: 'bone' },
  fat: { n: '胖殭屍', d: '血很厚,倒下會噴毒', art: 'fat', c: ['#9ac96a', '#d6394a', '#6a9a40'], hp: 95, dmg: 16, spd: 48, r: 27, xp: 4, ai: 'chase', heavy: 1, death: 'poison' },
  ghost: { n: '幽靈', d: '會隱形、穿過障礙物', art: 'ghost', c: ['#f2f4ff', '#ffb0d0'], hp: 26, dmg: 11, spd: 88, r: 16, xp: 2, ai: 'ghost', fly: 1 },
  slime: { n: '史萊姆', d: '打倒會分裂成兩隻', art: 'slime', c: ['#5ed0a0', '#c8ffe0'], hp: 34, dmg: 8, spd: 70, r: 18, xp: 1, ai: 'hop', death: 'split' },
  bomber: { n: '炸彈怪', d: '靠近就會爆炸,快躲開', art: 'bomber', c: ['#3a3550'], hp: 18, dmg: 26, spd: 128, r: 15, xp: 2, ai: 'bomb' },
  mummy: { n: '木乃伊', d: '比較硬的殭屍', art: 'mummy', c: ['#e8dcb8', '#b8a878'], hp: 46, dmg: 13, spd: 68, r: 17, xp: 2, ai: 'chase' },
  yeti: { n: '雪怪', d: '又大又硬,會衝撞', art: 'yeti', c: ['#eefaff', '#8fb8d8'], hp: 105, dmg: 19, spd: 58, r: 27, xp: 4, ai: 'charge', heavy: 1 },
  imp: { n: '小惡魔', d: '飛著丟火球', art: 'imp', c: ['#e8502e', '#a02a1c'], hp: 28, dmg: 12, spd: 92, r: 15, xp: 2, ai: 'shoot', shot: 'evil', fly: 1 },
  icezombie: { n: '冰凍殭屍', d: '倒下會噴出冰刺', art: 'zombie', c: ['#8fd0f0', '#3a62a8', '#dff6ff'], hp: 34, dmg: 11, spd: 70, r: 16, xp: 2, ai: 'chase', death: 'ice' },
  firebat: { n: '火蝙蝠', d: '燃燒的蝙蝠,速度更快', art: 'bat', c: ['#ff7a2e', '#c0303e'], hp: 18, dmg: 11, spd: 158, r: 13, xp: 1, ai: 'fly', fly: 1 },
  mimic: { n: '寶箱怪', d: '假裝成寶箱!打倒有好東西', art: 'mimic', c: ['m'], hp: 260, dmg: 18, spd: 125, r: 24, xp: 20, ai: 'hop', heavy: 1, loot: 1 },
  nest: { n: '怪物巢穴', d: '會一直生出敵人,快打掉', art: 'nest', c: ['n'], hp: 240, dmg: 0, spd: 0, r: 30, xp: 10, ai: 'nest', heavy: 1, still: 1 },
  dummy: { n: '訓練假人', d: '', art: 'nest', c: ['n'], hp: 1e9, dmg: 0, spd: 0, r: 18, xp: 0, ai: 'none', still: 1, heavy: 1 },
};
const BOSS = {
  zking: { n: '殭屍王', d: '會衝撞、砸地、叫出殭屍', hp: 2700, dmg: 20, spd: 70, r: 50, c: '#8fca68', moves: ['charge', 'slam', 'summon', 'ring'], sum: 'zombie' },
  pking: { n: '南瓜王', d: '丟南瓜炸彈、噴火球、跳起來壓人', hp: 3000, dmg: 21, spd: 66, r: 50, c: '#ff9a3d', moves: ['lobs', 'spiral', 'jump', 'summon'], sum: 'ghost', shot: 'evil', lob: 'pumpb' },
  squeen: { n: '蜘蛛女王', d: '吐網讓你變慢、產下小蜘蛛', hp: 3100, dmg: 19, spd: 86, r: 52, c: '#b05ad0', moves: ['webs', 'venom', 'jump', 'summon'], sum: 'spider', shot: 'webb' },
  frost: { n: '冰霜巨人', d: '冰刺直線攻擊、滾大雪球', hp: 3500, dmg: 24, spd: 58, r: 54, c: '#8fd0f0', moves: ['lines', 'snowroll', 'hail', 'slam'], sum: 'icezombie', shot: 'evilice' },
  dragon: { n: '巨龍', d: '噴火、飛撲、降下隕石', hp: 3800, dmg: 26, spd: 76, r: 58, c: '#ff5a4a', moves: ['breath', 'meteors', 'charge', 'spiral'], sum: 'imp', shot: 'evil' },
};
const STAGES = [
  { n: '陽光公園', boss: 'zking', en: ['zombie', 'zombie', 'bat', 'slime', 'fat'], obs: ['tree', 'rock'], f: ['#8fc46a', '#86ba62', '#7aac58'], w: ['#5a8a48', '#8a6a48', '#6a4e34'], cor: '#d8bf8a', v: '#3a5a38', deco: 'grass', amb: null, trap: 'spikes' },
  { n: '南瓜墓園', boss: 'pking', en: ['skeleton', 'ghost', 'zombie', 'bat', 'bomber', 'fat'], obs: ['grave', 'pumpkin'], f: ['#6a6488', '#625c80', '#565074'], w: ['#443e60', '#58507a', '#3c365a'], cor: '#8a7f9c', v: '#221e36', deco: 'grave', amb: 'rgba(30,16,70,.20)', trap: 'spikes' },
  { n: '蜘蛛洞窟', boss: 'squeen', en: ['spider', 'spider', 'bat', 'slime', 'mummy', 'skeleton'], obs: ['rock', 'web'], f: ['#96765c', '#8c6d54', '#7c5f48'], w: ['#5a4236', '#6a4c3c', '#48332a'], cor: '#a88a6a', v: '#241812', deco: 'cave', amb: 'rgba(40,16,8,.18)', trap: 'spikes' },
  { n: '冰雪山谷', boss: 'frost', en: ['icezombie', 'icezombie', 'yeti', 'ghost', 'bomber', 'skeleton'], obs: ['icerock', 'rock'], f: ['#dcecf6', '#d0e4f1', '#bfd8ea'], w: ['#a8c8e0', '#7aa6cc', '#5a86b0'], cor: '#bcd4e4', v: '#4a6f98', deco: 'snow', amb: null, trap: 'spikes' },
  { n: '火山龍穴', boss: 'dragon', en: ['imp', 'firebat', 'mummy', 'bomber', 'skeleton', 'fat'], obs: ['lavarock', 'rock'], f: ['#6e5058', '#664a52', '#583e46'], w: ['#3e2a32', '#5c3a3c', '#3a2226'], cor: '#806068', v: '#d8501e', deco: 'lava', amb: 'rgba(90,20,0,.15)', trap: 'vent' },
];
// 敵人強度(設定裡可以改):hp 生命、dmg 傷害、spd 移速、act 出手速度、cnt 數量、boss 頭目生命、bdmg 頭目傷害、fast 頭目節奏(越小越快)、heal 補血掉落、rest 打完一間補多少血、elite 隨機菁英、lead 包抄(往玩家前方幾秒的位置走)、cap 一下最多打掉多少血
// 難度看表現用的:up 怪物變強的速度(1 最快)、low 最多放鬆到幾倍、life 怪物平均活幾秒算剛好、adj 打完一間掉了 0~5%、~15%、~30%、~50%、~80%、更多血時,怪物的傷害變幾倍、lose 輸了下次變幾倍、bx 頭目的傷害跟著變強的程度(1 完全跟著)、st 每一關剛開始先放鬆到幾倍(生命、傷害)
const HARD = {
  easy: { hp: 1, dmg: 1, spd: 1, act: 1, cnt: 1, boss: 0.9, bdmg: 1, fast: 1, heal: 1, rest: 0.08, elite: 0, lead: 0, cap: 0.5, bx: 1 },
  normal: { hp: 2.7, dmg: 2.9, spd: 1.2, act: 1.68, cnt: 1.35, boss: 2.5, bdmg: 2.5, fast: 0.71, heal: 0.32, rest: 0.07, elite: 0.025, lead: 0.6, cap: 0.5, up: 0.6, low: 0.55, life: 2.6, adj: [1.25, 1.12, 1, 0.9, 0.8, 0.7], lose: 0.72, bx: 0.88, st: [0.7, 0.75] },
  hard: { hp: 4, dmg: 5, spd: 1.34, act: 2.1, cnt: 1.5, boss: 3.5, bdmg: 4.3, fast: 0.6, heal: 0.16, rest: 0.03, elite: 0.055, lead: 1.3, cap: 0.7, up: 1, low: 0.8, life: 3.4, adj: [1.45, 1.28, 1.12, 1, 0.9, 0.8], lose: 0.85, bx: 1, st: [0.8, 0.9] },
};
const hard = () => HARD[OPT.hard] || HARD.normal, bossMk = m => m > 1 ? pw(m, hard().bx) : m;
const DIFF = [{ n: '普通', k: 1, c: '#6fe87a' }, { n: '困難', k: 1.1, c: '#ffb53d' }, { n: '惡夢', k: 1.25, c: '#ff6472' }]; // k:這個難度的敵人再強幾倍
const lvOf = (stage, d) => { const s = stage < 8 ? stage : 7 + Math.ceil((stage - 7) / 2); return s + 1 + d * 5 + (d ? Math.max(0, Math.round(3 - s * 0.42)) : 0); }; // 每一關的敵人等級:困難和惡夢的第一關接在上一個難度的最後一關後面
// 第 11 級以後長慢一點:那時候玩家一級只多一成攻擊和血,怪物還照原本的速度長,惡夢的後面幾關就會突然打不動(無盡模式不放慢)
const softLv = (lv, k) => lv <= 11 || G.run && G.run.endless ? lv : 11 + (lv - 11) * k;
// 怪物塔 100 層(27 級)以後改成慢慢變強:人的裝備是一級加一點,怪物要是一直用乘的,幾百層以後血多到打不動,誰都打不過
const TWSOFT = 27, twHigh = (lv, k) => G.run && G.run.tower && lv > TWSOFT ? pw(1 + (lv - TWSOFT) / 10, k) : 0;
const enemyHpMul = lv => { const h = twHigh(lv, 1.4); return h ? enemyHpMul(TWSOFT) * h : Math.pow(1.38, softLv(lv, 0.56) - 1); }, enemyDmgMul = lv => { const h = twHigh(lv, 0.53); return h ? enemyDmgMul(TWSOFT) * h : 1.3 * Math.pow(1.215, softLv(lv, 0.66) - 1) * Math.min(1, 0.8 + lv * 0.05); }; // 最前面三關先手下留情

// ---------- 關卡內升級 ----------
const SKILLS = {
  orbit: { n: '環繞籃球', i: 'orbit', act: 1, d: l => l > 5 ? '6 顆籃球高速環繞' : (1 + l) + ' 顆籃球繞著你轉', sup: '籃球旋風' }, zap: { n: '閃電', i: 'thunder', act: 1, d: l => '定時劈 ' + (l > 5 ? 10 : l + 1) + ' 次閃電', sup: '雷神之怒' }, bomb: { n: '丟炸彈', i: 'bomb', act: 1, d: l => '自動丟 ' + (l > 5 ? 4 : Math.ceil(l / 2)) + ' 顆炸彈', sup: '核爆炸彈' },
  peel: { n: '香蕉陷阱', i: 'banana', act: 1, d: l => '在身邊放 ' + (l > 5 ? 4 : Math.ceil(l / 2)) + ' 片香蕉皮', sup: '香蕉派對' }, star: { n: '手裡劍陣', i: 'shuriken', act: 1, d: l => '向四周射出 ' + (4 + l * 2) + ' 枚手裡劍', sup: '千刃風暴' }, trail: { n: '火焰腳印', i: 'firetrail', act: 1, d: l => '走過的地方會著火,傷害 ' + (100 + l * 40) + '%', sup: '地獄之火' },
  frost: { n: '冰霜震波', i: 'frost', act: 1, d: l => '定時凍住周圍敵人 ' + (0.8 + l * 0.2).toFixed(1) + ' 秒', sup: '絕對零度' }, cloud: { n: '毒氣', i: 'cloud', act: 1, d: l => '身邊的敵人一直中毒,範圍 ' + (80 + l * 14), sup: '劇毒領域' }, boom: { n: '迴旋鏢', i: 'boomerang', act: 1, d: l => l > 5 ? '往四周丟出 5 支迴力鏢' : '自動丟 ' + Math.ceil(l / 2) + ' 支迴力鏢', sup: '迴旋風暴' },
  drone: { n: '無人機', i: 'drone', act: 1, d: l => (l > 5 ? 4 : l > 3 ? 2 : 1) + ' 台無人機幫你射擊', sup: '無人機艦隊' }, meteor: { n: '隕石', i: 'meteor', act: 1, d: l => '定時落下 ' + (l > 5 ? 6 : Math.ceil(l / 2) + 1) + ' 顆隕石', sup: '流星雨' }, beam: { n: '雷射', i: 'laser', act: 1, d: l => '定時發射' + (l > 5 ? '四方' : l > 2 ? '雙向' : '') + '雷射', sup: '毀滅光線' },
  shield: { n: '泡泡護盾', i: 'shieldorb', act: 1, d: l => '每 ' + (16 - l * 1.6).toFixed(0) + ' 秒擋住一次傷害' + (l > 5 ? ',最多存兩層' : ''), sup: '無敵泡泡' }, bowl: { n: '保齡球', i: 'bowling', act: 1, d: l => '定時滾出 ' + (l > 5 ? 5 : Math.ceil(l / 2)) + ' 顆保齡球', sup: '全倒' },
  atk: { n: '力量', i: 'atk', st: ['atk%', 12], d: () => '攻擊 +12%' }, aspd: { n: '手速', i: 'aspd', st: ['aspd', 10], d: () => '攻速 +10%' }, multi: { n: '多重攻擊', i: 'multi', max: 3, st: ['multi', 1], d: () => '遠程多射 1 發,近戰範圍變大' }, pierce: { n: '穿透', i: 'pierce', max: 3, st: ['pierce', 1], d: () => '子彈多穿過 1 個敵人' },
  crit: { n: '精準', i: 'crit', st: ['crit', 7], d: () => '暴擊率 +7%' }, critD: { n: '致命', i: 'critD', st: ['critD', 25], d: () => '暴擊傷害 +25%' }, hp: { n: '強壯', i: 'hp', st: ['hp%', 15], d: () => '最大生命 +15%,並回血' }, def: { n: '硬皮', i: 'def', st: ['def%', 20], d: () => '防禦 +20%,另加 5 點' }, mspd: { n: '跑步', i: 'mspd', max: 4, st: ['mspd', 7], d: () => '移速 +7%' },
  pick: { n: '磁力', i: 'pick', max: 4, st: ['pick', 30], d: () => '撿取範圍 +30%' }, regen: { n: '回復', i: 'regen', st: ['regen%', 0.5], d: () => '每秒回復 0.5% 生命' }, life: { n: '吸血', i: 'life', max: 4, st: ['life', 1], d: () => '吸血 +1%' }, luck: { n: '好運', i: 'luck', max: 4, st: ['luck', 12], d: () => '幸運 +12' }, area: { n: '擴大', i: 'area', st: ['area', 10], d: () => '所有範圍 +10%' },
  elem: { n: '元素之力', i: 'star', st: ['elem', 8], d: () => '火、冰、雷、毒都 +8%' }, dodge: { n: '靈活', i: 'dodge', max: 4, st: ['dodge', 5], d: () => '閃避 +5%' }, exp: { n: '用功', i: 'exp', max: 4, st: ['exp', 12], d: () => '經驗 +12%' }, dash: { n: '衝撞', i: 'dash', max: 3, st: ['dashd', 1], d: () => '衝刺會撞傷敵人,冷卻 -15%' }, thorn: { n: '尖刺', i: 'thorn', max: 4, st: ['thorn', 1], d: () => '碰到你的敵人會受傷' }, ult: { n: '大招精通', i: 'clock', max: 4, st: ['cdr', 12], d: () => '技能和大招冷卻 -12%,大招傷害 +15%' },
  skd: { n: '秘術', i: 'skd', st: ['skd', 15], d: () => '技能傷害 +15%' }, basic: { n: '重拳', i: 'basic', st: ['basic', 15], d: () => '普通攻擊傷害 +15%' }, boss: { n: '獵王', i: 'boss', max: 4, st: ['boss', 18], d: () => '對頭目和菁英傷害 +18%' }, exec: { n: '處決', i: 'exec', max: 4, st: ['exec', 25], d: () => '對生命低於 30% 的敵人傷害 +25%' },
  first: { n: '先制', i: 'first', max: 4, st: ['first', 25], d: () => '對生命 90% 以上的敵人傷害 +25%' }, run: { n: '疾風步', i: 'run', max: 4, st: ['run', 13], d: () => '移動時傷害 +13%' }, rng: { n: '千里眼', i: 'rng', max: 4, st: ['rng', 12], d: () => '武器攻擊距離 +12%' }, red: { n: '鐵壁', i: 'red', max: 4, st: ['red', 5], d: () => '受到的傷害 -5%' },
  killh: { n: '收割', i: 'killh', max: 4, st: ['killh%', 0.4], d: () => '每打倒一個敵人回復 0.4% 生命' }, low: { n: '絕境', i: 'low', max: 3, st: ['low', 30], d: () => '生命越少傷害越高,最多再 +30%' }, glass: { n: '狂戰士', i: 'glass', max: 3, st: ['atk%', 24], st2: ['hp%', -8], d: () => '攻擊 +24%,但是最大生命 -8%' },
};
for (const k in SKILLS) SKILLS[k].max = SKILLS[k].max || (SKILLS[k].act ? 6 : 5);
const MAXACT = 6;

// 訓練館永久強化
const GYM = [['hp', '生命', 3, '%'], ['atk', '攻擊', 3, '%'], ['def', '防禦', 3, '%'], ['aspd', '攻速', 1.5, '%'], ['mspd', '移速', 1, '%'], ['crit', '暴擊率', 1, '%'], ['pick', '撿取範圍', 8, '%'], ['luck', '幸運', 3, ''], ['gold', '金幣', 5, '%'], ['exp', '經驗', 3, '%'], ['skd', '技能傷害', 3, '%'], ['cdr', '冷卻縮減', 1, '%']];
const GYMMAX = 10, gymCost = l => Math.round(60 * Math.pow(1.55, l) / 10) * 10;

const ACH = [
  ['k100', '初試身手', '打倒 100 隻敵人', s => s.stat.kills, 100, 200], ['k2000', '清潔大隊', '打倒 2000 隻敵人', s => s.stat.kills, 2000, 1200], ['k10000', '傳說獵人', '打倒 10000 隻敵人', s => s.stat.kills, 10000, 6000],
  ['b1', '第一個頭目', '打倒 1 隻頭目', s => s.stat.boss, 1, 300], ['b20', '頭目剋星', '打倒 20 隻頭目', s => s.stat.boss, 20, 3000], ['crate', '拆箱高手', '打破 150 個木箱', s => s.stat.crates, 150, 600], ['chest', '尋寶專家', '打開 40 個寶箱', s => s.stat.chests, 40, 900],
  ['save', '救難英雄', '救出 10 個夥伴', s => s.stat.rescue, 10, 800], ['stage5', '屠龍勇士', '通過火山龍穴', s => s.clear[0][4] ? 1 : 0, 1, 2500], ['leg', '閃閃發光', '得到 1 件傳說裝備', s => s.stat.legend, 1, 1000], ['forge', '打鐵成精', '強化 30 次', s => s.stat.forge, 30, 900],
  ['w20', '武器收藏家', '發現 20 種武器', s => BASEK.filter(k => BASE[k].kind === 'weapon' && s.seen[k]).length, 20, 1500], ['barrel', '爆破專家', '引爆 40 個爆炸桶', s => s.stat.barrels, 40, 700], ['end10', '撐下去', '無盡模式撐過 10 分鐘', s => Math.floor(s.stat.endless / 60), 10, 2000],
];
