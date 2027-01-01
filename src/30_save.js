// ---------- 存檔 ----------
const SAVE_KEY = 'monster-brawl-save', SAVE_BAK = 'monster-brawl-save-before-import', SAVE_VER = 1, BAGMAX = 120;
let SV = null, saveOK = true;
function newSave() {
  const s = {
    ver: SAVE_VER, coins: 100, stones: 5, nid: 1, items: [], eq: {}, lv: {}, own: {}, tree: {}, gtr: {}, glook: {}, tsl: [['', '', '', ''], ['', '', '', '']], clear: DIFF.map(() => STAGES.map(() => 0)), best: 0, tw: 0, fw: 0, trl: 0, day: 0, dayN: 0, ad: {}, kit: Array(KITN).fill(null), wt: {},
    p: ['batter', 'archer'], coop: false, seen: {}, rls: {}, kill: {}, ach: {}, shop: null, tut: {}, time: 0,
    stat: { kills: 0, boss: 0, crates: 0, chests: 0, rescue: 0, legend: 0, forge: 0, barrels: 0, endless: 0, runs: 0, play: 0, playw: 0, playm: 0, catch: 0, evo: 0, crop: 0, fish: 0, cook: 0, ride: 0, build: 0, lord: 0, big: 0, bigw: 0 }, big: bigNew(), lb: {}, pet: {}, pon: ['', ''], food: { t: 0, c: 0, g: 0, f: 0 }, farm: Array(8).fill(null), dish: '', sd: '', fsh: 6,
  };
  for (const h of HEROK) { s.lv[h] = { l: 1, x: 0 }; s.own[h] = HEROES[h].cost ? 0 : 1; s.eq[h] = bareGear(); }
  starter(s, s.p[0]); return s;
}
// 匯入時逐欄檢查,只接受認得的內容
function cleanSave(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('內容不是存檔');
  if (!Number.isInteger(o.ver) || o.ver < 1) throw new Error('沒有版本號');
  if (o.ver > SAVE_VER) throw new Error('這個存檔來自更新版的遊戲');
  const s = newSave(), num = (v, a, b, d) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, int = (v, a, b, d) => Math.floor(num(v, a, b, d));
  const has = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k), obj = v => v && typeof v === 'object' ? v : {};
  if (!Array.isArray(o.items)) throw new Error('缺少裝備資料');
  s.coins = int(o.coins, 0, 1e9, 0); s.stones = int(o.stones, 0, 1e7, 0);
  const one = (it, id) => { // 整理一件裝備
    const a = (Array.isArray(it.a) ? it.a : []).filter(q => Array.isArray(q) && typeof q[0] === 'string' && has(STAT, q[0]) && typeof q[1] === 'number' && isFinite(q[1])).slice(0, 6).map(q => q[2] ? [q[0], clamp(q[1], 0, 9e4), 1] : [q[0], clamp(q[1], 0, 9e4)]);
    const q = [...new Set(Array.isArray(it.q) ? it.q : [])].filter(k => typeof k === 'string' && has(TRAIT, k)).slice(0, 3);
    return { q, ql: (Array.isArray(it.ql) ? it.ql : []).filter(k => q.includes(k)), id, b: it.b, r: int(it.r, 0, 5, 0), l: int(it.l, 1, ITEMLV, 1), p: int(it.p, 0, 15, 0), a, s: typeof it.s === 'string' && has(SPECIAL, it.s) ? it.s : '', k: it.k ? 1 : 0 };
  };
  s.items = []; const ids = new Set();
  for (const it of o.items.slice(0, BAGMAX * 2)) {
    if (!it || typeof it.b !== 'string' || !has(BASE, it.b) || !Number.isInteger(it.id) || it.id < 1 || it.id > 1e12 || ids.has(it.id)) continue;
    ids.add(it.id); s.items.push(one(it, it.id));
  }
  for (const it of s.items) growTrait(it); // 舊存檔裡已經強化過的裝備補上被動
  if (Array.isArray(o.shop) && o.shop.length === 8 && o.shop.every(g => g && typeof g.b === 'string' && has(BASE, g.b))) s.shop = o.shop.map(g => { const it = one(g, 0); it.p = 0; it.q = []; it.k = 0; if (g.sold) it.sold = 1; return it; }); // 商店的商品也要記住,不然關掉重開就整批換掉
  s.nid = Math.max(1, ...[...ids].map(i => i + 1)); for (const k of RELK) if (obj(o.rls)[k]) s.rls[k] = 1;
  for (const h of HEROK) {
    const L = obj(obj(o.lv)[h]); s.lv[h] = { l: int(L.l, 1, 60, 1), x: int(L.x, 0, 1e7, 0) }; s.own[h] = HEROES[h].cost ? (obj(o.own)[h] ? 1 : 0) : 1; s.eq[h] = bareGear();
    if (s.own[h]) for (const [sl] of SLOTS) { const id = obj(obj(o.eq)[h])[sl], it = s.items.find(i => i.id === id); if (sl === 'weapon' && id === -1) s.eq[h][sl] = -1; else if (it && BASE[it.b].slot === sl) s.eq[h][sl] = id; else if (o.kit && id == null) delete s.eq[h][sl]; } // 沒有 kit 的是舊存檔:空的格子等上場時補
  }
  cleanTree(s, o, int); cleanGiant(s, o, int, obj); cleanBig(s, o, int, obj);
  for (let d = 0; d < 3; d++) for (let i = 0; i < STAGES.length; i++) s.clear[d][i] = obj(obj(o.clear)[d])[i] ? 1 : 0;
  for (const k of HEROK.concat('co')) { const a = obj(o.ad)[k]; if (Array.isArray(a) && a.length === 2) s.ad[k] = a.map(v => num(v, -2, 60, 0)); }
  s.tw = int(o.tw, 0, 9999, 0); s.fw = int(o.fw, 0, 9999, 0); if (o.lb && typeof o.lb === 'object') for (const g of STAGES) { const v = int(o.lb[g.boss], 0, 5, 0); if (v) s.lb[g.boss] = v; } s.trl = int(o.trl, 0, 10, 0); if (s.trl * 10 > s.tw) s.trl = 0; s.day = int(o.day, 0, 1e8, 0); s.dayN = int(o.dayN, 0, 1e5, 0); s.best = num(o.best, 0, 1e6, 0); s.time = num(o.time, 0, 1e9, 0); s.coop = !!o.coop;
  if (Array.isArray(o.p) && o.p.length === 2 && o.p.every(h => typeof h === 'string' && has(HEROES, h) && s.own[h]) && o.p[0] !== o.p[1]) s.p = o.p.slice();
  cleanKits(s, o, obj, has); cleanPet(s, o, int, obj); cleanFarm(s, o, int, obj);
  for (const k of BASEK) if (obj(o.seen)[k]) s.seen[k] = 1;
  for (const k of Object.keys(EN).concat(Object.keys(BOSS))) { const v = int(obj(o.kill)[k], 0, 1e9, 0); if (v) s.kill[k] = v; }
  for (const a of ACH) if (obj(o.ach)[a[0]]) s.ach[a[0]] = 1;
  for (const k in s.stat) s.stat[k] = num(obj(o.stat)[k], 0, 1e9, 0);
  for (const k in obj(o.tut)) if (/^\w{1,16}$/.test(k)) s.tut[k] = 1;
  return s;
}
function checksum(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, '0'); }
const CUTMSG = '存檔不完整,後面的字被切掉了';
function packSave(s) { const data = JSON.stringify(s); return JSON.stringify({ app: 'monster-brawl', ver: SAVE_VER, sum: checksum(data), data }); }
function unpackSave(text) {
  let o; try { o = JSON.parse(text); } catch (e) { throw new Error(/^\s*\{"app":"monster-brawl"/.test(text) ? CUTMSG : '檔案壞掉了,或不是這個遊戲的存檔'); }
  if (!o || o.app !== 'monster-brawl' || typeof o.data !== 'string') throw new Error('這不是怪物大亂鬥的存檔');
  if (o.ver > SAVE_VER) throw new Error('這個存檔來自更新版的遊戲');
  if (checksum(o.data) !== o.sum) throw new Error('檔案內容不完整或被改過');
  let d; try { d = JSON.parse(o.data); } catch (e) { throw new Error('檔案內容不完整'); }
  return cleanSave(d);
}
// 同時開兩個視窗:只有最後打開的那個能存檔,不然舊視窗會把新進度蓋掉
const WIN = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), WINK = 'monster-brawl-win', SAVE_LAST = 'monster-brawl-save-last', SAVE_BAD = 'monster-brawl-save-broken';
let asleep = false, lastS = '', lastP = '', loadMsg = '';
const lget = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
function takeWin() { asleep = false; try { localStorage.setItem(WINK, WIN); } catch (e) { saveOK = false; } }
function winMine() { const w = lget(WINK); if (w && w !== WIN) asleep = true; return !asleep; }
addEventListener('storage', e => { if (e.key === WINK) winMine(); });
function wakeWin() { // 改回這個視窗玩:別的視窗有新進度就讀新的,沒有就從剛才的地方接著玩
  const t = lget(SAVE_KEY); takeWin(); clearInput(); if (AC && AC.state === 'suspended') AC.resume();
  if (t && t !== lastS) { plainOut(); SV = loadGame() || SV; toTitle(); loadSay(); } else { ui.focus = null; onBlur(); }
}
const SVS = () => NET && NSIM ? NET.sv : [SV], statUp = k => { for (const s of SVS()) s.stat[k]++; }; // 一起打的進度:連線時每個人的存檔都要記
function saveGame() { const S = NET && (NSIM || G.scene === 'run') ? NET.sv[NET.me] : SV; if (!S || S.ai || !winMine()) return; const p = packSave(S); /* 連線時只存自己的,不會存到隊友的 */ if (p === lastP && saveOK && lget(SAVE_KEY) === lastS) return; try { localStorage.setItem(SAVE_KEY, p); lastS = lastP = p; saveOK = true; } catch (e) { saveOK = false; } }
function loadGame() { // 讀得出來就另外留一份;壞掉的先收起來不丟掉,改用留著的那份
  const t = lget(SAVE_KEY); let s = null; loadMsg = '';
  if (t) try { s = unpackSave(t); lastS = t; try { localStorage.setItem(SAVE_LAST, t); } catch (e) { } } catch (e) { try { localStorage.setItem(SAVE_BAD, t); } catch (_) { } }
  if (t && !s) { try { s = unpackSave(lget(SAVE_LAST) || ''); } catch (e) { } loadMsg = s ? '這次的存檔壞掉了,已經換成前一次的進度' : '存檔壞掉了,只能從頭開始'; }
  lastP = s && lastS === t ? packSave(s) : ''; return s;
}
const loadSay = () => { if (loadMsg) toast(loadMsg, '#ff8a8a', 9); loadMsg = ''; };
function saveName() { const d = new Date(), z = n => String(n).padStart(2, '0'); return 'monster-brawl-save-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + '.json'; }
function downloadSave() {
  const name = saveName(), url = URL.createObjectURL(new Blob([packSave(SV)], { type: 'application/json' })), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  if (svBox) svBox.say('已下載存檔:' + name, 1); else toast('已下載存檔:' + name, '#6fe87a');
}
const fileEl = document.getElementById('file');
let importPending = null;
function readSaveText(t) {
  const ok = q => { importPending = unpackSave(q); svClose(); openUI('importok'); }, no = e => { sfx('no'); saveSay('匯入失敗:' + e.message + '(目前進度沒有改變)'); };
  if (/MBS\d+:/.test(t)) { longSave(t).then(ok).catch(no); return; } try { ok(t); } catch (e) { no(e); }
}
function readSaveFile(f) {
  if (!f) return;
  if (f.size > 5e6) { saveSay('檔案太大,不是存檔'); return; }
  const r = new FileReader();
  r.onload = () => readSaveText(String(r.result));
  r.onerror = () => saveSay('讀不到檔案(目前進度沒有改變)');
  r.readAsText(f);
}
if (/Android/i.test(navigator.userAgent)) fileEl.removeAttribute('accept'); // 舊的 Android 不認得 .json,限制檔案種類的話存檔會變灰、點不下去
fileEl.addEventListener('change', () => { readSaveFile(fileEl.files[0]); fileEl.value = ''; });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); if (G.scene !== 'run') readSaveFile(e.dataTransfer.files[0]); });
function applyImport() { try { const cur = localStorage.getItem(SAVE_KEY); if (cur) localStorage.setItem(SAVE_BAK, cur); } catch (e) { } SV = importPending; importPending = null; if (SV.coop && TOUCH && !matchMedia('(any-pointer: fine)').matches) setParty(() => { SV.coop = false; }); /* 手機沒有第二組按鍵:雙人的存檔改成單人 */ saveGame(); }
function undoImport() { try { const t = localStorage.getItem(SAVE_BAK); if (!t) return false; SV = unpackSave(t); localStorage.removeItem(SAVE_BAK); saveGame(); return true; } catch (e) { return false; } }
const hasUndo = () => { try { return !!localStorage.getItem(SAVE_BAK); } catch (e) { return false; } };

