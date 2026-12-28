// ---------- 第三批內容:詞條、武器、裝備、套裝、特殊能力、職業、技能 ----------
{ const S3 = {
  summ: { n: '夥伴傷害', d: '夥伴、分身、砲塔和召喚物更痛', w: 0.8, af: [14, 28], pct: 1 }, sided: { n: '副武器傷害', d: '副武器更痛', w: 1, af: [14, 28], pct: 1 }, dot: { n: '持續傷害', d: '燒傷和中毒更痛', w: 0.8, af: [16, 32], pct: 1 },
  mob: { n: '清場', d: '對普通敵人的傷害', w: 1.8, af: [6, 13], pct: 1 }, near: { n: '近身', d: '對身邊敵人的傷害', w: 1.2, af: [10, 20], pct: 1 }, far: { n: '遠距', d: '對遠處敵人的傷害', w: 1.2, af: [10, 20], pct: 1 },
  ctrl: { n: '落井下石', d: '對暈眩、結冰、變慢敵人的傷害', w: 1.2, af: [10, 22], pct: 1 }, open: { n: '開戰', d: '進房間後 12 秒內的傷害', w: 1, af: [12, 26], pct: 1 }, dbl: { n: '雙重攻擊', d: '普攻有機會多打一次', w: 3, af: [3, 7], pct: 1 },
  stn: { n: '暈眩', d: '普攻有機會打暈敵人', w: 3, af: [2, 5], pct: 1 }, kbk: { n: '擊退', d: '把敵人推得更遠', w: 0.3, af: [18, 40], pct: 1 }, invt: { n: '護身', d: '受傷後無敵的時間更長', w: 0.9, af: [12, 26], pct: 1 },
  ston: { n: '採礦', d: '撿到更多強化石', w: 0.5, af: [14, 32], pct: 1 }, hdrop: { n: '好胃口', d: '更容易掉補血', w: 0.7, af: [14, 32], pct: 1 },
}; for (const k in S3) { STAT[k] = S3[k]; STATK.push(k); } }
const AFW = { atk: 1.8, hp: 1.5, def: 1.4, crit: 1.4, critD: 1.3, aspd: 1.4, skd: 1.3, basic: 1.3 }; // 詞條變多了,最基本的幾種比較常出現

