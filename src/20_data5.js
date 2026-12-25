// ---------- 第三批:11 個新角色、8 個通用技能 ----------
Object.assign(HEROES, {
  dknight: { n: '黑騎士', like: '近戰', w: 'katana', st: { atk: 1, critD: 20 }, u: '日蝕', ud: '黑影蓋住太陽,把敵人吸到一起,八把影子劍一把一把插下來,最後巨大魔劍砸在中間,黑紫色劍氣往四面飛', c: '#a05af0', cost: 3600 },
  necro: { n: '亡靈法師', like: '魔法', w: 'spellbk', st: { skd: 10, life: 0.6 }, u: '骷髏王降臨', ud: '巨大的骷髏王從地下爬出來,兩隻骨手輪流砸,再張嘴噴出綠色魂火', c: '#3ad0a8', cost: 2800 },
  mermaid: { n: '美人魚', like: '魔法', w: 'mic', st: { ctrl: 15, regen: 0.6 }, u: '大鯨魚來了', ud: '漩渦把敵人捲在一起,巨大鯨魚從水裡跳起來,整隻壓下去', c: '#4ac8d8', cost: 2800 },
  steam: { n: '蒸汽發明家', like: '近戰', w: 'chainsaw', st: { def: 5, near: 10 }, u: '蒸汽列車', ud: '齒輪傳送門打開,一整列火車衝出來輾過敵人,來回跑兩趟', c: '#d8863a', cost: 2800 },
  cosmo: { n: '時空旅人', like: '遠程', w: 'disc', st: { cdr: 7, crit: 5 }, u: '銀河誕生', ud: '敵人被捲進一個銀河裡轉圈圈,銀河縮成一個小點,再爆成超新星', c: '#8a7aff', cost: 3600 },
  yuki: { n: '雪女', like: '魔法', w: 'globe', st: { ice: 16, area: 6 }, u: '極光結界', ud: '天空掛滿極光,所有敵人凍進水晶裡,再一口氣全部碎掉', c: '#9fe4ff', cost: 3600 },
  witch: { n: '女巫', like: '魔法', w: 'poison', st: { poison: 12, luck: 8 }, u: '青蛙詛咒', ud: '畫出大魔法陣,把敵人通通變成青蛙(受到的傷害變 1.5 倍),再砸下一顆巨大南瓜', c: '#ff9a3d', cost: 2000 },
  medusa: { n: '蛇髮女妖', like: '遠程', w: 'bow', st: { poison: 10, ctrl: 15 }, u: '邪眼', ud: '巨大的眼睛在天上張開,看到誰,誰就變成石頭,最後全部碎掉', c: '#5ac85a', cost: 2800 },
  robot: { n: '機器人', like: '遠程', w: 'flamegun', st: { basic: 8, def: 4 }, u: '全彈發射', ud: '無敵站定、開始充電,放出超粗光束轉一整圈,同時射出一堆飛彈', c: '#4ae0d0', cost: 3600 },
  smith: { n: '鐵匠', like: '近戰', w: 'hammer', st: { fire: 12, red: 3 }, u: '千劍熔爐', ud: '巨大鐵砧砸下來,大鐵鎚連敲三下,燒紅的劍跟著火花落滿全場', c: '#ff7a3a', cost: 2000 },
  weather: { n: '氣象主播', like: '魔法', w: 'lightning', st: { thunder: 10, area: 8 }, u: '颱風過境', ud: '叫來一個超大颱風,把敵人捲進去一直轉,最後打雷、全部甩出去', c: '#5ab4ff', cost: 2800 },
});
const NEWH = ['dknight', 'necro', 'mermaid', 'steam', 'cosmo', 'yuki', 'witch', 'medusa', 'robot', 'smith', 'weather'];
for (const h of NEWH) { HEROES[h].s = 'h_' + h; HEROK.push(h); }
{ const S5 = {
  pulsar: { n: '脈衝星', i: 'pulsar', act: 1, d: l => '丟出一顆旋轉的星星,' + (l > 5 ? 4 : 2) + ' 道光束掃過四周', sup: '毫秒脈衝' }, spook: { n: '小幽靈', i: 'spook', act: 1, d: l => (l > 5 ? 6 : 1 + Math.ceil(l / 2)) + ' 隻小幽靈穿過敵人,被碰到的會嚇到變慢', sup: '百鬼夜行' },
  shroom: { n: '毒蘑菇', i: 'shroom', act: 1, d: l => '在敵人腳下長出 ' + (l > 5 ? 4 : l > 2 ? 2 : 1) + ' 朵毒蘑菇,脹大之後噴出毒孢子', sup: '毒菇森林' }, whelp: { n: '小火龍', i: 'whelp', act: 1, d: l => '叫出' + (l > 5 ? '兩隻' : '一隻') + '小火龍,飛到敵人旁邊噴火', sup: '雙龍出海' },
  geyz: { n: '間歇泉', i: 'geyz', act: 1, d: l => '地下噴出 ' + (l > 5 ? 4 : l > 2 ? 2 : 1) + ' 道大水柱,把敵人沖上天', sup: '溫泉大爆發' }, alchem: { n: '煉金陣', i: 'alchem', act: 1, d: l => '畫出煉金陣,發動時金光炸開,敵人會掉金幣,範圍 ' + (96 + l * 8), sup: '點石成金' },
  firebl: { n: '火球術', i: 'firebl', act: 1, d: l => '丟出 ' + (l > 5 ? 5 : Math.ceil(l / 2)) + ' 顆大火球,打中就爆炸', sup: '烈焰流星' }, flutter: { n: '療癒蝴蝶', i: 'flutter', act: 1, d: l => (l > 5 ? 5 : 1 + Math.ceil(l / 2)) + ' 隻蝴蝶飛去碰敵人,每碰一下幫你回一點血', sup: '蝴蝶花園' },
}; for (const k in S5) { S5[k].max = 6; SKILLS[k] = S5[k]; } }
