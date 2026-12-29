// ---------- 手機的存檔面板 ----------
// iPhone、iPad 和 Mac 的瀏覽器規定:選檔案、複製、傳出去一定要在「手指點下去」的當下做,等到畫下一格才做會被擋掉,看起來就是按了沒反應。
// 按鈕加上 now:1,點到的當下就馬上做(uiNow)。手機匯入另外用真的網頁按鈕,選不到檔案的地方也可以用貼的
let svBox = null;
function uiNow(key) { // 在點擊(key:按確定鍵)的事件裡呼叫:選到的是 now 按鈕就直接做
  if (!key && !mouse.click || !G.ui || asleep || G.ui === 'levelup' || ui.t < 0.12 || !key && ui.t < 0.5 && Math.hypot(mouse.x - ui.dx, mouse.y - ui.dy) < 14) return;
  const b = key ? ui.items.find(i => i.id === ui.focus) : uiHit(ui.items); if (!b || !b.now) return; mouse.click = false; for (const k of UIK.ok) delete pressed[k]; ui.focus = b.id; sfx('ok'); b.fn();
}
const pickSave = () => TOUCH ? saveBox() : fileEl.click(), giveSave = () => TOUCH ? saveBox(1) : downloadSave();
function svClose() { if (svBox) { svBox.remove(); svBox = null; clearInput(); scrollTo(0, 0); } }
function saveSay(s) { if (svBox) svBox.say(s); else toast(s, '#ff6472', 5); }
function saveBox(out) { // out:下載存檔;不然就是匯入
  svClose(); const lo = innerHeight < 400, gp = lo ? 8 : 12, bh = lo ? 54 : 64; const el = (tag, css, o = {}) => Object.assign(document.createElement(tag), o, { style: css + ';font-family:' + FONT.replace(/"/g, "'") });
  const bc = (c, h) => 'position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:' + h + 'px;box-sizing:border-box;padding:0 8px;font-size:' + (h > 50 ? 24 : 18) + 'px;color:#fff;background:' + c + ';border:3px solid #1e1428;border-radius:8px;overflow:hidden';
  const box = el('div', 'margin:' + (lo ? 4 : 24) + 'px auto;width:min(560px,92vw);box-sizing:border-box;padding:' + (lo ? 8 : 14) + 'px 14px;color:#fff;text-align:center;background:#2f2742;border:4px solid #1e1428;border-radius:12px'), row = (...a) => { const r = el('div', 'display:flex;gap:16px;margin-top:' + gp + 'px'); r.append(...a); return r; };
  const say = el('div', 'min-height:22px;margin-top:8px;font-size:16px;line-height:22px;color:#ff9a9a'), ta = el('textarea', 'display:block;width:100%;height:' + (lo ? 48 : 64) + 'px;margin-top:' + gp + 'px;box-sizing:border-box;padding:8px;font-size:16px;color:#fff;background:#14101c;border:3px solid #1e1428;border-radius:8px;resize:none;-webkit-user-select:text;user-select:text', { spellcheck: false, autocapitalize: 'off', autocomplete: 'off' });
  const shut = el('button', bc('#c0455a', 48), { type: 'button', textContent: '關閉', onclick: svClose }), tip = s => el('div', 'margin-top:8px;font-size:16px;line-height:22px;color:#ffe9a8', { textContent: s });
  svBox = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:8;overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(20,16,28,.72);touch-action:manipulation'); svBox.say = (s, ok) => { say.style.color = ok ? '#8aff9a' : '#ff9a9a'; say.textContent = s; };
  box.append(el('div', 'font-size:26px;color:#ffe14d', { textContent: out ? '下載存檔' : '匯入存檔' }));
  if (out) {
    const s = packSave(SV), save = el('button', bc('#4caf50', bh), { type: 'button', textContent: '存成檔案', onclick: () => shareSave(s) });
    const copy = el('button', bc('#3a7bd0', 48), { type: 'button', textContent: '複製存檔文字', onclick: () => { let ok = false; ta.focus(); ta.setSelectionRange(0, s.length); try { ok = document.execCommand('copy'); } catch (e) { } svBox.say(ok ? '複製好了,可以貼到訊息或記事本' : '這裡不能自動複製,請長按上面的字,全選再複製', ok); } });
    ta.value = s; ta.readOnly = true; box.append(row(save), tip('跳出選單時,選有「檔案」兩個字的那個'), ta, say, row(copy, shut));
  } else {
    const f = el('input', 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;font-size:60px', { type: 'file', onchange: () => { say.textContent = ''; readSaveFile(f.files[0]); f.value = ''; } }), pick = el('label', bc('#4caf50', bh)); pick.append('選存檔檔案', f);
    const go = el('button', bc('#3a7bd0', 48), { type: 'button', textContent: '用貼上的匯入', onclick: () => { if (ta.value.trim()) readSaveText(ta.value.trim()); else svBox.say('上面還沒有貼東西'); } });
    ta.placeholder = '選不到檔案的話:打開存檔,全選、複製,貼在這裡'; box.append(row(pick), tip('跳出選單時,選「檔案」或「選擇檔案」'), ta, say, row(go, shut));
  }
  svBox.append(box); for (const n of ['keydown', 'keyup', 'mousedown', 'mouseup', 'mousemove', 'wheel', 'contextmenu']) svBox.addEventListener(n, e => { e.stopPropagation(); if (n === 'keydown' && e.key === 'Escape') svClose(); });
  document.body.append(svBox);
}
function shareSave(s) { // 手機:跳出手機自己的選單,可以存到「檔案」或傳給自己;不能這樣做的瀏覽器就直接下載
  const n = saveName(); let f = null; try { f = new File([s], n, { type: 'application/json' }); if (!navigator.canShare || !navigator.canShare({ files: [f] })) f = null; } catch (e) { f = null; }
  if (f) navigator.share({ files: [f] }).then(() => { if (svBox) svBox.say('存檔已經送出去了', 1); }, e => { if (e.name !== 'AbortError') downloadSave(); }); else downloadSave();
}
