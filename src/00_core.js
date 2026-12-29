'use strict';
// ---------- 數學工具 ----------
const TAU = Math.PI * 2;
for (const C of [Array, String]) if (!C.prototype.at) Object.defineProperty(C.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true }); // 舊手機、舊瀏覽器沒有這個
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const pw = (a, b) => b === 2 ? a * a : Math.pow(a, b); // 次方都用這個:連線時會換成每台都算得一樣的版本(不要用 **)
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const d2 = (a, b) => pw(a.x - b.x, 2) + pw(a.y - b.y, 2);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const fmt = n => { n = Math.round(n); return n >= 1e8 ? (Math.floor(n / 1e7) / 10).toFixed(1) + '億' : n >= 1e5 ? (Math.floor(n / 1e3) / 10).toFixed(1) + '萬' : String(n); }; // 直接去掉尾數:差一點才買得起時,不能看起來剛好夠
const mmss = t => { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
function weighted(list, w) {
  let s = 0; for (const x of list) s += w(x);
  let r = Math.random() * s;
  for (const x of list) { r -= w(x); if (r <= 0) return x; }
  return list[list.length - 1];
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randi(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- 畫布 ----------
// 邏輯畫面高 720;PX = 每個邏輯單位對應的實際像素,效能不足時會自動降低。
const cv = document.getElementById('c');
let X = cv.getContext('2d', { alpha: false });
const FONT = '"Microsoft JhengHei","PingFang TC","Noto Sans TC","Noto Sans CJK TC","WenQuanYi Zen Hei",sans-serif';
const OUT = '#1c1424';
let VW = 1280, VH = 720, PX = 1, US = 1, UX = 0, UY = 0, UE = 0; // UE:畫面比 16:9 寬時,選單左右各能多出來的寬度
let resScale = 1;
const ART = 0.375; // 1 個邏輯單位 = 幾個像素點(畫面大約 270 點高)
let PN = 3, DPX = 1; // PN:1 個像素點佔畫布幾格(一定是整數);DPX:畫布的 1 格等於螢幕幾個像素
let PNL = [3];     // 可以選的 PN,前面的比較細、後面的比較省
let TOUCH = false, PORT = false; try { TOUCH = matchMedia('(pointer:coarse)').matches; } catch (e) { }
// 手機直著拿時把畫面轉 90 度,所以不用解除螢幕旋轉鎖定也能橫著玩
const scrPos = (x, y) => PORT ? [y / innerHeight, 1 - x / innerWidth] : [x / innerWidth, y / innerHeight];
let szW = 0, szH = 0;
function resize() {
  szW = innerWidth; szH = innerHeight; PORT = TOUCH && innerHeight > innerWidth; const sw = PORT ? innerHeight : innerWidth, sh = PORT ? innerWidth : innerHeight;
  cv.style.width = sw + 'px'; cv.style.height = sh + 'px'; cv.style.transform = PORT ? 'translateX(' + innerWidth + 'px) rotate(90deg)' : 'none';
  const w = Math.max(320, sw), h = Math.max(240, sh), asp = w / h, dev = h * (window.devicePixelRatio || 1);
  VH = asp < 4 / 3 ? 960 / asp : 720 * asp > 1700 ? 1700 / asp : 720;
  const want = dev / VH / ART; let n0 = clamp(Math.round(want), 2, 8); if (n0 === 7) n0 = 8; if (TOUCH && n0 === 5) n0 = 6;
  if (want > 1.5 && want < 9) VH = dev / (n0 * ART); VW = VH * asp;
  // 手機和慢的電腦:畫布畫小張一點,再由瀏覽器放大。只用整數倍,字和像素才不會糊掉
  PNL = { 2: [2], 3: [3], 4: TOUCH ? [2] : [4, 2], 5: [5], 6: [3, 2], 8: TOUCH ? [2] : [4, 2] }[n0]; PN = resScale > 0.88 || PNL.length < 2 ? PNL[0] : PNL[1]; DPX = n0 / PN; cv.style.imageRendering = 'pixelated'; const px = PN * ART, bw = Math.round(VW * px), bh = Math.round(VH * px);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  if (Math.abs(px - PX) > 0.001) PX = px;
  US = Math.min(VW / 1280, VH / 720); UX = (VW - 1280 * US) / 2; UY = (VH - 720 * US) / 2; UE = clamp(Math.floor(UX / US) - 8, 0, 120);
}
function setRes(s) { if (s !== resScale) { resScale = s; resize(); } }

// ---------- 輸入 ----------
const BUILD = '__BUILD__'; // 版本號,打包時填進來
let NET = null, NSIM = 0; // NET:連線中的資料(76_net.js),沒連線就是 null;NSIM=1:連線時正在算遊戲(不是在畫圖)
const VRND = Math.random, vfx = fn => NSIM ? netVis(fn) : fn(); // 只跟畫面、聲音有關的東西包在 vfx 裡:用自己的亂數,不影響連線的結果
let keys = Object.create(null), pressed = Object.create(null);
let mouse = { x: 0, y: 0, fx: 0.5, fy: 0.5, down: false, moved: false, click: false, wheel: 0 };
const KEYFALL = { ' ': 'Space', Enter: 'Enter', Escape: 'Escape', '/': 'Slash', '.': 'Period', Tab: 'Tab' };
function codeOf(e) {
  if (e.code && e.code !== 'Unidentified') return e.code;
  if (/^[a-z]$/i.test(e.key)) return 'Key' + e.key.toUpperCase();
  if (/^[0-9]$/.test(e.key)) return 'Digit' + e.key;
  return KEYFALL[e.key] || e.key;
}
addEventListener('keydown', e => {
  const c = codeOf(e);
  if (e.ctrlKey || e.metaKey || e.altKey || /^(F\d+$|Audio|Volume|Media|Browser|GoBack|Launch|Power|Wake|Sleep|Lock)/.test(c)) return; // 手機按音量鍵不能當成「改用鍵盤」
  e.preventDefault(); initAudio(); if (!e.repeat && cmdKey(c)) return; if (TOUCH) { TOUCH = false; clearTouch(); resize(); }
  if (!keys[c]) pressed[c] = true;
  if (!e.repeat && UIK.ok.includes(c)) uiNow(1);
  keys[c] = true;
});
addEventListener('keyup', e => { const c = codeOf(e); keys[c] = false; if (/^(Meta|OS)/.test(c)) for (const k in keys) keys[k] = false; }); // Mac 按著 Command 的時候,別的鍵放開不會通知
function clearInput() { mouse.down = false; clearTouch(); for (const k in keys) keys[k] = false; for (const k in pressed) delete pressed[k]; }
addEventListener('blur', () => { clearInput(); if (typeof onBlur === 'function') onBlur(); });
function mousePos(e) {
  [mouse.fx, mouse.fy] = scrPos(e.clientX, e.clientY);
  mouse.x = (mouse.fx * VW - UX) / US;
  mouse.y = (mouse.fy * VH - UY) / US;
}
addEventListener('mousemove', e => { mousePos(e); mouse.moved = true; if (!(e.buttons & 1)) mouse.down = mouse.held = mouse.drag = false; });
addEventListener('mousedown', e => { if (e.button === 0) { mousePos(e); mouse.moved = true; mouse.click = true; mouse.down = !G.ui; mouse.held = true; initAudio(); uiNow(); } });
for (const t of ['mouseup', 'pointerup']) addEventListener(t, e => { if (e.pointerType !== 'touch' && (e.button === 0 || !(e.buttons & 1))) mouse.down = mouse.held = mouse.drag = false; }); // 瀏覽器偶爾會漏掉 mouseup
const MWH = { t: -1e9, a: 0, pad: 0, f: -1e9 }; // 滾輪一次就是一格;筆電的觸控板一滑會連送幾十次小小的,要加起來算,不然一滑就翻到最後一頁
addEventListener('wheel', e => {
  const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode ? 400 : 1), t = performance.now(), tree = G.ui === 'tree', zm = e.ctrlKey && tree; if (zm) { e.preventDefault(); mousePos(e); } if (!d) return;
  if (t - MWH.t > 160) { MWH.a = 0; MWH.pad = Math.abs(d) * (window.devicePixelRatio || 1) < 50 && !(e.wheelDeltaY && e.wheelDeltaY % 120 === 0); } MWH.t = t;
  if (!MWH.pad) { if (zm) mouse.zoom = (mouse.zoom || 0) - Math.sign(d); else mouse.wheel += Math.sign(d); return; }
  if (zm) mouse.zoom = (mouse.zoom || 0) - d / 15; else if (tree) mouse.wheel += d / 100;
  else if (Math.abs(MWH.a += d) > 60) { const s = Math.sign(MWH.a); MWH.a = 0; if (t - MWH.f > 260) { MWH.f = t; mouse.wheel += s; } }
}, { passive: false });
addEventListener('contextmenu', e => { e.preventDefault(); mouse.right = true; });
addEventListener('resize', resize); document.addEventListener('gesturestart', e => e.preventDefault()); // iPhone 不理會「不能縮放」的設定,不擋的話兩指會把整個網頁放大,回不來
const anyKey = list => list.some(k => keys[k]);
const anyPressed = list => list.some(k => pressed[k]);
const KM = [
  { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], dash: ['Space'], act: ['KeyE'], ult: ['KeyQ'], atk: ['KeyG'], sk: [['Digit1'], ['Digit2'], ['Digit3'], ['Digit4']], tk: [['KeyZ'], ['KeyX'], ['KeyC'], ['KeyV']] },
  { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], dash: ['Enter', 'NumpadEnter', 'Numpad0'], act: ['Slash', 'Numpad1'], ult: ['Period', 'Numpad2'], atk: ['Comma', 'Numpad3'], sk: [['KeyK', 'Numpad4'], ['KeyL', 'Numpad5'], ['Semicolon', 'Numpad6'], ['Quote', 'Numpad7']], tk: [['Digit7', 'Numpad8'], ['Digit8', 'Numpad9'], ['Digit9', 'NumpadDivide'], ['Digit0', 'NumpadMultiply']] },
];
const KMSOLO = {}; for (const k in KM[0]) KMSOLO[k] = k === 'sk' || k === 'tk' ? KM[0][k].map((a, i) => a.concat(KM[1][k][i])) : KM[0][k].concat(KM[1][k]); KMSOLO.atk.push('KeyJ');

