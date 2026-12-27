// ---------- 輸入框 ----------
const COINMAX = 1e9; // 金幣上限,和存檔檢查一樣
let cmdOn = false, cmdBox = null, cmdIn = null, cmdTaps = [];
function runCmd(line) {
  const m = /^\W*give[a-z\s]*(?<![\d.-])(\d[\d,]*)(\D*)$/i.exec(line.normalize('NFKC').trim()); if (!m || !/^\W*$|^\W*(m|coin|gold)|[金錢钱]/i.test(m[2])) return ''; // 少空格、多標點、尾巴拼錯都算數
  const n = Math.min(+m[1].replace(/,/g, ''), COINMAX - SV.coins); if (!(n > 0)) return '';
  if (NET) netWork(); SV.coins += n; saveGame(); return '金幣 +' + n.toLocaleString('en-US');
}
function cmdSend(quiet) { // 失敗時框線變紅、輸入框留著,可以直接改;quiet:可能只是在選字,看不懂就當沒按
  if (!cmdOn) return; const s = runCmd(cmdIn.value); if (s) { cmdClose(); toast(s, '#ffe14d', 4); sfx('coin'); } else if (quiet !== 1) { cmdIn.style.borderColor = '#ff4a5a'; sfx('no'); }
}
function cmdBuild() { // 不用 <form>:放在有限制的網頁框裡時,表單會被擋
  const el = (tag, css, o = {}) => Object.assign(document.createElement(tag), o, { style: css + ';font-family:' + FONT.replace(/"/g, "'") });
  const btnCss = c => 'height:46px;padding:0 18px;font-size:18px;color:#fff;background:' + c + ';border:3px solid #1e1428;border-radius:8px;cursor:pointer';
  cmdBox = el('div', 'position:fixed;inset:0;z-index:9;display:none;background:rgba(20,16,28,.4);touch-action:manipulation');
  const box = el('div', 'display:flex;flex-wrap:wrap;gap:8px;margin:8vh auto 0;width:min(620px,92vw);box-sizing:border-box;padding:12px;background:#2f2742;border:4px solid #1e1428;border-radius:12px');
  cmdIn = el('input', 'flex:1 1 260px;min-width:0;height:46px;box-sizing:border-box;padding:0 12px;font-size:20px;color:#fff;background:#14101c;border:3px solid #1e1428;border-radius:8px;outline:none;-webkit-user-select:text;user-select:text', { type: 'text', maxLength: 60, spellcheck: false, autocapitalize: 'off', autocomplete: 'off', enterKeyHint: 'send' }); cmdIn.setAttribute('autocorrect', 'off'); cmdIn.addEventListener('input', () => { cmdIn.style.borderColor = '#1e1428'; });
  for (const [t, c, f] of [['送出', '#4caf50', cmdSend], ['關閉', '#c0455a', cmdClose]]) { const b = el('button', btnCss(c), { type: 'button', textContent: t, onclick: () => f() }); b.addEventListener('touchend', e => { e.preventDefault(); f(); }); box.append(b); } // 手機:鍵盤收起來會讓按鈕移位,所以放開手指就算
  box.prepend(cmdIn); cmdBox.append(box); document.body.append(cmdBox);
  // 打字和點擊都留在輸入框裡,不要傳給遊戲
  for (const n of ['keydown', 'keyup', 'mousedown', 'mouseup', 'mousemove', 'wheel', 'contextmenu']) cmdBox.addEventListener(n, e => { e.stopPropagation(); if (n !== 'keydown') return; const im = e.isComposing || e.keyCode === 229; if (e.key === 'Escape') { if (!im) cmdClose(); } else if (e.key === 'Enter' && e.target === cmdIn) { if (im) setTimeout(cmdSend, 60, 1); else { e.preventDefault(); cmdSend(); } } });
  cmdIn.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak') { e.preventDefault(); cmdSend(); } });
  cmdBox.addEventListener('mousedown', e => { if (e.target === cmdBox) cmdClose(); });
}
function cmdOpen(now) { if (cmdOn) return; if (!cmdBox) cmdBuild(); cmdOn = true; clearInput(); for (const p of G.players) p.hold = null; cmdIn.value = '/'; cmdIn.style.borderColor = '#1e1428'; cmdBox.style.display = 'block'; const f = () => { if (cmdOn) { cmdIn.focus(); cmdIn.setSelectionRange(9, 9); } }; if (now) f(); else setTimeout(f, 0); }
function cmdClose() { if (!cmdOn) return; cmdOn = false; cmdIn.blur(); cmdBox.style.display = 'none'; clearInput(); scrollTo(0, 0); }
function cmdKey(c) { const p = ME(); if (cmdOn) return true; if (c !== 'Backquote' && (c !== 'Slash' || SV.coop && G.scene !== 'title' || !G.ui && p && (p.near || p.nearItem))) return false; cmdOpen(); return true; }
function cmdTap(o) { if (G.scene !== 'base' || G.ui || o.sx > 286 || o.sy > 62) return; const t = performance.now(); cmdTaps = cmdTaps.filter(q => t - q < 2500); if (cmdTaps.push(t) >= 5) { cmdTaps = []; cmdOpen(1); } }
