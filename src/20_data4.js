// ---------- 第 9~12 關:沙漠金字塔、叢林神殿、雲端天空城、外星母艦 ----------
// ai 又多了:dig 鑽地、spit 吐毒液、guard 舉盾刺槍、plant 種在地上、toss 丟椰子、frog 大跳、storm 一路劈雷、swoop 俯衝、gust 吹風、tri 三連發、ufo 飛過去丟炸彈、blink 瞬間移動
Object.assign(EN, {
  scarab: { n: '聖甲蟲', d: '會鑽進沙子裡,從你腳下衝出來', art: 'scarab', c: ['#2f8fd8', '#1c4f98', '#ffcf2e'], hp: 46, dmg: 11, spd: 90, r: 17, xp: 2, ai: 'dig' },
  cobra: { n: '眼鏡蛇', d: '從遠處吐毒液,地上會留下毒池', art: 'cobra', c: ['#a45ad8', '#f4dc98', '#6a35a0'], hp: 44, dmg: 11, spd: 68, r: 17, xp: 2, ai: 'spit' },
  anubis: { n: '胡狼衛兵', d: '舉著盾牌時很難打,刺完長槍才會放下來', art: 'anubis', c: ['#4a5088', '#ffcf2e', '#31355c'], hp: 100, dmg: 15, spd: 68, r: 24, xp: 4, ai: 'guard', heavy: 1 },
  flytrap: { n: '食人花', d: '種在地上不會走,但是會鑽到你旁邊', art: 'flytrap', c: ['#ee4a7e', '#5ec04a', '#ffb0cc'], hp: 68, dmg: 11, spd: 0, r: 22, xp: 3, ai: 'plant', heavy: 1, still: 1 },
  monkey: { n: '搗蛋猴', d: '邊跑邊丟椰子,看到紅圈快閃', art: 'monkey', c: ['#a5683a', '#f2c89a'], hp: 44, dmg: 11, spd: 106, r: 17, xp: 2, ai: 'toss' },
  frog: { n: '毒箭蛙', d: '大跳過來壓人,倒下會噴毒', art: 'frog', c: ['#ffc83a', '#e8503a', '#fff4c0'], hp: 48, dmg: 11, spd: 64, r: 18, xp: 2, ai: 'frog', death: 'poison' },
  cloudy: { n: '雷雲怪', d: '打雷會一路劈過來,往旁邊閃', art: 'cloudy', c: ['#8292d0', '#5a68a0', '#c4d0f8'], hp: 50, dmg: 10, spd: 64, r: 20, xp: 3, ai: 'storm', fly: 1 },
  harpy: { n: '戰鷹', d: '繞著你飛,突然俯衝過來', art: 'harpy', c: ['#3f78d8', '#26468f', '#ffb52a'], hp: 40, dmg: 9, spd: 126, r: 17, xp: 2, ai: 'swoop', fly: 1 },
  windy: { n: '風精靈', d: '吹一口大風,把你推得遠遠的', art: 'windy', c: ['#8fe8d8', '#4ab8b0'], hp: 46, dmg: 7, spd: 80, r: 17, xp: 2, ai: 'gust', fly: 1 },
  alien: { n: '外星人', d: '拿雷射槍連射三發', art: 'alien', c: ['#7be04a', '#8a5ad8'], hp: 48, dmg: 10, spd: 76, r: 17, xp: 2, ai: 'tri' },
  ufo: { n: '小飛碟', d: '從你頭上飛過去,一路丟炸彈', art: 'ufo', c: ['#c5ccda', '#ff5ab8', '#a8f4ff'], hp: 54, dmg: 11, spd: 88, r: 21, xp: 3, ai: 'ufo', fly: 1 },
  blinker: { n: '瞬移眼', d: '會瞬間移動到你旁邊放電漿彈', art: 'blinker', c: ['#a85ae8', '#ffe14d', '#7a35c0'], hp: 46, dmg: 11, spd: 58, r: 17, xp: 3, ai: 'blink', fly: 1 },
});
Object.assign(BOSS, {
  pharaoh: { n: '法老王', d: '棺材圍攻、沙塵暴、太陽光柱', hp: 4700, dmg: 29, spd: 60, r: 54, c: '#ffc62e', moves: ['coffins', 'sandst', 'sunray', 'summon', 'spiral'], sum: 'scarab', shot: 'sunb' },
  flora: { n: '食人花女王', d: '樹根從地下冒出來,花苞還會爆炸', hp: 4900, dmg: 29, spd: 54, r: 56, c: '#ff5a92', moves: ['roots', 'buds', 'vines', 'summon', 'pollen'], sum: 'frog', shot: 'seedb' },
  roc: { n: '雷鳥王', d: '飛上天再俯衝、滿場打雷、颳大風', hp: 4900, dmg: 29, spd: 78, r: 56, c: '#7ab0ff', moves: ['feath', 'dive', 'thund', 'gale', 'summon'], sum: 'harpy', shot: 'featherb' },
  overlord: { n: '外星魔王', d: '瞬間移動、雷射網、黑洞、綁架光線', hp: 5200, dmg: 29, spd: 66, r: 58, c: '#7be04a', moves: ['warp', 'lgrid', 'bholes', 'abduct', 'spiral', 'summon'], sum: 'ufo', shot: 'plasb' },
});
STAGES.push(
  { n: '沙漠金字塔', boss: 'pharaoh', en: ['scarab', 'scarab', 'cobra', 'anubis', 'mummy', 'bomber'], obs: ['cactusp', 'obelisk', 'rock'], f: ['#e6c688', '#b8864a', '#d8b070'], w: ['#8a5a30', '#c8965a', '#6a4424'], deco: 'desert', trap: 'sunpl' },
  { n: '叢林神殿', boss: 'flora', en: ['monkey', 'frog', 'flytrap', 'monkey', 'spider', 'cobra'], obs: ['totem', 'bigleaf', 'bigleaf'], f: ['#5f7a58', '#3f7a52', '#668260'], w: ['#24503a', '#4f6a50', '#173626'], deco: 'jungle', trap: 'thornv' },
  { n: '雲端天空城', boss: 'roc', en: ['harpy', 'cloudy', 'windy', 'harpy', 'bat', 'ghost'], obs: ['column', 'cloudp'], f: ['#f2ead8', '#5a9ad8', '#ece2cc'], w: ['#3a62b0', '#9cc8f0', '#2a4a88'], deco: 'cloud', trap: 'zapcl' },
  { n: '外星母艦', boss: 'overlord', en: ['alien', 'alien', 'ufo', 'blinker', 'gear', 'robot'], obs: ['gemp', 'pod'], f: ['#3d3a66', '#544a94', '#44416e'], w: ['#1c1838', '#3a3468', '#120e28'], deco: 'space', trap: 'plasma' },
);
Object.assign(TRAPS, { sunpl: '#ffb52a', thornv: '#8ee04a', zapcl: '#ffe14d', plasma: '#ff5ab8' });
ACH.push(['s9', '金字塔探險隊', '通過沙漠金字塔', s => s.clear[0][8] ? 1 : 0, 1, 5000], ['s10', '叢林求生王', '通過叢林神殿', s => s.clear[0][9] ? 1 : 0, 1, 5500], ['s11', '飛上雲端', '通過雲端天空城', s => s.clear[0][10] ? 1 : 0, 1, 6000], ['s12', '保衛地球', '通過外星母艦', s => s.clear[0][11] ? 1 : 0, 1, 8000]);
