// ---------- 主迴圈 ----------
function fullscreen() { // 舊的平板要用 webkit 開頭的名字;有些手機完全不能
  const D = document, E = D.documentElement, no = () => toast('這個瀏覽器不能全螢幕' + (TOUCH ? '' : ',可以試試 F11'), '#ff8a8a');
  try { if (D.fullscreenElement || D.webkitFullscreenElement) (D.exitFullscreen || D.webkitExitFullscreen).call(D); else { const p = (E.requestFullscreen || E.webkitRequestFullscreen).call(E); if (p && p.catch) p.catch(no); } } catch (e) { no(); }
}
function toTitle() { clearWorld(); G.run = null; G.scene = 'title'; G.map = null; openUI('title'); music('base'); }
function onBlur() { if (G.scene !== 'title') saveGame(); if (busy_() && !G.ui) openUI('pause'); }
const busy_ = () => G.scene === 'run' ? G.run && !G.run.over : G.play && G.play.st !== 3; // 正在打關卡或玩小遊戲(還沒結束)
// 手機的「返回」(從螢幕旁邊滑一下)很容易不小心碰到:打關卡時先變成暫停,再按一次才會離開
let bkOn = 0; const backGuard = () => { if (bkOn || G.ui || !busy_()) return; try { history.pushState({ mb: 1 }, ''); bkOn = 1; } catch (e) { } };
cv.addEventListener('touchend', backGuard); addEventListener('mousedown', backGuard); addEventListener('popstate', () => { if (!bkOn) return; bkOn = 0; if (!busy_()) return; onBlur(); toast('再按一次「返回」就會離開遊戲', '#ffe14d', 4); });
G.t0 = 0; let lastT = 0;
function hotkeys() {
  if (pressed.KeyM) { OPT.mute = !OPT.mute; saveOpt(); toast(OPT.mute ? '已靜音(按 M 打開)' : '聲音已打開'); } if (pressed.KeyF) fullscreen();
  if (G.ui || (G.run && G.run.over)) return; if (pressed.KeyR) { OPT.atk = manAtk() ? 'auto' : 'manual'; saveOpt(); toast(manAtk() ? '普通攻擊:手動(按住 ' + (G.players.length > 1 && !NET ? '1P「G」、2P「,」' : '「J」或滑鼠左鍵') + ')' : '普通攻擊:自動', '#ffe14d'); } if (pressed.KeyT) { OPT.skill = manSkill() ? 'auto' : 'manual'; saveOpt(); toast(manSkill() ? '技能:自己按' : '技能:自動放', '#ffe14d'); } if (pressed.Escape || pressed.KeyP) { openUI('pause'); return; } mapKey(); if (G.ui) return; if (pressed.KeyB && !G.play && !lordBag()) openUI('bag', { p: ui.hero });
}
function frame(ts) {
  requestAnimationFrame(frame); if (lock30() && ts - lastT > 0 && ts - lastT < 26) return; const raw = clamp((ts - lastT) / 1000 || 0, 0, 1); lastT = ts;
  try { tick(raw); if (errN > 0) errN -= 0.02; } catch (e) { crashed(e); }
}
// 萬一出錯:把畫面狀態救回來繼續玩;一直錯就先存檔回基地,不會整個卡死
const MAINX = X; let errN = 0;
function crashed(e) {
  console.error(e); UC = null; OWNA = PAS = 0; WM = false; X = MAINX; X.setTransform(PX, 0, 0, PX, 0, 0); X.globalAlpha = 1; for (const k in pressed) delete pressed[k]; for (const p of G.players) p.hold = null; mouse.click = mouse.right = false;
  if (errN < 1) toast('遇到小錯誤,已自動恢復(' + String(e && e.message).slice(0, 60) + ')', '#ff8a8a'); errN++;
  if (errN > 20) { errN = 0; for (const k in keys) keys[k] = false; G.arg = null; saveGame(); try { if (G.scene === 'run') { G.ui = null; enterBase(); } else toTitle(); toast('剛才出了問題,先帶你回來,進度已存好', '#ffe14d'); } catch (_) { toTitle(); } }
}
function sleepPage() { // 遊戲在別的視窗打開了:這裡先停,按一下再換回來
  ui.items = []; uiSpace(); X.imageSmoothingEnabled = true; X.lineJoin = X.lineCap = 'round'; X.globalAlpha = 1; dim(1); panel(290, 200, 700, 300, '在另一個視窗玩');
  txt('遊戲已經在另一個視窗打開,這裡先停下來,', 640, 274, 22); txt('這樣兩邊的進度才不會互相蓋掉。', 640, 308, 22); btn('wake', 470, 370, 340, 80, '改在這裡玩', wakeWin, { c: '#4caf50', size: 28 }); uiInput();
}
function tick(raw) {
  if (innerWidth !== szW || innerHeight !== szH) resize(); // iPhone 轉方向時,有時候先通知、過一下才換成新的大小
  if (asleep) { ui.t += Math.min(raw, 0.1); G.t0 += Math.min(raw, 0.1); if (AC && AC.state === 'running') AC.suspend(); sleepPage(); for (const k in pressed) delete pressed[k]; mouse.click = mouse.right = mouse.moved = mouse.down = false; mouse.wheel = 0; return; }
  perfTick(raw); if (fxJobs.length) fxTick(raw, G.scene === 'run' && !G.ui); const dt = Math.min(raw, 0.1); G.t0 += dt; ui.t += dt; G.toasts = G.toasts.filter(t => (t.t -= dt) > 0); if (G.banner && !G.ui && (G.banner.t -= dt) <= 0) G.banner = null;
  // 畫面慢的時候戰鬥分成幾小步算,不然 30 格會打得比 60 格少
  hotkeys(); const n = Math.max(1, Math.ceil(dt / 0.0205)); if (NET) netFrame(Math.min(raw, 0.25)); else for (let i = 0; i < n && !cmdOn; i++) { update(dt / n); for (const k in pressed) if (i === 0 && n > 1 && !G.ui) delete pressed[k]; }
  X.imageSmoothingEnabled = true; X.lineJoin = 'round'; X.lineCap = 'round'; X.globalAlpha = 1; if (G.scene !== 'title' && G.map) { renderWorld(); if (NET) netHUD(); else drawHUD(); } if (G.ui) { if (NET) netSolo(drawUI); else drawUI(); } drawToasts(); musicTick(); wakeTick();
  for (const k in pressed) delete pressed[k]; mouse.click = false; mouse.right = false; if (G.ui) { mouse.down = false; if (!NET) for (const p of G.players) p.hold = null; } mouse.moved = false; mouse.wheel = 0;
}
addEventListener('pagehide', saveGame); document.addEventListener('visibilitychange', () => { if (document.hidden) { saveGame(); onBlur(); if (AC) AC.suspend(); } else if (AC && !asleep) AC.resume(); });
setInterval(() => { if (SV && G.scene !== 'title') saveGame(); }, 20000);
takeWin(); loadOpt(); SV = loadGame() || newSave(); saveGame(); if ([0, 1, 2].includes(OPT.al)) autoL = OPT.al; if (OPT.ar >= 0.5 && OPT.ar <= 1) autoRes = OPT.ar; applyFx(); resize(); toTitle(); loadSay(); netFromHash(); requestAnimationFrame(frame);
