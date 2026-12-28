// ---------- 第二批內容:武器、裝備、套裝、能力、職業、怪物、頭目、關卡、技能 ----------
{ const W2 = {
  trident: { n: '三叉戟', k: '近戰', pat: 'thrust', d: 1.75, cd: 0.56, r: 168, w: 46, kb: 170, st: ['ice', 15], t: '又寬又長的海神武器' }, drill: { n: '電鑽', k: '近戰', pat: 'thrust', d: 0.52, cd: 0.13, r: 112, w: 34, kb: 15, st: ['critD', 20], t: '滋滋滋一直鑽' },
  umbrella: { n: '雨傘', k: '近戰', pat: 'swing', d: 1.35, cd: 0.5, r: 108, arc: 2.8, kb: 260, st: ['dodge', 4], t: '揮開敵人和子彈' }, candycane: { n: '拐杖糖', k: '近戰', pat: 'swing', d: 1.6, cd: 0.55, r: 106, arc: 2.2, kb: 200, st: ['luck', 10], t: '甜甜的,打人很痛' },
  flamegun: { n: '噴火器', k: '遠程', pat: 'cone', d: 0.5, cd: 0.14, r: 185, arc: 0.7, kb: 10, el: 'fire', c: 'fire', st: ['fire', 15], t: '一直噴出火焰' }, mic: { n: '麥克風', k: '魔法', pat: 'nova', d: 1.25, cd: 0.72, r: 135, kb: 220, stun: 0.12, st: ['area', 6], t: '大聲一喊,震開四周敵人' },
  dart: { n: '飛鏢', k: '遠程', pat: 'shot', d: 1.05, cd: 0.32, r: 440, spd: 900, spr: 'dartb', sz: 8, st: ['crit', 9], t: '射得快,容易暴擊' }, frisbee: { n: '飛盤', k: '遠程', pat: 'boom', d: 0.95, cd: 0.7, r: 340, spd: 600, spr: 'frisbee', n2: 2, sp: 0.5, sz: 18, sc: 0.9, spin: 14, t: '一次兩個,飛出去再飛回來' },
  candygun: { n: '糖果槍', k: '遠程', pat: 'shot', d: 0.62, cd: 0.4, r: 400, spd: 640, spr: 'candyb', n2: 3, sp: 0.18, sz: 10, sc: 0.85, bounce: 2, spin: 12, st: ['gold', 10], t: '糖果在敵人之間彈來彈去' }, milktea: { n: '珍珠奶茶', k: '遠程', pat: 'shot', d: 0.4, cd: 0.1, r: 380, spd: 760, spr: 'boba', sp: 0.16, sz: 7, st: ['regen', 0.5], t: '用吸管把珍珠噴出去' },
}, E2 = {
  divemask: E_('helmet', '潛水鏡', 'hp', 19, 'ice', 8, 'sea'), wetsuit: E_('armor', '潛水衣', 'def', 7, 'mspd', 4, 'sea'), flipper: E_('shoes', '蛙鞋', 'mspd', 9, 'area', 5, 'sea'), pearl: E_('acc', '珍珠項鍊', 'cdr', 10, 'ice', 10, 'sea'),
  candyhat: E_('helmet', '糖果帽', 'hp', 20, 'luck', 8, 'candy'), ginger: E_('armor', '薑餅外套', 'def', 6, 'regen', 0.6, 'candy'), marsh: E_('shoes', '棉花糖鞋', 'mspd', 9, 'hp', 14, 'candy'), lolli: E_('acc', '棒棒糖', 'atk', 1.7, 'healb', 14, 'candy'),
  robohelm: E_('helmet', '機器人頭盔', 'hp', 21, 'crit', 4, 'robo'), mechsuit: E_('armor', '機械裝甲', 'def', 11, 'thunder', 8, 'robo'), jetboot: E_('shoes', '噴射靴', 'mspd', 10, 'dcd', 10, 'robo'), chip: E_('acc', '超級晶片', 'aspd', 8, 'cdr', 8, 'robo'),
  luckycat: E_('acc', '招財貓', 'gold', 32, 'luck', 8), hourglass: E_('acc', '沙漏', 'cdr', 16, 'skd', 6),
};
for (const k in W2) { WPN[k] = W2[k]; BASE[k] = Object.assign({ slot: 'weapon', kind: 'weapon' }, W2[k]); BASEK.push(k); }
for (const k in E2) { EQP[k] = E2[k]; BASE[k] = Object.assign({ kind: 'eq' }, E2[k]); BASEK.push(k); } }
Object.assign(SETS, { sea: { n: '海洋套裝', b2: ['ice', 25], b3: ['area', 22] }, candy: { n: '糖果套裝', b2: ['luck', 20], b3: ['life', 3] }, robo: { n: '機械套裝', b2: ['basic', 15], b3: ['cdr', 22] } });
Object.assign(SPECIAL, {
  fall: { n: '天降隕石', d: '每 5 秒對附近敵人落下一顆隕石' }, cut: { n: '斬殺', d: '普通敵人生命低於 12% 時直接打倒' }, shell: { n: '戰利護盾', d: '每打倒 25 個敵人得到 1 層護盾' }, crit2: { n: '超暴擊', d: '暴擊有 20% 機率變成兩倍傷害' }, mine: { n: '地雷腳步', d: '衝刺時在原地留下一顆炸彈' },
});
Object.assign(TRAIT, { dodged: { n: '看穿', d: '閃避或擋住攻擊後,3 秒內傷害 +25%' }, sides: { n: '副手大師', d: '副武器傷害 +25%' }, lvheal: { n: '越級挑戰', d: '關卡裡升級時回復 24% 生命' }, few: { n: '收尾高手', d: '場上敵人少於 8 隻時傷害 +20%' } });
Object.assign(HEROES, {
  fireman: { n: '消防員', s: 'wave', like: '近戰', w: 'axe', st: { hp: 25, ice: 10 }, u: '緊急滅火', ud: '大水往四周沖開,消掉子彈並保護全隊,最後落下超大水球', c: '#ff6a4a', cost: 800 },
  painter: { n: '畫家', s: 'balloon', like: '魔法', w: 'pencil', st: { area: 8, luck: 10 }, u: '彩虹大作', ud: '畫出彩虹,七種顏料灑滿全場', c: '#ff7ac0', cost: 1200 },
  icecream: { n: '冰淇淋師傅', s: 'snowman', like: '遠程', w: 'snowball', st: { ice: 12, regen: 0.5 }, u: '巨無霸聖代', ud: '超大聖代從天而降,砸中就結冰', c: '#ffb0d8', cost: 1200 },
  tamer: { n: '馴獸師', s: 'orbit', like: '近戰', w: 'umbrella', st: { atk: 0.8, mspd: 6 }, u: '獸群狂奔', ud: '一大群獅子衝過整個畫面,最後獅王親自出馬', c: '#ffb84a', cost: 2000 },
  photo: { n: '攝影師', s: 'zap', like: '遠程', w: 'dart', st: { crit: 8, rng: 8 }, u: '笑一個!', ud: '連拍三張,全場敵人被閃到動不了,再把大照片砸在最強的頭上', c: '#fff3a0', cost: 2000 },
  calli: { n: '書法家', s: 'tornado', like: '魔法', w: 'icestaff', st: { cdr: 6, basic: 10 }, u: '墨龍出海', ud: '三條墨龍從墨水裡衝出來', c: '#8fd0ff', cost: 2800 },
  reaper: { n: '死神', s: 'spike', like: '魔法', w: 'lantern', st: { exec: 20, life: 0.5 }, u: '靈魂收割', ud: '大鐮刀掃兩圈,快倒下的直接收走,再用巨鐮劈向最強的敵人', c: '#c99aff', cost: 3600 },
});
for (const h in HEROES) if (!HEROK.includes(h)) HEROK.push(h);