// 設定和存檔分開存(每台電腦不同)
let OPT = { fx: 'auto', sm: false, sfx: 0.6, mus: 0.35, mute: false, shake: true, labels: true, atk: 'auto', skill: 'manual', hard: 'normal', al: 2, ar: 1 };
function loadOpt() { try { const o = JSON.parse(localStorage.getItem('monster-brawl-opt') || '{}'); for (const k in OPT) if (typeof o[k] === typeof OPT[k]) OPT[k] = o[k]; } catch (e) { }
  const ok = (k, L, d) => { if (!L.includes(OPT[k])) OPT[k] = d; }; ok('fx', ['auto', '0', '1', '2'], 'auto'); ok('al', [0, 1, 2], 2); ok('atk', ['auto', 'manual'], 'auto'); ok('skill', ['auto', 'manual'], 'manual'); if (!HARD[OPT.hard]) OPT.hard = 'normal'; OPT.ar = clamp(OPT.ar, 0.5, 1); OPT.sfx = clamp(OPT.sfx, 0, 1); OPT.mus = clamp(OPT.mus, 0, 1); syncOpt(); } // 值不對就用預設的
function syncOpt() { VOL.sfx = OPT.sfx; VOL.mus = OPT.mus; VOL.mute = OPT.mute; applyVol(); }
function saveOpt() { syncOpt(); try { localStorage.setItem('monster-brawl-opt', JSON.stringify(OPT)); } catch (e) { } }

