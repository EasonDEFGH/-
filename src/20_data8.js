// ---------- 第三批通用技能的說明 ----------
{ const S8 = {
  plbal: ['電漿球', l => '放' + (l > 5 ? '兩顆電漿球,各電 ' : '一顆電漿球,一直電 ') + (2 + Math.ceil(l / 2)) + ' 隻敵人,最後整顆爆開', '雙子電漿'], gwell: ['重力反轉', l => '範圍 ' + (112 + l * 8) + ' 內的敵人飄到空中,再一起重重摔下去', '天翻地覆'],
  dchrg: ['深水炸彈', l => '丟 ' + (l > 5 ? 4 : l > 2 ? 2 : 1) + ' 顆深水炸彈到水灘裡,從水底炸上來', '連環水雷'], clam: ['大蚌殼', l => '大蚌殼張開把敵人吸過來,喀一聲夾住,噴出 ' + (l > 5 ? 14 : 4 + l) + ' 顆珍珠', '千年珍珠'],
  holo: ['全息誘餌', l => '放出' + (l > 5 ? '兩個' : '一個') + '投影,敵人會跑去打它,最後過載爆炸', '雙重幻影'], wfall: ['瀑布', l => '叫出 ' + (l > 5 ? 3 : l > 3 ? 2 : 1) + ' 道瀑布沖在敵人頭上,被沖到的會變慢', '三疊飛瀑'],
  fount: ['許願噴泉', l => '放一座噴泉 ' + (l > 5 ? 6 : 4.6) + ' 秒:站旁邊會回血,水珠會打敵人,還會掉金幣', '願望成真'], schn: ['幽靈鎖鏈', l => '用鎖鏈綁住 ' + (l > 5 ? 14 : 3 + l) + ' 隻敵人,最後一扯,全部撞成一團', '冥府鎖鏈'],
  aorb: ['奧術球', l => '放出' + (l > 5 ? '兩顆' : '一顆') + '慢慢飄的奧術球,一路射出會追蹤的小光彈', '雙星奧術'], fskul: ['火焰骷髏', l => '叫出 ' + (l > 5 ? 8 : 2 + Math.floor(l / 2)) + ' 顆火焰骷髏衝出去,每咬一口就爆炸', '骷髏狂潮'],
  lgate: ['雷射柵欄', l => '架起' + (l > 5 ? '兩排' : '一排') + '雷射柵欄,在敵人身上來回掃', '交叉掃描'], blite: ['彈跳電球', l => (l > 5 ? 5 : 1 + Math.floor(l / 2)) + ' 顆電球在敵人之間跳 ' + (5 + Math.ceil(l / 2)) + ' 下,落地就放電', '雷電彈珠台'],
  poppr: ['派對拉炮', l => '往' + (l > 5 ? '四面八方' : '前面') + '拉炮 ' + (l > 5 ? 8 : l > 4 ? 3 : l > 2 ? 2 : 1) + ' 次,一大把彩帶把敵人轟飛', '慶典大爆發'], icrys: ['冰晶塔', l => '立起 ' + (l > 5 ? 3 : l > 3 ? 2 : 1) + ' 座冰晶塔一直射冰錐,最後碎開把敵人凍住', '冰晶神殿'],
  slimp: ['史萊姆同伴', l => '叫來 ' + (l > 5 ? 3 : l > 3 ? 2 : 1) + ' 隻史萊姆,蹦過去把敵人壓扁', '史萊姆三兄弟'], edisc: ['能量飛盤', l => '丟出 ' + (l > 5 ? 5 : 1 + Math.floor(l / 2)) + ' 片能量飛盤,在敵人之間彈 ' + (5 + l) + ' 次,越彈越痛', '無限反彈'],
}; for (const k in S8) SKILLS[k] = { n: S8[k][0], i: k, act: 1, max: 6, d: S8[k][1], sup: S8[k][2] }; }