{ const W3 = {
  fan: { n: '芭蕉扇', k: '近戰', pat: 'cone', d: 1.35, cd: 0.56, r: 200, arc: 1.2, kb: 420, c: 'wind', st: ['kbk', 25], t: '一搧就把敵人吹飛' }, mop: { n: '拖把', k: '近戰', pat: 'spin', d: 1.1, cd: 0.5, r: 108, kb: 90, el: 'ice', st: ['ice', 15], t: '轉一圈,把地上的怪物拖乾淨' },
  broom: { n: '大掃把', k: '近戰', pat: 'swing', d: 1.3, cd: 0.5, r: 118, arc: 3, kb: 340, st: ['mob', 10], t: '範圍很寬,掃光一大片' }, ruler: { n: '大鐵尺', k: '近戰', pat: 'thrust', d: 1.4, cd: 0.42, r: 160, w: 34, kb: 90, st: ['crit', 7], t: '又長又快,專打手心' },
  cactus: { n: '仙人掌', k: '近戰', pat: 'swing', d: 1.5, cd: 0.52, r: 102, arc: 2.2, kb: 160, st: ['refl', 60], t: '刺刺的,敵人碰你也會痛' }, flail: { n: '流星錘', k: '近戰', pat: 'spin', d: 2, cd: 0.85, r: 122, kb: 260, stun: 0.3, t: '甩一大圈,打到就暈' },
  tclaw: { n: '虎爪', k: '近戰', pat: 'swing', d: 0.72, cd: 0.18, r: 88, arc: 1.6, kb: 40, st: ['near', 12], t: '近身狂抓' }, racket: { n: '網球拍', k: '近戰', pat: 'swing', d: 1.2, cd: 0.44, r: 112, arc: 2.5, kb: 220, also: { k: '遠程', pat: 'shot', d: 0.8, cd: 0.44, r: 460, spd: 820, spr: 'yoyob', sz: 9, sc: 0.6, ev: 2 }, t: '揮拍打掉子彈,還會發球' },
  plunger: { n: '馬桶吸盤', k: '遠程', pat: 'hook', d: 2, cd: 0.72, r: 330, n2: 1, st: ['ctrl', 15], t: '啵!把敵人吸過來' }, stapler: { n: '釘書機', k: '遠程', pat: 'shot', d: 0.62, cd: 0.3, r: 420, spd: 880, spr: 'staple', n2: 2, sp: 0.1, sz: 8, pierce: 1, st: ['stn', 4], t: '一次兩根釘書針' },
  wballoon: { n: '水球', k: '遠程', pat: 'shot', d: 1.3, cd: 0.54, r: 410, spd: 560, spr: 'wbal', sz: 13, splash: 78, el: 'ice', st: ['ice', 12], t: '砸中就噴得大家濕答答' }, plane: { n: '紙飛機', k: '遠程', pat: 'shot', d: 0.85, cd: 0.32, r: 460, spd: 520, spr: 'planeb', home: 6, pierce: 2, sz: 11, st: ['mspd', 5], t: '輕輕飛,會自己轉彎' },
  eggw: { n: '生雞蛋', k: '遠程', pat: 'shot', d: 0.8, cd: 0.36, r: 400, spd: 620, spr: 'eggb', n2: 2, sp: 0.2, sz: 10, splash: 40, spin: 9, st: ['hdrop', 20], t: '一次兩顆,砸破濺滿地' }, popcorn: { n: '爆米花機', k: '遠程', pat: 'shot', d: 0.45, cd: 0.42, r: 260, spd: 620, spr: 'popc', n2: 6, sp: 0.16, sz: 10, drag: 1.2, st: ['near', 10], t: '近距離一次噴出六顆' },
  yoyo: { n: '溜溜球', k: '遠程', pat: 'boom', d: 0.95, cd: 0.46, r: 280, spd: 700, spr: 'yoyob', sz: 16, spin: 20, st: ['aspd', 6], t: '甩出去馬上收回來' }, disc: { n: '光碟片', k: '遠程', pat: 'shot', d: 0.9, cd: 0.36, r: 440, spd: 780, spr: 'discb', sz: 14, sc: 0.85, bounce: 6, spin: 18, st: ['far', 10], t: '一直彈、一直彈' },
  bell: { n: '大鈴鐺', k: '魔法', pat: 'nova', d: 1.1, cd: 0.62, r: 128, kb: 80, stun: 0.25, st: ['cdr', 8], t: '叮!附近敵人聽了會暈' }, spellbk: { n: '魔法書', k: '魔法', pat: 'shot', d: 0.75, cd: 0.56, r: 380, spd: 440, spr: 'starb', n2: 6, ring: 1, home: 4, sz: 11, spin: 8, st: ['skd', 10], t: '翻開就往四周飛出星星' },
  prism: { n: '彩虹稜鏡', k: '魔法', pat: 'beam', d: 0.8, cd: 0.62, r: 420, w: 18, n2: 3, c: '#ff8ae0', st: ['area', 6], t: '一道光分成三道' }, seedbag: { n: '種子袋', k: '魔法', pat: 'lob', d: 1.2, cd: 0.86, r: 390, spr: 'seedb', splash: 80, pool: 'thorn', st: ['regen', 0.5], t: '撒下去馬上長出荊棘' },
  globe: { n: '雪花球', k: '魔法', pat: 'lob', d: 1.4, cd: 0.95, r: 400, spr: 'globeb', splash: 92, pool: 'snow', el: 'ice', st: ['ice', 20], t: '摔破會下一場小雪,凍住敵人' }, drum: { n: '大鼓', k: '魔法', pat: 'nova', d: 2.1, cd: 1.05, r: 165, kb: 330, st: ['stand', 15], t: '咚!震開一大圈' },
}, E3 = {
  spacehelm: E_('helmet', '太空頭盔', 'hp', 21, 'far', 9, 'space'), spacesuit: E_('armor', '太空衣', 'def', 8, 'red', 2, 'space'), moonboot: E_('shoes', '月球靴', 'mspd', 8, 'dodge', 3, 'space'), planet: E_('acc', '星球吊飾', 'rng', 12, 'atk', 1.2, 'space'),
  piratehat: E_('helmet', '海盜帽', 'hp', 19, 'gold', 15, 'pirate'), piratecoat: E_('armor', '船長外套', 'def', 7, 'critD', 14, 'pirate'), pirateboot: E_('shoes', '海盜靴', 'mspd', 8, 'open', 10, 'pirate'), compass: E_('acc', '羅盤', 'crit', 7, 'luck', 8, 'pirate'),
  flowercrown: E_('helmet', '花冠', 'hp', 20, 'healb', 14, 'garden'), leafmail: E_('armor', '葉子衣', 'def', 6, 'regen', 0.7, 'garden'), rainboot: E_('shoes', '雨鞋', 'mspd', 8, 'poison', 8, 'garden'), ladybug: E_('acc', '瓢蟲別針', 'summ', 22, 'luck', 6, 'garden'),
  ghostmask: E_('helmet', '鬼面具', 'hp', 17, 'ctrl', 10, 'ghost'), ghostcloak: E_('armor', '幽靈披風', 'def', 5, 'dodge', 4, 'ghost'), ghostshoe: E_('shoes', '飄飄鞋', 'mspd', 11, 'invt', 12, 'ghost'), wisp: E_('acc', '鬼火燈籠', 'dot', 26, 'fire', 6, 'ghost'),
  chefhat: E_('helmet', '廚師帽', 'hp', 23, 'hdrop', 18, 'chef'), chefcoat: E_('armor', '廚師服', 'def', 6, 'dot', 14, 'chef'), clog: E_('shoes', '防滑鞋', 'mspd', 7, 'def', 3, 'chef'), pepper: E_('acc', '胡椒罐', 'fire', 14, 'near', 9, 'chef'),
  racehelm: E_('helmet', '賽車安全帽', 'hp', 21, 'dcd', 8, 'racer'), racesuit: E_('armor', '賽車服', 'def', 6, 'mspd', 5, 'racer'), raceshoe: E_('shoes', '賽車鞋', 'mspd', 12, 'run', 6, 'racer'), steer: E_('acc', '方向盤', 'dcd', 12, 'aspd', 6, 'racer'),
  shades: E_('helmet', '帥氣墨鏡', 'hp', 14, 'critD', 18), cape: E_('armor', '超人披風', 'def', 5, 'ultd', 18), roller: E_('shoes', '直排輪', 'mspd', 12, 'mob', 6), piggy: E_('acc', '小豬撲滿', 'gold', 26, 'ston', 20), rubik: E_('acc', '魔術方塊', 'skd', 12, 'exp', 6), teddy: E_('acc', '小熊玩偶', 'hp', 20, 'summ', 14),
};
for (const k in W3) { WPN[k] = W3[k]; BASE[k] = Object.assign({ slot: 'weapon', kind: 'weapon' }, W3[k]); BASEK.push(k); }
for (const k in E3) { EQP[k] = E3[k]; BASE[k] = Object.assign({ kind: 'eq' }, E3[k]); BASEK.push(k); } }
Object.assign(SETS, {
  space: { n: '太空套裝', b2: ['far', 18], b3: ['rng', 25] }, pirate: { n: '海盜套裝', b2: ['crit', 8], b3: ['open', 45] }, garden: { n: '花園套裝', b2: ['regen', 1.2], b3: ['summ', 60] },
  ghost: { n: '幽靈套裝', b2: ['ctrl', 20], b3: ['dodge', 12] }, chef: { n: '廚神套裝', b2: ['fire', 20], b3: ['dot', 80] }, racer: { n: '賽車套裝', b2: ['mspd', 8], b3: ['run', 28] },
});
Object.assign(SPECIAL, {
  orb: { n: '守護光球', d: '三顆光球一直繞著你轉,碰到敵人就傷害' }, ice2: { n: '寒流', d: '每 7 秒凍住附近的敵人' }, tsu: { n: '爆裂暴擊', d: '暴擊有 15% 機率引發小爆炸' }, over: { n: '滿溢', d: '血滿時的補血會變成護盾' }, chrono: { n: '時光倒流', d: '受傷時 20% 機率當作沒發生' },
  snipe: { n: '蓄力一擊', d: '每 5 秒,下一次普攻變成 4 倍傷害' }, army: { n: '援軍', d: '每進一個戰鬥房間,叫來一位夥伴幫忙 15 秒' }, ghost: { n: '亡魂', d: '打倒敵人有 15% 機率放出追人的鬼魂' }, stormw: { n: '旋風', d: '每 8 秒放出一個龍捲風' }, goldh: { n: '黃金之手', d: '身上每 200 金幣,傷害 +1%,最多 20%' }, elite: { n: '賞金獵人', d: '菁英和頭目會多掉一件裝備' },
});
Object.assign(TRAIT, {
  hitrun: { n: '追風', d: '打倒敵人後 2 秒內移速 +12%' }, crith: { n: '暴擊回血', d: '暴擊時回復 0.4% 生命' }, thick: { n: '以血養攻', d: '最大生命的 0.8% 加到攻擊' }, defatk: { n: '以守為攻', d: '防禦的 8% 加到攻擊' },
  luckd: { n: '傻人有傻福', d: '每 10 點幸運傷害 +2%,最多 16%' }, skst: { n: '連環施法', d: '放技能後 3 秒內傷害 +12%' }, ultk: { n: '大招充能', d: '打倒敵人時大招冷卻 -0.15 秒' }, saver: { n: '備用護盾', d: '每個房間第一次血量低於一半時,得到 1 層護盾' },
});
Object.assign(HEROES, {
  soccer: { n: '足球員', like: '遠程', w: 'soccer', st: { mspd: 6, kbk: 20 }, u: '射門大賽', ud: '連續射出 26 顆會反彈的足球,再踢出一顆連彈三次的巨大足球', c: '#3a9aea', cost: 800 },
  teacher: { n: '老師', like: '遠程', w: 'ruler', st: { exp: 12, crit: 5 }, u: '全班罰站', ud: '敵人全部站好不准動,打兩次手心,再用一把巨尺拍下來', c: '#6fc09a', cost: 800 },
  sumo: { n: '相撲選手', like: '近戰', w: 'glove', st: { hp: 40, red: 3 }, u: '橫綱壓頂', ud: '跳起來壓扁一大片敵人,震波和巨大手掌往四周推出去', c: '#f2c492', cost: 1200 },
  florist: { n: '花店老闆', like: '魔法', w: 'seedbag', st: { regen: 0.8, luck: 8 }, u: '花海盛開', ud: '花開滿地、花瓣亂飛,還會補血', c: '#ff9ac4', cost: 1200 },
  police: { n: '警察', like: '遠程', w: 'watergun', st: { def: 5, ctrl: 15 }, u: '全面圍捕', ud: '一整排警車衝過來,再從四面八方包圍,一起撞在中間爆炸', c: '#6a9af0', cost: 1200 },
  electric: { n: '水電工', like: '近戰', w: 'drill', st: { thunder: 14, def: 3 }, u: '全區跳電', ud: '五座電塔同時放電', c: '#ffe14d', cost: 1200 },
  barber: { n: '理髮師', like: '近戰', w: 'saber', st: { aspd: 7, crit: 4 }, u: '剪刀龍捲風', ud: '巨大剪刀飛出去轉一大圈', c: '#ff8ac0', cost: 2000 },
  dino: { n: '恐龍小子', like: '近戰', w: 'tclaw', st: { hp: 20, near: 12 }, u: '暴龍來了', ud: '巨大暴龍踩過整個畫面', c: '#6fd65a', cost: 2000 },
  diabolo: { n: '扯鈴高手', like: '遠程', w: 'yoyo', st: { aspd: 5, dodge: 3 }, u: '天女散花', ud: '18 個扯鈴到處反彈,最後巨大扯鈴砸下來一直鑽,再整個炸開', c: '#ff6a5a', cost: 2000 },
  firework: { n: '煙火師傅', like: '遠程', w: 'rocket', st: { fire: 12, area: 6 }, u: '煙火大會', ud: '22 發煙火在敵人頭上炸開', c: '#ffb04a', cost: 2000 },
  cowboy: { n: '牛仔', like: '遠程', w: 'crossbow', st: { crit: 6, critD: 20 }, u: '正午決鬥', ud: '鎖定所有敵人,一瞬間全部開槍,最後一發轟向最強的敵人', c: '#d89a5a', cost: 2000 },
  clock: { n: '鐘錶匠', like: '魔法', w: 'bell', st: { cdr: 10, dcd: 8 }, u: '時光倒流', ud: '時間停住、技能全部準備好,還會回血', c: '#ffd84d', cost: 2800 },
  fortune: { n: '占卜師', like: '魔法', w: 'starwand', st: { luck: 20, skd: 8 }, u: '星象預言', ud: '流星落滿全場,還會變出一個寶物', c: '#b07ae8', cost: 2800 },
  taoist: { n: '道士', like: '魔法', w: 'lantern', st: { fire: 8, ctrl: 12 }, u: '五雷轟頂', ud: '貼滿符咒,再叫出五道巨雷', c: '#ffd84d', cost: 2800 },
  hacker: { n: '駭客', like: '魔法', w: 'laser', st: { cdr: 7, thunder: 8 }, u: '系統當機', ud: '把敵人全部關進籠子動不了,再一起炸開,最強的那隻炸最大', c: '#4aff9a', cost: 2800 },
  vampire: { n: '吸血鬼', like: '近戰', w: 'tclaw', st: { life: 1.2, atk: 0.8 }, u: '血月降臨', ud: '血月升起,腳下的血池跟著你走,一直吸敵人的血', c: '#ff5a7a', cost: 3600 },
  alien: { n: '外星人', like: '遠程', w: 'laser', st: { rng: 12, skd: 10 }, u: '幽浮艦隊', ud: '三台幽浮在場上亂掃光束', c: '#8fe06a', cost: 3600 },
  wukong: { n: '孫悟空', like: '近戰', w: 'spear', st: { atk: 1, mspd: 6 }, u: '定海神針', ud: '三根巨大金箍棒從天上砸下來,最後一根橫著壓垮全場', c: '#ffb52e', cost: 3600 },
  shepherd: { n: '牧羊人', like: '遠程', w: 'boomerang', st: { hp: 20, kbk: 15 }, u: '山岳巨人', ud: '被雷劈中,變成像山一樣大的巨人!有第二條血,1~4 換成巨人專用的招式,血歸零或時間到就變回人', c: '#8fd06a', cost: 3600 },
});
for (const h in HEROES) { HEROES[h].s = 'h_' + h; if (!HEROK.includes(h)) HEROK.push(h); } // 每個職業都有自己的專屬技能

