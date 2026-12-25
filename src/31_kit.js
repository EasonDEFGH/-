// ---------- 每個職業自己的搭配、裝備配置 ----------
// SV.eq[職業][部位]:每個職業記住的一套。平常只有一個職業上場,所以同一件可以給好幾個職業用
//   沒有這一格 = 自己脫掉的;武器 -1 = 自己脫掉的武器;0 = 還沒有,或那件已經不在了(下次上場自動補最強的)
// SV.wt[職業][部位]:雙人時同一件只能一個人穿,先讓給隊友的那件記在這裡,空出來就穿回去
// SV.kit:存起來的配置 { h: 誰存的, e: { 部位: 編號 } }
const KITN = 6, onField = (s = SV) => s.coop ? s.p : s.p.slice(0, 1); // 正在上場的職業
const mateOf = h => SV.coop && SV.p.includes(h) ? SV.p.find(q => q !== h) : null;
const ownerOf = id => id > 0 ? onField().find(h => SLOTS.some(([s]) => SV.eq[h][s] === id)) : undefined; // 上場的誰正在穿
const othersOf = id => { const on = onField(); return HEROK.filter(h => !on.includes(h) && SLOTS.some(([s]) => SV.eq[h][s] === id)); }; // 沒上場,但搭配裡有這件的職業
const kitsOf = (id, s = SV) => s.kit.map((k, i) => k && SLOTS.some(([q]) => k.e[q] === id) ? i + 1 : 0).filter(Boolean); // 在第幾個配置裡
const bareGear = () => Object.fromEntries(SLOTS.map(([s]) => [s, 0]));
const isFree = it => !it.r && it.l === 1 && !it.p && !it.a.length && !it.s && !it.k && HEROK.some(h => HEROES[h].w === it.b); // 沒動過的免費白色武器
function starter(s, h) { if (s.eq[h].weapon) return; const it = freeWeapon(h); it.id = s.nid++; s.items.push(it); s.eq[h].weapon = it.id; s.seen[it.b] = 1; } // 沒有武器的職業上場時送一把
const freeWeapon = h => ({ id: 0, b: HEROES[h].w, r: 0, l: 1, p: 0, a: [], s: '', k: 0 });
function stow(h, s = SV) { // 下場:免費武器收起來,不佔背包(上場會再發一把)
  const it = s.items.find(i => i.id === s.eq[h].weapon); if (!it || !isFree(it) || kitsOf(it.id, s).length || onField(s).some(q => s.eq[q].weapon === it.id)) return;
  s.items = s.items.filter(i => i !== it); for (const q of HEROK) if (s.eq[q].weapon === it.id) s.eq[q].weapon = 0;
}
function bestFor(h, sl, m) { // 這個職業這個部位最強的一件(隊友 m 正在穿的不算)
  let b = null, v = -1; for (const i of SV.items) if (BASE[i.b].slot === sl && !(m && SV.eq[m][sl] === i.id)) { const p = pwFor(h, i); if (p > v) { v = p; b = i; } } return b;
}
function planGear(h, m) { // 這個職業上場時會穿的一套;m:已經在場上的隊友
  const E = {}, W = {}, E0 = SV.eq[h], W0 = SV.wt[h] || {};
  for (const [sl] of SLOTS) {
    const L = [W0[sl], E0[sl]].filter(q => q > 0 && itemById(q)); let id = L.find(q => !(m && SV.eq[m][sl] === q));
    if (L.length && L[0] !== id) W[sl] = L[0]; if (id === undefined && (L.length || E0[sl] >= 0)) { const b = bestFor(h, sl, m); id = b ? b.id : 0; }
    if (id === undefined) id = E0[sl]; if (id !== undefined) E[sl] = id;
  }
  return { E, W };
}
function wearOwn(h, m) { const { E, W } = planGear(h, m); SV.eq[h] = E; if (Object.keys(W).length) SV.wt[h] = W; else delete SV.wt[h]; starter(SV, h); }
function setParty(fn) { // 換角色、開關雙人都走這裡:下場的收好,上場的穿回自己的那一套(本來就在場上的優先)
  const was = onField().slice(); fn(); const now = onField(); for (const h of was) if (!now.includes(h)) stow(h);
  if (now.length === was.length && now.every(h => was.includes(h))) return; now.slice().sort((a, b) => was.includes(b) - was.includes(a)).forEach((h, i, L) => wearOwn(h, L[i - 1]));
}
function equipItem(h, it) {
  const sl = BASE[it.b].slot, m = mateOf(h), old = SV.eq[h][sl]; if (m && SV.eq[m][sl] === it.id) { (SV.wt[m] = SV.wt[m] || {})[sl] = it.id; SV.eq[m][sl] = itemById(old) ? old : sl === 'weapon' ? -1 : 0; } // 跟隊友換
  SV.eq[h][sl] = it.id; if (SV.wt[h]) delete SV.wt[h][sl];
}
function unequip(h, sl) { if (sl === 'weapon') SV.eq[h][sl] = -1; else delete SV.eq[h][sl]; if (SV.wt[h]) delete SV.wt[h][sl]; } // 自己脫掉的,不要再自動補
function wearBest(h) { const m = mateOf(h); for (const [s] of SLOTS) { const c = bestFor(h, s, m); if (c) equipItem(h, c); } }
function removeItem(it) {
  SV.items = SV.items.filter(i => i !== it); for (const h of HEROK) for (const [s] of SLOTS) { if (SV.eq[h][s] === it.id) SV.eq[h][s] = 0; if (SV.wt[h] && SV.wt[h][s] === it.id) delete SV.wt[h][s]; }
  for (const k of SV.kit) if (k) for (const [s] of SLOTS) if (k.e[s] === it.id) k.e[s] = 0;
}
// ---------- 配置 ----------
const saveKit = (i, h) => { SV.kit[i] = { h, e: Object.fromEntries(SLOTS.filter(([s]) => SV.eq[h][s]).map(([s]) => [s, SV.eq[h][s]])) }; };
const kitOn = (k, h) => SLOTS.every(([s]) => Math.max(0, k.e[s] || 0) === Math.max(0, SV.eq[h][s] || 0));
function wearKit(k, h) { // 換上整套。回傳 [隊友正在穿的件數, 已經不在的件數]
  const m = mateOf(h); let busy = 0, gone = 0;
  for (const [s] of SLOTS) {
    const id = k.e[s], it = itemById(id); if (it) { if (m && SV.eq[m][s] === id) busy++; else equipItem(h, it); }
    else if (id === 0) { gone++; if (!itemById(SV.eq[h][s])) { const b = bestFor(h, s, m); if (b) equipItem(h, b); } } else unequip(h, s);
  }
  return [busy, gone];
}
function cleanKits(s, o, obj, has) { // 讀存檔時檢查
  const good = (id, sl) => { const it = s.items.find(i => i.id === id); return it && BASE[it.b].slot === sl; };
  s.kit = Array.from({ length: KITN }, (_, i) => { const k = obj(obj(o.kit)[i]), e = {}; let n = 0; for (const [sl] of SLOTS) { const id = obj(k.e)[sl]; if (good(id, sl)) { e[sl] = id; n++; } else if (typeof id === 'number' && id >= 0) e[sl] = 0; else if (sl === 'weapon' && id === -1) e[sl] = -1; } return n ? { h: typeof k.h === 'string' && has(HEROES, k.h) ? k.h : s.p[0], e } : null; });
  for (const h of HEROK) for (const [sl] of SLOTS) { const id = obj(obj(o.wt)[h])[sl]; if (s.own[h] && good(id, sl) && s.eq[h][sl] !== id) (s.wt[h] = s.wt[h] || {})[sl] = id; }
  const on = onField(s); for (const h of HEROK) if (!on.includes(h)) stow(h, s);
  if (on[1]) for (const [sl] of SLOTS) { const id = s.eq[on[1]][sl]; if (id > 0 && s.eq[on[0]][sl] === id) { (s.wt[on[1]] = s.wt[on[1]] || {})[sl] = id; s.eq[on[1]][sl] = 0; } } // 兩個人不能穿同一件
  for (const h of on) starter(s, h);
}
// ---------- 分解、賣掉之前的檢查 ----------
const keepWhy = it => { const w = ownerOf(it.id); return it.k ? '這件鎖住了,先按「解除鎖定」' : w ? (w === curHero() ? '正在穿,先按「脫下」' : HEROES[w].n + '正在穿這件') : ''; };
const gearNote = it => { const w = ownerOf(it.id); if (w) return HEROES[w].n + '正在穿'; const K = kitsOf(it.id), H = othersOf(it.id); return K.length ? '配置 ' + K.join('、') : H.length > 1 ? H.length + ' 個職業會用' : H.length ? HEROES[H[0]].n + '會用' : ''; };
function askDrop(it, verb, fn) { // 配置或別的職業會用到的好東西,先問一聲
  const K = kitsOf(it.id), H = it.r > 1 ? othersOf(it.id) : []; if (!K.length && !H.length) return fn();
  pushUI('confirm', { t: '要' + verb + '「' + itemName(it) + '」嗎?', s: (K.length ? '配置 ' + K.join('、') + (H.length ? ' 和' : ' ') : '') + (H.length > 2 ? H.length + ' 個職業' : H.map(h => HEROES[h].n).join('、')) + '會用到這件', yes: verb, fn: () => { closeUI(); fn(); } });
}
// 自動挑材料、一次分解一堆時可以動的:沒鎖、沒人穿、不在配置裡。別的職業記住的只有普通和優良可以,而且要有更強的能換
const canTrash = it => !it.k && !ownerOf(it.id) && !kitsOf(it.id).length && !othersOf(it.id).some(h => it.r > 1 || !SV.items.some(q => q !== it && BASE[q.b].slot === BASE[it.b].slot && pwFor(h, q) >= pwFor(h, it)));