// ---------- 音效與音樂:音樂由程式合成,音效在 07_sound.js ----------
let AC = null, sfxGain, musGain, noiseBuf;
const VOL = { sfx: 0.6, mus: 0.35, mute: false };
function initAudio() {
  if (AC) { if (AC.state !== 'running') AC.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    AC = new C();
    sfxGain = AC.createGain(); musGain = AC.createGain();
    sndGraph();
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol(); sndLoad();
  } catch (e) { AC = null; }
}
function applyVol() { if (!AC) return; musGain.gain.cancelScheduledValues(0); /* 放大招時排好的「等一下調回來」要取消,不然剛改的音量會被蓋掉 */ sfxGain.gain.value = VOL.mute ? 0 : VOL.sfx; musGain.gain.value = VOL.mute ? 0 : VOL.mus * 0.6; }
function tone(f0, f1, dur, type = 'square', vol = 0.2, delay = 0, out = sfxGain) {
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.2, freq = 1200, delay = 0, type = 'lowpass', out = sfxGain) {
  const t = AC.currentTime + delay, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.3), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const SFX0 = { // 備用:錄音還沒解開時先用這些
  swing: () => noise(0.12, 0.13, 2400, 0, 'bandpass'), shoot: () => tone(620, 240, 0.09, 'square', 0.06),
  hit: () => { noise(0.06, 0.13, 1800); tone(210, 90, 0.07, 'square', 0.07); }, crit: () => { noise(0.1, 0.2, 2600); tone(420, 110, 0.14, 'sawtooth', 0.12); },
  hurt: () => { tone(300, 80, 0.25, 'sawtooth', 0.2); noise(0.15, 0.15, 900); }, die: () => { tone(260, 60, 0.16, 'square', 0.06); },
  boom: () => { noise(0.45, 0.42, 900); tone(130, 35, 0.4, 'sine', 0.4); }, zap: () => { noise(0.16, 0.15, 5200, 0, 'highpass'); tone(1500, 180, 0.13, 'sawtooth', 0.07); },
  ice: () => { tone(1500, 2300, 0.12, 'triangle', 0.1); tone(2100, 2800, 0.12, 'triangle', 0.07, 0.05); }, fire: () => noise(0.25, 0.16, 1100),
  gem: () => tone(900, 1350, 0.06, 'triangle', 0.08), coin: () => { tone(1100, 1100, 0.05, 'square', 0.05); tone(1500, 1500, 0.09, 'square', 0.05, 0.05); },
  heal: () => { tone(520, 780, 0.14, 'triangle', 0.15); tone(780, 1050, 0.18, 'triangle', 0.14, 0.1); }, item: () => [660, 880, 1100].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.14, i * 0.07)),
  legend: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.28, 'triangle', 0.17, i * 0.08)),
  level: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.16, 'square', 0.08, i * 0.07)),
  ui: () => tone(560, 640, 0.04, 'square', 0.05), ok: () => { tone(620, 620, 0.05, 'square', 0.07); tone(930, 930, 0.08, 'square', 0.07, 0.05); },
  no: () => tone(200, 140, 0.18, 'square', 0.1), dash: () => noise(0.16, 0.16, 3200, 0, 'bandpass'), crate: () => { noise(0.18, 0.28, 1500); tone(170, 70, 0.12, 'square', 0.1); },
  door: () => { noise(0.25, 0.25, 500); tone(95, 55, 0.25, 'square', 0.14); }, chest: () => { tone(300, 500, 0.12, 'square', 0.1); [784, 988, 1175].forEach((f, i) => tone(f, f, 0.15, 'triangle', 0.14, 0.12 + i * 0.08)); },
  forge: () => { tone(1900, 1700, 0.15, 'triangle', 0.18); noise(0.08, 0.2, 4200, 0, 'highpass'); }, roar: () => { tone(140, 48, 0.9, 'sawtooth', 0.3); noise(0.8, 0.24, 700); },
  warn: () => { tone(740, 740, 0.12, 'square', 0.12); tone(740, 740, 0.12, 'square', 0.12, 0.2); }, slip: () => tone(420, 1500, 0.2, 'sine', 0.13), bounce: () => tone(200, 330, 0.08, 'sine', 0.16),
  ult: () => { tone(200, 1200, 0.35, 'sawtooth', 0.14); noise(0.4, 0.2, 2600); }, win: () => [523, 523, 523, 698, 880, 784, 880, 1046].forEach((f, i) => tone(f, f, 0.2, 'square', 0.1, i * 0.12)),
  lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.3, 'triangle', 0.18, i * 0.2)),
};
// 音樂在 09_music.js
