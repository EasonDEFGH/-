// ---------- 專屬攻擊:每個職業的普攻固定是自己的招式,關卡裡強化 4 次就會進化 ----------
// pat 多了:cone 扇形潑灑、stream 水柱、hook 釣竿、nova 一圈音波。also:同時再放一招。g:第 2 次強化的效果(n 多一發、r 變大、s 變快)
const own_ = (art, n, t, a, en, et, b) => ({ art, n, t, a, en, et, b });
const OWN = {
  batter: own_('bat', '全力揮棒', '大力揮擊,把敵人打飛', { k: '近戰', pat: 'swing', d: 1.5, cd: 0.52, r: 102, arc: 2.3, kb: 300 },
    '全壘打王', '揮棒範圍變大,還會打出 3 顆穿透棒球', { k: '近戰', pat: 'swing', d: 1.9, cd: 0.5, r: 126, arc: 3, kb: 420, also: { k: '遠程', pat: 'shot', d: 1, cd: 0.5, r: 460, spd: 860, spr: 'baseball', n2: 3, sp: 0.26, sz: 11, sc: 0.7, spin: 14, pierce: 2, kb: 260 } }),
  archer: own_('bow', '神準弓箭', '射得遠,能穿透', { k: '遠程', pat: 'shot', d: 1.5, cd: 0.52, r: 480, spd: 780, spr: 'arrow', pierce: 1 },
    '穿雲箭', '一次三箭,貫穿一整排敵人', { k: '遠程', pat: 'shot', d: 1.45, cd: 0.48, r: 560, spd: 920, spr: 'arrow', n2: 3, sp: 0.16, sc: 1.25, pierce: 5 }),
  hooper: own_('basketball', '傳球砸怪', '丟出籃球,在敵人之間彈來彈去', { k: '遠程', pat: 'shot', d: 1.35, cd: 0.58, r: 420, spd: 540, spr: 'basketball', bounce: 4, sz: 14, sc: 0.8, spin: 7, kb: 180, g: 'n' },
    '火焰三分球', '三顆著火的籃球,彈更多次', { k: '遠程', pat: 'shot', d: 1.2, cd: 0.55, r: 480, spd: 620, spr: 'fireb', n2: 3, sp: 0.35, bounce: 8, sz: 17, spin: 9, kb: 220, el: 'fire' }),
  ninja: own_('shuriken', '手裡劍', '一次丟出三枚', { k: '遠程', pat: 'shot', d: 0.78, cd: 0.42, r: 400, spd: 700, spr: 'shuriken', n2: 3, sp: 0.2, sz: 9, sc: 0.62, spin: 20 },
    '風魔手裡劍', '兩枚巨大手裡劍,飛出去再飛回來', { k: '遠程', pat: 'boom', d: 1.15, cd: 0.5, r: 380, spd: 640, spr: 'shuriken', n2: 2, sp: 0.5, sz: 32, sc: 1.7, spin: 22 }),
  mage: own_('lightning', '連鎖閃電', '閃電在敵人之間跳', { k: '魔法', pat: 'chain', d: 1.25, cd: 0.68, r: 380, n2: 4 },
    '雷神之鎚', '一次跳 12 個敵人,傷害更高', { k: '魔法', pat: 'chain', d: 1.8, cd: 0.6, r: 420, n2: 12 }),
  chef: own_('pan', '平底鍋', '敲暈敵人', { k: '近戰', pat: 'swing', d: 1.7, cd: 0.6, r: 94, arc: 2.3, kb: 200, stun: 0.25 },
    '烈火大鍋', '揮鍋時噴出一大片火焰', { k: '近戰', pat: 'swing', d: 1.9, cd: 0.56, r: 112, arc: 2.7, kb: 220, stun: 0.3, also: { k: '近戰', pat: 'cone', d: 1.2, cd: 0.56, r: 210, arc: 1.3, kb: 60, el: 'fire', c: 'fire' } }),
  engineer: own_('nailgun', '釘槍', '噠噠噠連續射釘子', { k: '遠程', pat: 'shot', d: 0.52, cd: 0.12, r: 430, spd: 900, spr: 'nail', sp: 0.12, sz: 7, g: 's' },
    '加特林釘槍', '兩排釘子狂掃,還能穿透', { k: '遠程', pat: 'shot', d: 0.46, cd: 0.075, r: 470, spd: 980, spr: 'nail', n2: 2, sp: 0.16, sz: 8, pierce: 2 }),
  nurse: own_('syringe', '打針', '射出針筒,打到會中毒', { k: '遠程', pat: 'shot', d: 1.35, cd: 0.5, r: 430, spd: 720, spr: 'syr', pierce: 1, sz: 10, el: 'poison' },
    '超大針筒', '貫穿全部敵人,每打到一個就回一點血', { k: '遠程', pat: 'shot', d: 2.4, cd: 0.6, r: 540, spd: 620, spr: 'syr', sc: 2, sz: 26, pierce: 99, el: 'poison', hl: 0.004 }),
  priest: own_('holywater', '潑聖水', '往前潑出一片聖水,把敵人沖開', { k: '遠程', pat: 'cone', d: 1.35, cd: 0.5, r: 190, arc: 1.15, kb: 130, el: 'ice', c: 'water' },
    '聖水水管', '水管強力噴射,一直沖、一直推', { k: '遠程', pat: 'stream', d: 0.66, cd: 0.08, r: 430, w: 44, kb: 40, el: 'ice' }),
  lumber: own_('axe', '劈柴斧頭', '又重又痛的大揮砍', { k: '近戰', pat: 'swing', d: 2.2, cd: 0.7, r: 104, arc: 2.6, kb: 180 },
    '迴旋飛斧', '揮砍時再丟出兩把飛斧', { k: '近戰', pat: 'swing', d: 2.4, cd: 0.64, r: 122, arc: 3, kb: 200, also: { k: '遠程', pat: 'boom', d: 1.2, cd: 0.64, r: 340, spd: 600, spr: 'axe', n2: 2, sp: 0.6, sz: 24, sc: 1.1, spin: 18 } }),
  boxer: own_('glove', '快速連拳', '左一拳右一拳,打個不停', { k: '近戰', pat: 'thrust', d: 0.95, cd: 0.2, r: 104, w: 52, kb: 130 },
    '火箭飛拳', '拳頭飛出去,一次打穿好幾個', { k: '遠程', pat: 'shot', d: 1.6, cd: 0.17, r: 400, spd: 760, spr: 'fist', sp: 0.08, sz: 17, pierce: 2, kb: 260 }),
  samurai: own_('katana', '武士刀', '出刀又快又利', { k: '近戰', pat: 'swing', d: 1.15, cd: 0.38, r: 118, arc: 2.1, kb: 80 },
    '居合劍氣', '每一刀都會飛出穿透劍氣', { k: '近戰', pat: 'swing', d: 1.5, cd: 0.36, r: 130, arc: 2.4, kb: 90, also: { k: '遠程', pat: 'shot', d: 1.05, cd: 0.36, r: 420, spd: 680, spr: 'swave', sz: 30, pierce: 99, kb: 60 } }),
  knight: own_('lance', '騎士長槍', '刺穿一整排敵人', { k: '近戰', pat: 'thrust', d: 1.9, cd: 0.56, r: 184, w: 36, kb: 240 },
    '聖光龍槍', '長槍更長更粗,還會射出聖光', { k: '近戰', pat: 'thrust', d: 2.8, cd: 0.52, r: 230, w: 62, kb: 280, also: { k: '遠程', pat: 'beam', d: 1.2, cd: 0.52, r: 460, w: 30, c: '#ffd84d' } }),
  pirate: own_('cannon', '手持大砲', '砲彈打到就爆炸', { k: '遠程', pat: 'shot', d: 2.3, cd: 0.95, r: 460, spd: 560, spr: 'cball', splash: 88, sz: 13, kb: 260 },
    '三連巨砲', '一次三顆砲彈,爆炸更大', { k: '遠程', pat: 'shot', d: 2.7, cd: 0.88, r: 500, spd: 620, spr: 'cball', n2: 3, sp: 0.3, splash: 112, sz: 16, sc: 1.2, kb: 300 }),
  scientist: own_('flask', '丟燒瓶', '摔破後留下一灘強酸', { k: '魔法', pat: 'lob', d: 0.68, cd: 0.85, r: 390, spr: 'flask', splash: 82, pool: 'poison', el: 'poison' },
    '連鎖反應', '三瓶一起丟,爆炸後還留下強酸', { k: '魔法', pat: 'lob', d: 0.85, cd: 0.8, r: 420, spr: 'flask', n2: 3, splash: 96, pool: 'acid', el: 'poison' }),
  fisher: own_('rod', '甩釣竿', '鉤住敵人拉過來,還會暈一下', { k: '遠程', pat: 'hook', d: 2.4, cd: 0.62, r: 340, n2: 1 },
    '大漁網', '丟出漁網,把一群敵人網在一起', { k: '遠程', pat: 'lob', d: 2.2, cd: 0.85, r: 400, spr: 'netb', splash: 150, pool: 'net' }),
  farmer: own_('chicken', '丟雞', '雞會自己追著敵人啄', { k: '遠程', pat: 'shot', d: 1.3, cd: 0.56, r: 420, spd: 360, spr: 'chicken', home: 7, sz: 15, sc: 0.9, pierce: 1, up: 1 },
    '雞群出動', '一次放出 4 隻雞,雞蛋還會爆炸', { k: '遠程', pat: 'shot', d: 1.15, cd: 0.6, r: 480, spd: 400, spr: 'chicken', n2: 4, sp: 0.5, home: 8, sz: 16, splash: 60, up: 1 }),
  magician: own_('cards', '飛牌', '三張撲克牌自己找目標', { k: '遠程', pat: 'shot', d: 0.8, cd: 0.44, r: 420, spd: 620, spr: 'card', n2: 3, sp: 0.22, home: 4, sz: 10, spin: 14 },
    '滿天飛牌', '向四面八方射出 10 張牌', { k: '遠程', pat: 'shot', d: 0.85, cd: 0.46, r: 440, spd: 600, spr: 'card', n2: 10, ring: 1, home: 5, sz: 12, sc: 1.2, spin: 16, pierce: 1 }),
  astronaut: own_('laser', '雷射槍', '一條線全部打穿', { k: '遠程', pat: 'beam', d: 1.35, cd: 0.58, r: 480, w: 22, c: '#ff3d6e' },
    '銀河光束', '三道粗大的雷射一起射', { k: '遠程', pat: 'beam', d: 1.4, cd: 0.52, r: 560, w: 34, n2: 3, c: '#6fe0ff' }),
  rocker: own_('guitar', '電吉他', '用音符攻擊', { k: '遠程', pat: 'shot', d: 0.98, cd: 0.52, r: 390, spd: 440, spr: 'note', n2: 3, sp: 0.4, sz: 13, pierce: 2, wave: 1 },
    '重低音音爆', '音波震開四周敵人,再射出 5 個音符', { k: '遠程', pat: 'nova', d: 1.4, cd: 0.56, r: 190, kb: 260, stun: 0.15, also: { k: '遠程', pat: 'shot', d: 0.8, cd: 0.56, r: 420, spd: 460, spr: 'note', n2: 5, sp: 0.4, sz: 14, pierce: 3, wave: 1 } }),
  bee: own_('beehive', '放蜜蜂', '蜜蜂會追著敵人叮', { k: '遠程', pat: 'shot', d: 0.7, cd: 0.4, r: 420, spd: 400, spr: 'beeb', n2: 2, sp: 1, home: 10, sz: 11, el: 'poison', up: 1 },
    '蜂后軍團', '一次 5 隻毒蜜蜂,叮完一個再叮下一個', { k: '遠程', pat: 'shot', d: 0.66, cd: 0.4, r: 480, spd: 460, spr: 'beeb', n2: 5, sp: 0.6, home: 11, sz: 12, sc: 1.15, pierce: 1, el: 'poison', up: 1 }),
  delivery: own_('pizza', '飛盤披薩', '披薩飛出去還會飛回來', { k: '遠程', pat: 'boom', d: 1.1, cd: 0.72, r: 340, spd: 580, spr: 'pizza', sz: 19, spin: 12 },
    '熱騰騰大披薩', '兩片燙到著火的巨大披薩', { k: '遠程', pat: 'boom', d: 1.3, cd: 0.62, r: 380, spd: 620, spr: 'pizza', n2: 2, sp: 0.5, sz: 34, sc: 1.8, spin: 12, el: 'fire' }),
  miner: own_('pickaxe', '十字鎬', '敲地板震暈附近敵人', { k: '近戰', pat: 'slam', d: 2.7, cd: 0.82, r: 96, kb: 220, stun: 0.35 },
    '爆破專家', '敲地板的同時丟出兩捆炸藥', { k: '近戰', pat: 'slam', d: 3, cd: 0.78, r: 120, kb: 260, stun: 0.4, also: { k: '魔法', pat: 'lob', d: 1.7, cd: 0.78, r: 380, spr: 'tnt', n2: 2, splash: 110, kb: 260 } }),
  fireman: own_('foam', '滅火器', '一直噴出泡沫,讓敵人變慢', { k: '遠程', pat: 'cone', d: 0.5, cd: 0.15, r: 200, arc: 0.85, kb: 45, el: 'ice', c: 'foam' },
    '泡沫大砲', '噴得更廣,還會射出會爆開的大泡沫', { k: '遠程', pat: 'cone', d: 0.5, cd: 0.14, r: 235, arc: 1.25, kb: 60, el: 'ice', c: 'foam', also: { k: '遠程', pat: 'shot', d: 0.55, cd: 0.14, r: 440, spd: 560, spr: 'foamb', sz: 15, splash: 74, kb: 160, el: 'ice', ev: 3 } }),
  painter: own_('brush', '潑顏料', '甩出顏料,在地上留下彩色的一灘', { k: '魔法', pat: 'lob', d: 0.95, cd: 0.66, r: 390, spr: 'paintb', splash: 78, pool: 'paint' },
    '七彩潑墨', '一次甩出三灘不同顏色的顏料', { k: '魔法', pat: 'lob', d: 1, cd: 0.62, r: 430, spr: 'paintb', n2: 3, splash: 92, pool: 'paint' }),
  icecream: own_('cone', '丟冰淇淋球', '砸中就濺開,敵人會變慢或結冰', { k: '遠程', pat: 'shot', d: 1.35, cd: 0.52, r: 420, spd: 600, spr: 'scoop', sz: 14, splash: 58, kb: 120, spin: 5, el: 'ice' },
    '三球豪華冰', '一次三球,炸得更大', { k: '遠程', pat: 'shot', d: 1.3, cd: 0.5, r: 470, spd: 640, spr: 'scoop', n2: 3, sp: 0.24, sz: 17, sc: 1.2, splash: 74, kb: 150, spin: 5, el: 'ice' }),
  tamer: own_('whip', '長鞭', '啪!甩得又遠又快', { k: '近戰', pat: 'thrust', d: 1.35, cd: 0.4, r: 205, w: 44, kb: 110, stun: 0.12, wh: 1 },
    '獅子出擊', '甩鞭時叫出獅子撲向敵人', { k: '近戰', pat: 'thrust', d: 1.7, cd: 0.38, r: 235, w: 56, kb: 130, stun: 0.15, wh: 1, also: { k: '遠程', pat: 'shot', d: 1.5, cd: 0.38, r: 460, spd: 470, spr: 'lion', sz: 24, sc: 0.9, home: 6, pierce: 3, kb: 240, up: 1, ev: 2 } }),
  photo: own_('camera', '閃光燈', '喀嚓一閃,敵人看不見會呆住', { k: '遠程', pat: 'cone', d: 1.5, cd: 0.6, r: 235, arc: 0.95, kb: 60, stun: 0.3, c: 'flash' },
    '專業大閃燈', '閃光又大又遠,還會射出三顆光球', { k: '遠程', pat: 'cone', d: 1.9, cd: 0.56, r: 290, arc: 1.3, kb: 90, stun: 0.4, c: 'flash', also: { k: '遠程', pat: 'shot', d: 0.9, cd: 0.56, r: 480, spd: 620, spr: 'starb', n2: 3, sp: 0.5, sz: 13, home: 7, pierce: 1, spin: 8 } }),
  calli: own_('mbrush', '毛筆揮毫', '甩出墨水筆畫,穿過整排敵人', { k: '魔法', pat: 'shot', d: 1.3, cd: 0.54, r: 400, spd: 560, spr: 'inkw', sz: 24, pierce: 99, kb: 80 },
    '筆走龍蛇', '筆畫變成兩條會追敵人的墨龍', { k: '魔法', pat: 'shot', d: 1.45, cd: 0.56, r: 520, spd: 520, spr: 'inkd', n2: 2, sp: 0.7, sz: 28, pierce: 99, home: 4, wave: 1, kb: 110 }),
  reaper: own_('scythe', '大鐮刀', '範圍超大,每砍到一個就回一點血', { k: '近戰', pat: 'swing', d: 1.7, cd: 0.68, r: 132, arc: 3.2, kb: 90, hl: 0.002 },
    '勾魂鐮刀', '鐮刀轉一整圈,還放出三個鬼魂', { k: '近戰', pat: 'spin', d: 1.85, cd: 0.64, r: 152, kb: 110, hl: 0.003, also: { k: '遠程', pat: 'shot', d: 0.9, cd: 0.62, r: 480, spd: 360, spr: 'ghostb', n2: 3, sp: 1.2, sz: 15, home: 7, pierce: 2, up: 1 } }),
};
const OWNMAX = 4, ownId = (h, ev) => (ev ? 'x_' : 'o_') + h, SIDE = 0.35; // SIDE:副武器的傷害比例
for (const h in OWN) for (const ev of [0, 1]) { const O = OWN[h]; WPN[ownId(h, ev)] = Object.assign({ art: ev && { priest: 'hose', fisher: 'netw' }[h] || O.art, own: 1, n: ev ? O.en : O.n, t: ev ? O.et : O.t }, ev ? O.b : O.a); }
const ownLv = p => p.pas && p.pas.own || 0;
const ownStart = h => SV.lv[h].l >= 25 ? 2 : SV.lv[h].l >= 10 ? 1 : 0; // 角色等級夠高,開場就強化過
function ownW(p) { // 算出目前的專屬攻擊
  const l = ownLv(p), ev = l >= OWNMAX; p.wid = ownId(p.h, ev); const W = Object.assign({}, WPN[p.wid]), rg = 1 + p.s.rng / 100; W.d *= ev ? 1.2 : 1 + l * 0.14; W.r *= rg;
  if (W.also) W.also = Object.assign({}, W.also, { r: W.also.r * rg, d: W.also.d * 1.2 });
  if (!ev && l >= 2) { const g = W.g || (W.k === '近戰' || W.pat === 'cone' ? 'r' : 'n'); if (g === 'n') W.n2 = (W.n2 || 1) + 1; else if (g === 's') W.cd *= 0.8; else { W.r *= 1.14; if (W.arc) W.arc *= 1.12; if (W.w) W.w *= 1.25; } } p.W = W;
}
SKILLS.own = { n: '專屬攻擊', i: 'atk', max: OWNMAX, d: l => l >= OWNMAX ? '專屬攻擊進化成最終型態!' : '強化角色的專屬攻擊,強化 ' + OWNMAX + ' 次會進化' };
// 升級卡片用:專屬攻擊的名稱和圖示要看是誰
function skV(k, p) { if (k !== 'own' || !p) return SKILLS[k]; const O = OWN[p.h]; return { n: O.n, sup: O.en, i: '@' + ownId(p.h, ownLv(p) >= OWNMAX - 1 ? 1 : 0), max: OWNMAX, own: 1, d: l => l >= OWNMAX ? '進化!' + O.et : l === 2 ? '傷害 +14%,而且' + ({ n: '多一發', s: '攻擊更快', r: '範圍更大' })[O.a.g || (O.a.k === '近戰' || O.a.pat === 'cone' ? 'r' : 'n')] : '專屬攻擊傷害 +14%' + (l === 3 ? '(再一次就進化)' : '') }; }