{ const S4 = {
  storm: { n: '雷雲', i: 'storm', act: 1, d: l => '叫出' + (l > 5 ? '兩朵' : '一朵') + '會追敵人的雷雲,一直劈閃電', sup: '超級雷雨胞' }, vine: { n: '藤蔓纏繞', i: 'vine', act: 1, d: l => '從地下長出藤蔓,抓住 ' + (1 + Math.ceil(l / 2) + (l > 5 ? 3 : 0)) + ' 群敵人', sup: '叢林暴走' }, icicle: { n: '冰柱', i: 'icicle', act: 1, d: l => '從天上掉下 ' + (2 + l + (l > 5 ? 3 : 0)) + ' 根冰柱', sup: '冰河時期' },
  blizz: { n: '暴風雪', i: 'blizz', act: 1, d: l => '在敵人中間颳起暴風雪,範圍 ' + (95 + l * 10), sup: '極地風暴' }, fring: { n: '火圈', i: 'fring', act: 1, d: l => '火焰從身邊往外擴散' + (l > 5 ? '兩次' : '') + ',範圍 ' + (130 + l * 15), sup: '太陽風暴' }, saw: { n: '電鋸輪', i: 'saw', act: 1, d: l => '放出 ' + (Math.ceil(l / 2) + (l > 5 ? 1 : 0)) + ' 個會反彈的鋸片', sup: '鋸木工廠' },
  dome: { n: '能量罩', i: 'dome', act: 1, d: l => '張開能量罩 ' + (1.6 + l * 0.2).toFixed(1) + ' 秒,擋子彈又電敵人', sup: '絕對防禦' }, gfist: { n: '巨人拳頭', i: 'gfist', act: 1, d: l => '巨大拳頭從天上砸 ' + (l > 5 ? 3 : l > 2 ? 2 : 1) + ' 下', sup: '百裂巨拳' }, missile: { n: '追蹤飛彈', i: 'missile', act: 1, d: l => '發射 ' + (2 + Math.ceil(l / 2) + (l > 5 ? 4 : 0)) + ' 枚追蹤飛彈', sup: '飛彈齊射' },
  cat: { n: '貓咪飛撲', i: 'cat', act: 1, d: l => (l > 5 ? 3 : l > 2 ? 2 : 1) + ' 隻貓咪撲上去亂抓', sup: '貓咪大軍' }, coins: { n: '撒錢', i: 'coins', act: 1, d: l => '撒出 ' + (6 + l * 2) + ' 枚金幣,「金幣」加成越高越痛', sup: '散盡家財' }, orbz: { n: '電光球', i: 'orbz', act: 1, d: l => (l > 5 ? '兩顆' : '') + '慢慢飛的電光球,一路電附近的敵人', sup: '電漿風暴' },
  // 能力
  cdr: { n: '冷靜', i: 'cdr', max: 4, st: ['cdr', 7], d: () => '技能和大招冷卻 -7%' }, healb: { n: '營養午餐', i: 'healb', max: 3, st: ['healb', 25], d: () => '所有補血效果 +25%' }, dbl: { n: '雙重攻擊', i: 'dbl', max: 4, st: ['dbl', 8], d: () => '普攻有 +8% 機率多打一次' }, ctrl: { n: '落井下石', i: 'ctrl', max: 4, st: ['ctrl', 20], d: () => '對暈眩、結冰、變慢的敵人傷害 +20%' }, dot: { n: '餘毒', i: 'dot', max: 4, st: ['dot', 30], d: () => '燒傷和中毒的傷害 +30%' },
  split: { n: '分裂彈', i: 'split', max: 3, d: l => '普攻子彈打中時 ' + l * 25 + '% 機率分裂出兩發小子彈' }, lvb: { n: '升級衝擊', i: 'lvb', max: 3, d: l => '每次升級放出衝擊波,傷害 ' + l * 1000 + '%' }, aura: { n: '冰冷氣場', i: 'aura', max: 3, d: l => '靠近你的敵人會變慢,範圍 ' + (90 + l * 35) }, seven: { n: '幸運七', i: 'seven', max: 3, d: l => '每第 7 次普攻傷害 ' + (2 + l) + ' 倍' },
  shb: { n: '破盾反擊', i: 'shb', max: 3, d: l => '護盾擋住傷害時爆炸,傷害 ' + l * 300 + '%' }, coinp: { n: '有錢就是任性', i: 'coinp', max: 3, d: l => '撿到金幣後 4 秒內傷害 +' + l * 12 + '%' }, xph: { n: '吃經驗', i: 'xph', max: 3, d: l => '每撿 10 顆經驗回復 ' + l + '% 生命' }, mark: { n: '看穿弱點', i: 'mark', max: 4, d: l => '一直打同一個敵人,傷害慢慢增加,最多 +' + l * 15 + '%' },
  critz: { n: '暴擊閃電', i: 'critz', max: 3, d: l => '暴擊有 ' + l * 10 + '% 機率劈下閃電' }, ric: { n: '彈跳彈', i: 'ric', max: 2, st: ['ric', 1], d: () => '普攻子彈多彈 1 次' }, skx: { n: '技能回音', i: 'skx', max: 3, d: l => '放技能時 ' + l * 10 + '% 機率多放一次' }, arm: { n: '破甲', i: 'arm', max: 3, d: l => '普攻打中的敵人 3 秒內受到的傷害 +' + l * 6 + '%' }, slowb: { n: '子彈時間', i: 'slowb', max: 3, d: l => '敵人的子彈速度 -' + l * 12 + '%' },
}; for (const k in S4) { S4[k].max = S4[k].max || 6; SKILLS[k] = S4[k]; } }
ACH.push(['h30', '人山人海', '擁有 30 個角色', s => HEROK.filter(h => s.own[h]).length, 30, 8000], ['w50', '兵器大師', '發現 50 種武器', s => BASEK.filter(k => BASE[k].kind === 'weapon' && s.seen[k]).length, 50, 5000], ['e60', '衣櫃爆滿', '發現 60 種裝備', s => BASEK.filter(k => BASE[k].kind !== 'weapon' && s.seen[k]).length, 60, 5000], ['h48', '全員到齊', '擁有全部角色', s => HEROK.filter(h => s.own[h]).length === HEROK.length ? 1 : 0, 1, 20000]);