// ---------- 裝備 ----------
const itemById = id => SV.items.find(i => i.id === id);
const itemMul = it => (1 + 0.24 * (it.l - 1)) * RAR[it.r].m * (1 + 0.09 * it.p);
const FLATLV = { hp: 1, atk: 1, def: 1 };
function itemStats(it) { // 回傳 [[屬性,數值]...],不含詞條
  const b = BASE[it.b], m = itemMul(it), pm = RAR[it.r].m * (1 + 0.05 * it.p), out = [];
  if (b.kind === 'weapon') { out.push(['atk', 6 * m]); if (b.st) out.push([b.st[0], b.st[1] * pm]); }
  else { out.push([b.m, b.v * (FLATLV[b.m] ? m : pm)]); out.push([b.s, b.sv * (FLATLV[b.s] ? m : pm)]); }
  return out;
}
function rollAffix(slot, lv, used) {
  const ks = STATK.filter(k => !used.includes(k)), k = weighted(ks, k => AFW[k] || 1), s = STAT[k];
  return [k, Math.round(rand(s.af[0], s.af[1]) * (s.lv ? 1 + 0.24 * (lv - 1) : 1 + 0.02 * Math.min(lv, 15)) * 10) / 10];
}
function rollRarity(luck = 0, min = 0, lv = 1) {
  const q = 1 + luck / 60 + lv * 0.05, w = [60, 28 * q, 11 * q * pw(q, 0.3), 3.6 * q * pw(q, 0.6), 0.8 * q * q, 0.08 * q * q * (lv > 5 ? 2 : 0.5)];
  return Math.max(min, weighted([0, 1, 2, 3, 4, 5], i => w[i]));
}
const ITEMLV = 300; // 裝備最高等級(怪物塔第 999 層是 252 級)。讀檔也用這個,不然高級裝備重開遊戲會變弱
function makeItem(lv, o = {}) {
  lv = Math.min(lv, ITEMLV); const r = o.r != null ? o.r : rollRarity(o.luck || 0, o.min || 0, lv);
  const b = o.b || pick(BASEK.filter(k => o.slot ? BASE[k].slot === o.slot : true).filter(k => o.slot || BASE[k].kind !== 'weapon' || chance(0.75)));
  const it = { id: 0, b, r, l: Math.max(1, Math.round(lv)), p: 0, a: [], s: '', k: 0 }, bs = BASE[b], used = bs.kind === 'weapon' ? ['atk'] : [bs.m];
  for (let i = 0; i < RAR[r].af; i++) { const a = rollAffix(bs.slot, it.l, used); used.push(a[0]); it.a.push(a); }
  if (r >= 4) it.s = pick(Object.keys(SPECIAL));
  return it;
}
const itemName = it => BASE[it.b].n + (it.p ? ' +' + it.p : '');
function itemPower(it) {
  let s = (it.q || []).length * 20; for (const [k, v] of itemStats(it)) s += v * STAT[k].w; for (const [k, v] of it.a) s += v * STAT[k].w;
  return Math.round(s * (it.s ? 1.12 : 1));
}
function addItem(it) {
  SV.seen[it.b] = 1; if (it.r >= 4) SV.stat.legend++; // 背包滿了被自動分解的,也算拿到過
  if (SV.items.length >= BAGMAX) { const c = salvageValue(it); SV.stones += c; toast('背包滿了,' + BASE[it.b].n + ' 自動分解成 ' + c + ' 強化石', '#ffb53d'); return false; }
  it.id = SV.nid++; SV.items.push(it); return true;
}
const salvageValue = it => Math.max(1, Math.round(([1, 2, 5, 12, 30, 80][it.r] * (1 + it.l * 0.08) + it.p * 2) * (1 + treeLv('salv') * 0.08)));
const sellValue = it => Math.round(12 * itemMul(it) * (1 + it.r * 0.6));
const buyValue = it => Math.round(70 * itemMul(it) * (1 + it.r * 0.9) * (1 - treeLv('shopd') * 0.03) / 5) * 5;
const traitMax = it => Math.floor(it.p / 5);
function growTrait(it) { let k = null; it.q = (it.q || []).slice(0, traitMax(it)); while (it.q.length < traitMax(it)) { k = pick(Object.keys(TRAIT).filter(t => !it.q.includes(t))); it.q.push(k); } return k; }
const forgeCost = it => ({ c: Math.round((1 - treeLv('forge') * 0.04) * 30 * (1 + it.l * 0.35) * (it.p + 1) * (1 + it.r * 0.35)), s: Math.ceil((1 - treeLv('forge') * 0.04) * (it.p + 1) * (1 + it.r * 0.4) * 0.8) });
const forgeRate = it => Math.min(1, (it.p < 5 ? 1 : it.p < 8 ? 0.85 : it.p < 11 ? 0.65 : it.p < 13 ? 0.5 : 0.35) + treeLv('frate') * 0.015);
function affixMax(a, lv) { const s = STAT[a[0]]; return Math.round(s.af[1] * (s.lv ? 1 + 0.24 * (lv - 1) : 1 + 0.02 * Math.min(lv, 15)) * 10) / 10; } // 這條詞條在這個等級的最高數字