// ---------- 30 件新裝備:12 把武器(每把打中都多一個自己的效果)、6 套衣服 ----------
{ const W8 = {
  foxwand: { n: '狐火杖', k: '魔法', pat: 'shot', d: 1.55, cd: 0.7, r: 440, el: 'fire', st: ['fire', 20], gaft: 'foxf', at: '放出兩團會追人的狐火', t: '尾巴一甩就點起藍色的火' }, tessen: { n: '鐵扇', k: '近戰', pat: 'swing', d: 1.35, cd: 0.52, r: 112, arc: 2.6, kb: 260, clr: 1, st: ['dodge', 4], gaft: 'gust', at: '再飛出一道風刃', t: '能打掉子彈,還會颳風' },
  bonecl: { n: '恐龍骨棒', k: '近戰', pat: 'swing', d: 2.3, cd: 0.95, r: 112, arc: 2.4, kb: 260, stun: 0.3, st: ['near', 14], gaft: 'quake', at: '震裂地面', t: '原始人的最愛,又重又痛' }, crypick: { n: '水晶鎬', k: '近戰', pat: 'swing', d: 1.85, cd: 0.78, r: 104, arc: 2.2, kb: 140, st: ['critD', 22], gaft: 'cryst', at: '地上冒出一排水晶', t: '敲哪裡,哪裡就長水晶' },
  skewer: { n: '烤肉串', k: '近戰', pat: 'thrust', d: 1.25, cd: 0.42, r: 150, w: 34, kb: 90, el: 'fire', st: ['hdrop', 24], gaft: 'bbq', at: '火花四濺,有時掉補血', t: '剛烤好的,很燙也很香' }, takoy: { n: '章魚燒叉', k: '遠程', pat: 'lob', d: 1.3, cd: 0.8, r: 400, n2: 2, splash: 78, st: ['regen', 0.5], t: '熱騰騰的章魚燒,砸中噴醬' },
  jboxw: { n: '驚喜箱', k: '魔法', pat: 'lob', d: 2.1, cd: 0.95, r: 380, kb: 200, st: ['luck', 10], gaft: 'punch', at: '箱子彈出拳頭把敵人揍飛', t: '打開會發生什麼事呢?' }, toyhmr: { n: '充氣槌', k: '近戰', pat: 'slam', d: 1.9, cd: 0.85, r: 110, kb: 220, stun: 0.35, st: ['stn', 5], gaft: 'stars', at: '敲出一圈星星', t: '啾!軟軟的,但是會暈' },
  glowst: { n: '螢光棒', k: '近戰', pat: 'swing', d: 0.75, cd: 0.19, r: 96, arc: 2, kb: 40, st: ['aspd', 7], gaft: 'rainb', at: '揮出彩虹光', t: '跟著節奏一直揮' }, dball: { n: '迪斯可球', k: '魔法', pat: 'shot', d: 1.3, cd: 0.8, r: 420, st: ['area', 8], gaft: 'rays', at: '反光射到旁邊 4 個敵人', t: '亮晶晶,照到誰誰就倒楣' },
  dinoegg: { n: '恐龍蛋', k: '遠程', pat: 'lob', d: 1.5, cd: 0.9, r: 400, splash: 62, st: ['summ', 18], gaft: 'raptor', at: '孵出小恐龍衝去咬人', t: '破掉之後裡面有東西' }, bassw: { n: '低音喇叭', k: '魔法', pat: 'nova', d: 1.6, cd: 0.9, r: 150, kb: 300, st: ['cdr', 8], gaft: 'bass', at: '音波一圈一圈推開敵人', t: '咚滋咚滋,震到心臟' },
}, E8 = {
  foxmask: E_('helmet', '狐狸面具', 'hp', 18, 'crit', 4, 'fox'), kimono: E_('armor', '祭典浴衣', 'def', 6, 'luck', 8, 'fox'), geta: E_('shoes', '木屐', 'mspd', 9, 'dodge', 3, 'fox'),
  dinohood: E_('helmet', '恐龍帽', 'hp', 25, 'near', 8, 'dino'), fossil: E_('armor', '化石鎧甲', 'def', 9, 'hp', 14, 'dino'), dinofoot: E_('shoes', '恐龍拖鞋', 'mspd', 7, 'atk', 1.4, 'dino'),
  crysttiara: E_('helmet', '水晶頭冠', 'hp', 17, 'skd', 9, 'crys'), crysmail: E_('armor', '水晶甲', 'def', 8, 'ice', 9, 'crys'), crysdrop: E_('acc', '水晶墜子', 'skd', 12, 'area', 5, 'crys'),
  lanthat: E_('helmet', '紅燈籠帽', 'hp', 20, 'gold', 16, 'night'), stallapr: E_('armor', '攤販圍裙', 'def', 6, 'healb', 14, 'night'), snackbag: E_('acc', '小吃袋', 'hdrop', 22, 'hp', 16, 'night'),
  jesterhat: E_('helmet', '小丑帽', 'hp', 18, 'dbl', 3, 'toy'), brickmail: E_('armor', '積木盔甲', 'def', 9, 'summ', 14, 'toy'), springshoe: E_('shoes', '彈簧鞋', 'mspd', 11, 'invt', 12, 'toy'),
  afrowig: E_('helmet', '爆炸頭', 'hp', 19, 'aspd', 5, 'dance'), sequin: E_('armor', '亮片外套', 'def', 5, 'area', 6, 'dance'), platshoe: E_('shoes', '厚底舞鞋', 'mspd', 10, 'run', 6, 'dance'),
};
for (const k in W8) { WPN[k] = W8[k]; BASE[k] = Object.assign({ slot: 'weapon', kind: 'weapon' }, W8[k]); BASEK.push(k); }
for (const k in E8) { EQP[k] = E8[k]; BASE[k] = Object.assign({ kind: 'eq' }, E8[k]); BASEK.push(k); } }
Object.assign(SETS, { fox: { n: '狐仙套裝', b2: ['luck', 18], b3: ['critD', 50] }, dino: { n: '恐龍套裝', b2: ['near', 16], b3: ['hp%', 35] }, crys: { n: '水晶套裝', b2: ['area', 14], b3: ['skd', 40] }, night: { n: '夜市套裝', b2: ['gold', 30], b3: ['life', 3] }, toy: { n: '玩具套裝', b2: ['dbl', 6], b3: ['summ', 60] }, dance: { n: '舞王套裝', b2: ['aspd', 12], b3: ['basic', 30] } });
Object.assign(SPECIAL, {
  field: { n: '力場', d: '每 9 秒張開力場 2.5 秒,飛進來的子彈都會消失' }, dizzy: { n: '天旋地轉', d: '普攻有 7% 機率把敵人打到頭昏 1.2 秒' }, slowmo: { n: '慢動作', d: '受傷時,附近的敵人變慢 3 秒' }, amber: { n: '琥珀水晶', d: '一塊水晶跟著你,每 2 秒射出三片碎片' },
  coinsh: { n: '撒幣', d: '撿到金幣時,30% 機率把金幣射向敵人' }, heat: { n: '越打越快', d: '一直打中敵人會越來越快,最多攻速 +25%,停 2 秒就歸零' }, gemr: { n: '寶石雨', d: '打倒敵人有 4% 機率下一場寶石雨,打倒菁英一定會下' }, sprt: { n: '守護靈', d: '一個小精靈跟著你,每 6 秒幫你補 2.5% 生命' },
  void2: { n: '虛空裂縫', d: '每 9 秒在敵人最多的地方打開裂縫,把敵人吸進去' }, lavam: { n: '地底爆發', d: '每 7 秒,岩漿從一個敵人腳下噴出來' },
});
