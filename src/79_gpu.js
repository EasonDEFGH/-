// ---------- 顯示卡重開(老電腦常見):存起來的圖會全部變空白,要自動重畫 ----------
let gpuT = 0;
function redrawAll() { // 把所有存起來的圖丟掉,下一次要用時就會重畫
  pixGen++; SPA.pages.length = FXA.pages.length = 0; digC.clear(); for (const s of sprCache.values()) if (s.hi) s.hi = null;
  textCache.clear(); UIC.clear(); HUDC.clear(); crC.clear(); inkC.clear(); ICB.clear(); BP.R = 0; TBG = null; CLOUDS.length = 0;
  for (const d in OUTSKY) delete OUTSKY[d]; if (G.map) G.map.chunks.clear();
  for (const k in FXC) delete FXC[k]; for (const k in FXOWN) delete FXOWN[k]; fxIn.length = 0; fxJ = null; fxJobs = Object.keys(PFX.LIST); needFx(); // 特效在背景重算,算好以前先不畫
  resize();
}
function gpuBack() { clearTimeout(gpuT); gpuT = setTimeout(redrawAll, 120); } // 每張畫布會各通知一次,等一下再一起重畫
for (const c of [cv, WC]) { c.addEventListener('contextlost', () => onBlur()); c.addEventListener('contextrestored', gpuBack); }