// 角色總屬性。run:關卡內的加成 {屬性:值}
function heroStats(h, run = {}, E = SV.eq[h]) { // E:用哪一套裝備算
  const s = {}; for (const k of STATK) s[k] = 0;
  const H = HEROES[h], L = SV.lv[h].l - 1, sets = {}, tr = {}, sp = new Set();
  let atkP = 0, hpP = 0, defP = 0;
  s.hp = 100 + L * 7; s.atk = 6 + L * 0.9; s.def = 2 + L * 0.8; s.crit = 5; s.critD = 50; s.regen = 0.2;
  const add = (k, v) => { if (k === 'atk%') atkP += v; else if (k === 'hp%') hpP += v; else if (k === 'def%') { defP += v; s.def += v / 4; } else if (k in s) s[k] += v; };
  for (const k in H.st) add(k, H.st[k]);
  for (const [sl] of SLOTS) { const it = gearAt(E[sl]); if (!it) continue; for (const [k, v] of itemStats(it)) add(k, v); for (const [k, v] of it.a) add(k, v); if (it.s) sp.add(it.s); for (const t of it.q || []) tr[t] = Math.min(3, (tr[t] || 0) + 1); const q = BASE[it.b].set; if (q) sets[q] = (sets[q] || 0) + 1; }
  for (const q in sets) { if (sets[q] >= 2) add(...SETS[q].b2); if (sets[q] >= 3) add(...SETS[q].b3); }
  treeStats(add, s, tr, sp);
  for (const k in run) add(k, run[k]);
  if (run.elem) for (const e of ['fire', 'ice', 'thunder', 'poison']) s[e] += run.elem;
  s.hp *= 1 + hpP / 100; s.atk *= 1 + atkP / 100; s.def *= 1 + defP / 100;
  const w = gearAt(E.weapon); s.liked = w && BASE[w.b].k === H.like; if (s.liked) s.atk *= 1.15;
  s.regen += s.hp * (run['regen%'] || 0) / 100;
  s.dodge = Math.min(s.dodge, 55); s.cdr = Math.min(s.cdr, 60); s.red = Math.min(s.red, 40); s.dcd = Math.min(s.dcd, 50); s.killh += s.hp * (run['killh%'] || 0) / 100; s.low = (run.low || 0) + treeLv('low') * 12; s.life = Math.min(s.life, 12);
  s.sp = sp; s.tr = tr; s.sets = sets; s.multi = (run.multi || 0) + treeLv('multi'); s.pierce = (run.pierce || 0) + treeLv('pierce'); s.dashd = run.dashd || 0; s.thorn = (run.thorn || 0) + treeLv('thorn') * 0.3; s.ric = (run.ric || 0) + treeLv('ric');
  s.atk += s.hp * 0.008 * (tr.thick || 0) + s.def * 0.08 * (tr.defatk || 0); s.crit += Math.min(10, s.luck / 10) * 0.5 * treeLv('luckcrit'); s.dbl = Math.min(s.dbl, 45); s.stn = Math.min(s.stn, 25); s.invt = Math.min(s.invt, 70);
  return s;
}
const gearAt = v => typeof v === 'object' ? v : itemById(v);
function powerOf(h, E) { const s = heroStats(h, {}, E); let p = 0; for (const k of STATK) p += s[k] * STAT[k].w; return Math.round(p); }
const heroPower = h => powerOf(h);
const heroXpNeed = l => 40 + l * l * 12;
function gainHeroXp(h, x) { const L = SV.lv[h]; let up = 0; L.x += Math.round(x * (1 + treeLv('hxp') * 0.06)); while (L.l < 60 && L.x >= heroXpNeed(L.l)) { L.x -= heroXpNeed(L.l); L.l++; up++; } return up; }
