// ---------- 第四批:15 個新角色 ----------
Object.assign(HEROES, {
  boba: { n: '手搖飲店員', like: '遠程', w: 'milktea', st: { luck: 8, ctrl: 10 }, u: '珍奶大洪水', ud: '巨大的珍珠奶茶從天上倒下來,奶茶往四面沖,大珍珠滾滿全場,最後整杯砸下去', c: '#e0a060', cost: 2000 },
  golf: { n: '高爾夫球手', like: '遠程', w: 'baseball', st: { crit: 6, rng: 10 }, u: '發球機失控', ud: '發球機壞掉,小白球像下雨一樣落下來,最後一顆超大的高爾夫球砸在正中間', c: '#5ac86a', cost: 2000 },
  builder: { n: '建築工人', like: '近戰', w: 'hammer', st: { def: 5, hp: 12 }, u: '拆除大隊', ud: '巨大的鐵球綁在吊車上左右甩,來回掃四次,最後鏈子斷掉、整顆砸下來', c: '#ffb52e', cost: 2000 },
  libr: { n: '圖書館員', like: '魔法', w: 'spellbk', st: { cdr: 6, exp: 8 }, u: '禁書封印', ud: '地上翻開一本超大的書,把敵人吸進書頁裡綁住,然後「啪」一聲用力闔上', c: '#5a9ae0', cost: 2000 },
  racer: { n: '賽車手', like: '遠程', w: 'rocket', st: { mspd: 10, near: 6 }, u: '冠軍衝刺', ud: '一整排賽車從旁邊衝過來,一波接一波輾過敵人,最後衝線爆出滿天火花', c: '#f04a34', cost: 2800 },
  lion: { n: '舞獅少年', like: '近戰', w: 'drum', st: { near: 8, crit: 5 }, u: '獅王採青', ud: '超大的獅頭跳進場,跳到哪裡咬到哪裡,最後一口咬下去,鞭炮炸滿全場', c: '#ff5a3a', cost: 2800 },
  taiko: { n: '太鼓手', like: '近戰', w: 'drum', st: { area: 8, aspd: 5 }, u: '神鳴大太鼓', ud: '巨大的太鼓立在中間,鼓棒越打越快,一圈圈震波往外推,最後一下連雷都打下來', c: '#4a8af0', cost: 2800 },
  rabbit: { n: '月兔', like: '近戰', w: 'hammer', st: { regen: 0.6, area: 6 }, u: '滿月墜落', ud: '一整顆月亮慢慢掉下來,影子越來越大,砸到地上時爆出滿地星光', c: '#ffd45a', cost: 2800 },
  skier: { n: '滑雪選手', like: '遠程', w: 'globe', st: { ice: 12, mspd: 8 }, u: '大雪崩', ud: '整片雪從旁邊沖下來,把敵人通通埋住,最後一顆巨大雪球從雪堆上滾過去', c: '#8fe0ff', cost: 2800 },
  jewel: { n: '寶石匠', like: '魔法', w: 'prism', st: { crit: 6, gold: 12 }, u: '鑽石光芒', ud: '巨大的鑽石浮在天上,射出六道會轉的彩色光,最後掉下來碎成滿天寶石', c: '#6ae0ff', cost: 2800 },
  clown: { n: '雜技小丑', like: '遠程', w: 'popcorn', st: { luck: 10, dodge: 4 }, u: '馬戲團大砲', ud: '推出一門超大的彩色大砲,連續轟出馬戲球,最後大砲自己爆成滿天彩帶', c: '#ffc22e', cost: 2800 },
  gamer: { n: '電競選手', like: '遠程', w: 'laser', st: { aspd: 7, crit: 4 }, u: '像素艦隊', ud: '一整隊像素太空船傳送過來,對著地面一直掃射,最後丟下一顆像素大炸彈', c: '#36e0a0', cost: 3600 },
  puppet: { n: '木偶師', like: '遠程', w: 'yoyo', st: { ally: 14, cdr: 5 }, u: '巨人木偶', ud: '天上垂下一尊巨大的提線木偶,哪裡敵人多就踩哪裡,最後線斷掉、整尊壓下來', c: '#b07af0', cost: 3600 },
  dragoon: { n: '龍騎士', like: '近戰', w: 'spear', st: { fire: 12, def: 4 }, u: '雙龍天降', ud: '一條火龍和一條冰龍繞著敵人盤旋,越繞越緊,再一起衝上天、往下俯衝炸開', c: '#ff7a3a', cost: 3600 },
  wolf: { n: '狼人', like: '近戰', w: 'tclaw', st: { life: 0.8, mspd: 8 }, u: '滿月狂化', ud: '滿月升起,狼影在敵人之間閃來閃去亂抓一通,最後兩道巨大爪痕交叉撕開', c: '#8fb4ff', cost: 3600 },
});
const NEWH5 = ['boba', 'golf', 'builder', 'libr', 'racer', 'lion', 'taiko', 'rabbit', 'skier', 'jewel', 'clown', 'gamer', 'puppet', 'dragoon', 'wolf'];
for (const h of NEWH5) { HEROES[h].s = 'h_' + h; HEROK.push(h); }
