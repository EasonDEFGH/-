// ---------- 主迴圈 ----------
function fullscreen() { try { if (document.fullscreenElement) document.exitFullscreen(); else { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => toast('這個瀏覽器不能全螢幕,可以試試 F11', '#ff8a8a')); } } catch (e) { toast('這個瀏覽器不能全螢幕,可以試試 F11', '#ff8a8a'); } }
function toTitle() { clearWorld(); G.run = null; G.scene = 'title'; G.map = null; openUI('title'); music('base'); }
function onBlur() { if (G.scene === 'run' && !G.ui && !(G.run && G.run.over)) openUI('pause'); }
G.t0 = 0; let lastT = 0;
function hotkeys() {
  if (pressed.KeyM) { OPT.mute = !OPT.mute; saveOpt(); toast(OPT.mute ? '已靜音(按 M 打開)' : '聲音已打開'); } if (pressed.KeyF) fullscreen();
  if (G.ui || (G.run && G.run.over)) return; if (pressed.Escape || pressed.KeyP) { openUI('pause'); return; } if (pressed.KeyB || pressed.Tab) openUI('bag', { p: ui.hero });
}
function frame(ts) {
  requestAnimationFrame(frame); const raw = Math.min(1, (ts - lastT) / 1000 || 0); lastT = ts; tick(raw);
}
function tick(raw) {
  perfTick(raw); if (fxJobs.length) bakeFx(G.scene === 'run' && !G.ui ? 3 : 9); const dt = Math.min(raw, 0.1); G.t0 += dt; ui.t += dt; G.toasts = G.toasts.filter(t => (t.t -= dt) > 0); if (G.banner && !G.ui && (G.banner.t -= dt) <= 0) G.banner = null;
  hotkeys(); const n = Math.max(1, Math.ceil(dt / 0.034)); for (let i = 0; i < n; i++) { update(dt / n); for (const k in pressed) if (i === 0 && n > 1 && !G.ui) delete pressed[k]; }
  X.imageSmoothingEnabled = true; X.lineJoin = 'round'; X.lineCap = 'round'; X.globalAlpha = 1; if (G.scene !== 'title' && G.map) { renderWorld(); drawHUD(); } if (G.ui) drawUI(); drawToasts(); musicTick();
  for (const k in pressed) delete pressed[k]; mouse.click = false; mouse.moved = false; mouse.wheel = 0;
}
addEventListener('pagehide', saveGame); document.addEventListener('visibilitychange', () => { if (document.hidden) { saveGame(); onBlur(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
setInterval(() => { if (SV && G.scene !== 'title') saveGame(); }, 20000);
loadOpt(); SV = loadGame() || newSave(); saveGame(); applyFx(); resize(); toTitle(); requestAnimationFrame(frame);