// ai 多了:side 橫著走、pulse 放電、puff 膨脹射刺、roll 滾過來會反彈、laser 瞄準後射雷射、heal 幫同伴補血
{ const N = {
  crab: { n: '螃蟹', d: '橫著走繞過來,用大鉗子夾人', art: 'crab', c: ['#f0643c', '#b8402a'], hp: 48, dmg: 14, spd: 104, r: 19, xp: 2, ai: 'side' },
  jelly: { n: '水母', d: '飄過來放電,離開圈圈就沒事', art: 'jelly', c: ['#c88af0', '#f4c4ff'], hp: 32, dmg: 14, spd: 70, r: 17, xp: 2, ai: 'pulse', fly: 1 },
  puffer: { n: '河豚', d: '生氣會膨脹,向四周射出尖刺', art: 'puffer', c: ['#f2c23c', '#fff4d0', '#e09a2a'], hp: 44, dmg: 13, spd: 74, r: 18, xp: 2, ai: 'puff', shot: 'spine' },
  ginger: { n: '薑餅人', d: '跑得很快,一群一起衝過來', art: 'ginger', c: ['#c8803a', '#fff'], hp: 32, dmg: 12, spd: 122, r: 16, xp: 1, ai: 'leap' },
  donut: { n: '甜甜圈怪', d: '直直滾過來,撞到牆會反彈', art: 'donut', c: ['#ff8ac4', '#e0a05a'], hp: 62, dmg: 17, spd: 66, r: 21, xp: 3, ai: 'roll' },
  gummy: { n: '軟糖熊', d: '跳來跳去,打倒會分裂', art: 'gummy', c: ['#5ed04a', '#b0f09a'], hp: 54, dmg: 12, spd: 76, r: 18, xp: 2, ai: 'hop', death: 'split' },
  robot: { n: '機器人', d: '瞄準一下就射雷射,看到紅線快閃', art: 'robot', c: ['#8fa0b8', '#ff3d4d'], hp: 54, dmg: 14, spd: 62, r: 19, xp: 3, ai: 'laser' },
  fixer: { n: '維修無人機', d: '會幫其他怪物補血,先打它!', art: 'fixer', c: ['#eef2fa', '#5ee06a'], hp: 46, dmg: 8, spd: 96, r: 16, xp: 3, ai: 'heal', fly: 1 },
  gear: { n: '齒輪怪', d: '高速滾動,撞牆會反彈', art: 'gear', c: ['#aeb8cc', '#ff5a3a'], hp: 50, dmg: 19, spd: 78, r: 19, xp: 2, ai: 'roll' },
}; for (const k in N) EN[k] = N[k]; }
Object.assign(BOSS, {
  kraken: { n: '章魚船長', d: '腳會從地下鑽出來,還會製造漩渦', hp: 3700, dmg: 24, spd: 62, r: 56, c: '#ff7a94', moves: ['tents', 'inks', 'whirl', 'spiral', 'summon'], sum: 'jelly', shot: 'bubs' },
  cake: { n: '蛋糕魔王', d: '灑下糖果雨、滾出大甜甜圈', hp: 4200, dmg: 28, spd: 64, r: 58, c: '#ff9ac8', moves: ['candy', 'donuts', 'jump', 'lobs', 'summon'], sum: 'ginger', shot: 'evil', lob: 'cupcake' },
  mecha: { n: '鋼鐵巨兵', d: '十字雷射、追蹤飛彈、旋轉光束', hp: 4600, dmg: 29, spd: 66, r: 58, c: '#ffc42e', moves: ['cross', 'missiles', 'sweep', 'charge', 'summon'], sum: 'gear', shot: 'evil' },
});
STAGES.push(
  { n: '沉船海底', boss: 'kraken', en: ['crab', 'crab', 'jelly', 'puffer', 'slime', 'skeleton'], obs: ['coral', 'anchor', 'rock'], f: ['#6fc0c4', '#64b4bc', '#4c98a6'], w: ['#2a4f7c', '#3a6ea0', '#1e3a60'], cor: '#8aa8a0', v: '#123a58', deco: 'sea', amb: 'rgba(0,60,170,.12)', trap: 'spikes' },
  { n: '糖果王國', boss: 'cake', en: ['ginger', 'ginger', 'gummy', 'donut', 'bomber', 'puffer'], obs: ['lollip', 'cupc'], f: ['#ffdcea', '#ffd0e2', '#f4b8d0'], w: ['#e87ab0', '#a5623a', '#7a4426'], cor: '#fff0d0', v: '#b04a80', deco: 'candy', amb: null, trap: 'spikes' },
  { n: '機械工廠', boss: 'mecha', en: ['robot', 'gear', 'fixer', 'robot', 'bomber', 'mummy'], obs: ['machine', 'pipes'], f: ['#7a8498', '#727c90', '#626c80'], w: ['#3f4a60', '#545f78', '#2f384a'], cor: '#8f8a78', v: '#1c2230', deco: 'metal', amb: 'rgba(20,30,70,.14)', trap: 'zapfl' },
);
const TRAPS = { spikes: 0, vent: '#ff5a2a', zapfl: '#4ac0ff' }; // 陷阱,顏色是啟動前的光

