// ---------- 開發人員指令:按 / 打開輸入框(雙人時 / 是 2P 的互動鍵,改按 ` );手機在「設定」裡開 ----------
const CMDMAX = 1e9; // 金幣上限,和存檔檢查一樣
const cmdHint = '例如:/give 1000 money(輸入法要切成英文)';
let cmdOn = false, cmdBox = null, cmdIn = null, cmdMsg = null;
// 執行一行指令;回傳 [成功嗎, 要顯示的字]
function runCmd(line) {
  const s = line.normalize('NFKC').trim().replace(/^\/+\s*/, '').replace(/\s+/g, ' '), m = /^give (\S+) money$/i.exec(s);
  if (!m) return [false, '看不懂這個指令。' + cmdHint];
  const v = m[1].replace(/,/g, ''); if (!/^\d+$/.test(v) || !+v) return [false, '數字要是大於 0 的整數,例如:/give 1000 money'];
  const n = Math.min(+v, CMDMAX - SV.coins); if (n <= 0) return [false, '金幣已經到上限了'];
  SV.coins += n; saveGame(); return [true, '金幣 +' + n.toLocaleString('en-US') + '(現在有 ' + SV.coins.toLocaleString('en-US') + ')'];
}
// 不用 <form>:放在有限制的網頁框裡時,表單會被擋
function cmdSend() { const [ok, s] = runCmd(cmdIn.value); if (ok) { cmdClose(); toast(s, '#ffe14d', 4); sfx('coin'); } else { cmdMsg.textContent = s; cmdMsg.style.color = '#ff8a8a'; sfx('no'); } }
function cmdBuild() {
  const el = (tag, css, o = {}) => Object.assign(document.createElement(tag), o, { style: css + ';font-family:' + FONT.replace(/"/g, "'") });
  const btnCss = c => 'height:46px;padding:0 18px;font-size:18px;color:#fff;background:' + c + ';border:3px solid #1e1428;border-radius:8px;cursor:pointer';
  cmdBox = el('div', 'position:fixed;inset:0;z-index:9;display:none;background:rgba(20,16,28,.55);touch-action:manipulation');
  const box = el('div', 'margin:8vh auto 0;width:min(620px,92vw);box-sizing:border-box;padding:16px;background:#2f2742;border:4px solid #1e1428;border-radius:12px;color:#fff');
  const row = el('div', 'display:flex;flex-wrap:wrap;gap:8px');
  cmdIn = el('input', 'flex:1 1 260px;min-width:0;height:46px;box-sizing:border-box;padding:0 12px;font-size:20px;color:#fff;background:#14101c;border:3px solid #1e1428;border-radius:8px;outline:none;-webkit-user-select:text;user-select:text', { type: 'text', maxLength: 60, spellcheck: false, autocapitalize: 'off', autocomplete: 'off', enterKeyHint: 'send' });
  cmdIn.setAttribute('autocorrect', 'off'); cmdIn.setAttribute('aria-label', '開發人員指令');
  cmdMsg = el('div', 'margin-top:10px;font-size:16px;color:#ffe9a8');
  const no = el('button', btnCss('#c0455a'), { type: 'button', textContent: '關閉', onclick: cmdClose });
  row.append(cmdIn, el('button', btnCss('#4caf50'), { type: 'button', textContent: '送出', onclick: cmdSend }), no); box.append(row, cmdMsg); cmdBox.append(box); document.body.append(cmdBox);
  // 打字和點擊都留在輸入框裡,不要傳給遊戲
  for (const n of ['keydown', 'keyup', 'mousedown', 'mouseup', 'mousemove', 'wheel', 'contextmenu']) cmdBox.addEventListener(n, e => { e.stopPropagation(); if (n !== 'keydown' || e.isComposing || e.keyCode === 229) return; if (e.key === 'Escape') cmdClose(); else if (e.key === 'Enter' && e.target === cmdIn) { e.preventDefault(); cmdSend(); } });
  cmdBox.addEventListener('mousedown', e => { if (e.target === cmdBox) cmdClose(); });
}
function cmdOpen() { if (cmdOn) return; if (!cmdBox) cmdBuild(); cmdOn = true; clearInput(); for (const p of G.players) p.hold = null; cmdMsg.textContent = cmdHint; cmdMsg.style.color = '#ffe9a8'; cmdIn.value = '/'; cmdBox.style.display = 'block'; setTimeout(() => { if (cmdOn) { cmdIn.focus(); cmdIn.setSelectionRange(9, 9); } }, 0); }
function cmdClose() { if (!cmdOn) return; cmdOn = false; cmdIn.blur(); cmdBox.style.display = 'none'; clearInput(); }
// 這個按鍵是不是要打開輸入框
const cmdKey = c => { if (cmdOn || c !== 'Backquote' && !(c === 'Slash' && (!SV.coop || G.scene === 'title'))) return cmdOn; cmdOpen(); return true; };