{ const S2 = {
  tornado: { n: '龍捲風', i: 'tornado', act: 1, d: l => '定時放出 ' + (l > 5 ? 3 : l > 2 ? 2 : 1) + ' 個龍捲風,把敵人捲進去', sup: '超級颱風' }, spike: { n: '地刺', i: 'spike', act: 1, d: l => '定時從地下冒出' + (l > 5 ? '八' : l > 2 ? '三' : '一') + '排尖刺', sup: '大地怒吼' },
  hole: { n: '黑洞', i: 'hole', act: 1, d: l => '定時在敵人中間放黑洞,範圍 ' + (110 + l * 12), sup: '宇宙黑洞' }, balloon: { n: '氣球炸彈', i: 'balloon', act: 1, d: l => '定時放出 ' + (1 + Math.ceil(l / 2) + (l > 5 ? 3 : 0)) + ' 顆會追敵人的氣球', sup: '生日派對' },
  snowman: { n: '雪人幫手', i: 'snowman', act: 1, d: l => '叫出' + (l > 5 ? '兩個' : '') + '雪人幫你丟雪球', sup: '雪人兄弟' }, wave: { n: '大浪', i: 'wave', act: 1, d: l => '定時往前沖出' + (l > 5 ? '四方' : l > 2 ? '前後' : '') + '大浪,推開敵人', sup: '海嘯' },
  // 能力
  stand: { n: '穩如泰山', i: 'stand', max: 4, st: ['stand', 22], d: () => '站著不動時傷害 +22%' }, gold: { n: '招財', i: 'gold', max: 3, st: ['gold', 30], d: () => '撿到的金幣 +30%' }, refl: { n: '以牙還牙', i: 'refl', max: 3, st: ['refl', 90], d: () => '受傷時反擊附近敵人,攻擊力 +90%' },
  kboom: { n: '連鎖爆炸', i: 'kboom', max: 4, d: l => '打倒敵人有 ' + l * 7 + '% 機率爆炸' }, kstar: { n: '越戰越猛', i: 'kstar', max: 3, d: l => '每打倒 ' + (70 - l * 15) + ' 個敵人,無敵 3 秒' }, focus: { n: '專注', i: 'focus', max: 4, d: l => '沒受傷時傷害慢慢增加,最多 +' + l * 12 + '%' },
  big: { n: '巨大化', i: 'big', max: 3, st: ['hp%', 20], st2: ['area', 6], d: () => '最大生命 +20%,範圍 +6%' }, sidek: { n: '副手精通', i: 'sidek', max: 4, d: l => '副武器傷害 +' + l * 30 + '%' }, ally: { n: '好夥伴', i: 'ally', max: 3, st: ['summ', 30], d: () => '夥伴、分身、砲塔和召喚物傷害 +30%' },
}; for (const k in S2) { S2[k].max = S2[k].max || 6; SKILLS[k] = S2[k]; } }
ACH.push(['s6', '深海探險家', '通過沉船海底', s => s.clear[0][5] ? 1 : 0, 1, 3000], ['s7', '甜點終結者', '通過糖果王國', s => s.clear[0][6] ? 1 : 0, 1, 3500], ['s8', '拆除機器人', '通過機械工廠', s => s.clear[0][7] ? 1 : 0, 1, 4500], ['h15', '滿滿的隊友', '擁有 15 個角色', s => HEROK.filter(h => s.own[h]).length, 15, 3000]);
