'use strict';
// ---------- 數學工具 ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const fmt = n => { n = Math.round(n); return n >= 1e8 ? (n / 1e8).toFixed(1) + '億' : n >= 1e5 ? (n / 1e4).toFixed(1) + '萬' : String(n); };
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
let VW = 1280, VH = 720, PX = 1, US = 1, UX = 0, UY = 0;
let resScale = 1;
const ART = 0.375; // 1 個邏輯單位 = 幾個像素點(畫面大約 270 點高)
let PN = 3;        // 1 個像素點放大成幾個螢幕像素(一定是整數)
let TOUCH = false, PORT = false; try { TOUCH = matchMedia('(pointer:coarse)').matches; } catch (e) { }
// 手機直著拿時把畫面轉 90 度,所以不用解除螢幕旋轉鎖定也能橫著玩
const scrPos = (x, y) => PORT ? [y / innerHeight, 1 - x / innerWidth] : [x / innerWidth, y / innerHeight];
function resize() {
  PORT = TOUCH && innerHeight > innerWidth; const sw = PORT ? innerHeight : innerWidth, sh = PORT ? innerWidth : innerHeight;
  cv.style.width = sw + 'px'; cv.style.height = sh + 'px'; cv.style.transform = PORT ? 'translateX(' + innerWidth + 'px) rotate(90deg)' : 'none';
  const w = Math.max(320, sw), h = Math.max(240, sh), asp = w / h, dev = h * (window.devicePixelRatio || 1);
  VH = asp < 4 / 3 ? 960 / asp : 720 * asp > 1700 ? 1700 / asp : 720;
  const want = dev / VH / ART, n0 = clamp(Math.round(want), 2, 4), cap = TOUCH ? 3 : 4;
  if (want > 1.5 && want < 4.5) VH = dev / (n0 * ART); VW = VH * asp;
  PN = clamp(Math.round(Math.min(n0, cap) * resScale), 2, n0); const px = PN * ART, bw = Math.round(VW * px), bh = Math.round(VH * px);
  if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
  if (Math.abs(px - PX) > 0.001) { PX = px; textCache.clear(); }
  US = Math.min(VW / 1280, VH / 720); UX = (VW - 1280 * US) / 2; UY = (VH - 720 * US) / 2;
}
function setRes(s) { if (s !== resScale) { resScale = s; resize(); } }

// ---------- 文字(快取成圖片,避免每幀描邊) ----------
const textCache = new Map();
const mctx = document.createElement('canvas').getContext('2d');
function measure(str, size) { mctx.font = 'bold ' + size + 'px ' + FONT; return mctx.measureText(str).width; }
let TK = 1; // 目前文字的放大倍率
function textSprite(str, size, color, stroke) {
  const key = size + '|' + color + '|' + stroke + '|' + TK.toFixed(3) + '|' + str;
  let s = textCache.get(key);
  if (s) { textCache.delete(key); textCache.set(key, s); return s; }
  const st = size * TK >= 34 ? 2 : 1, k = TK / st, pad = stroke ? size * 0.16 + 1 : 1; // 大字用粗像素,小字保持清楚
  const w = measure(str, size) + pad * 2, h = size * 1.35 + pad * 2;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * k)); c.height = Math.max(1, Math.ceil(h * k));
  const g = c.getContext('2d');
  const face = f => { g.save(); g.scale(k, k); g.font = 'bold ' + size + 'px ' + FONT; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (f) { g.fillStyle = color; g.fillText(str, pad, h / 2); } else { g.lineWidth = size < 17 ? size * 0.22 : size * 0.3; g.strokeStyle = stroke; g.strokeText(str, pad, h / 2); } g.restore(); };
  const hard = () => { const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0; return d; };
  if (st > 1) { const keep = []; for (const f of stroke ? [0, 1] : [1]) { g.clearRect(0, 0, c.width, c.height); face(f); keep.push(hard()); } const o = keep[0].data; if (keep[1]) { const t = keep[1].data; for (let i = 0; i < t.length; i += 4) if (t[i + 3]) { o[i] = t[i]; o[i + 1] = t[i + 1]; o[i + 2] = t[i + 2]; o[i + 3] = 255; } } g.putImageData(keep[0], 0, 0); }
  else { if (stroke) face(0); face(1); }
  s = { c, w, h, st, k: TK };
  textCache.set(key, s);
  if (textCache.size > (TOUCH ? 320 : 700)) textCache.delete(textCache.keys().next().value);
  return s;
}
// align: 0 左, 0.5 中, 1 右;y 為文字中線
function txt(str, x, y, size = 18, color = '#fff', align = 0.5, stroke = OUT) {
  str = String(str); if (!str) return 0;
  if (WM) { TXQ.push([str, x, y, TOUCH ? size * 1.25 : size, color, align, stroke]); return 0; }
  const s = textSprite(str, size, color, stroke || ''), m = X.getTransform();
  if (Math.abs(m.a - s.k) < 0.004 && !m.b) { X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(s.c, Math.round((x - s.w * align) * m.a + m.e), Math.round((y - s.h / 2) * m.a + m.f), s.c.width * s.st, s.c.height * s.st); X.setTransform(m); }
  else { X.imageSmoothingEnabled = true; X.drawImage(s.c, x - s.w * align, y - s.h / 2, s.c.width * s.st / s.k, s.c.height * s.st / s.k); }
  return s.w;
}
const wrapCache = new Map();
function wrapLines(str, size, maxw) {
  const key = size + '|' + maxw + '|' + str; let r = wrapCache.get(key); if (r) return r;
  r = [];
  for (const para of String(str).split('\n')) {
    let line = '';
    for (const ch of para) {
      if (measure(line + ch, size) > maxw && line) {
        if (',。、!?:;)」%,!?:;)'.includes(ch)) { line += ch; r.push(line); line = ''; continue; }
        r.push(line); line = ch;
      } else line += ch;
    }
    r.push(line);
  }
  if (wrapCache.size > 400) wrapCache.clear();
  wrapCache.set(key, r); return r;
}
function para(str, x, y, size, color, maxw, align = 0, lh = 1.4, stroke = OUT) {
  const L = wrapLines(str, size, maxw);
  L.forEach((l, i) => txt(l, x, y + i * size * lh, size, color, align, stroke));
  return L.length * size * lh;
}

// ---------- 輸入 ----------
const keys = Object.create(null), pressed = Object.create(null);
const mouse = { x: 0, y: 0, fx: 0.5, fy: 0.5, down: false, moved: false, click: false, wheel: 0 };
const KEYFALL = { ' ': 'Space', Enter: 'Enter', Escape: 'Escape', '/': 'Slash', '.': 'Period', Tab: 'Tab' };
function codeOf(e) {
  if (e.code && e.code !== 'Unidentified') return e.code;
  if (/^[a-z]$/i.test(e.key)) return 'Key' + e.key.toUpperCase();
  if (/^[0-9]$/.test(e.key)) return 'Digit' + e.key;
  return KEYFALL[e.key] || e.key;
}
addEventListener('keydown', e => {
  const c = codeOf(e);
  if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(c)) return;
  e.preventDefault(); initAudio(); if (!e.repeat && cmdKey(c)) return; if (TOUCH) { TOUCH = false; clearTouch(); resize(); }
  if (!keys[c]) pressed[c] = true;
  keys[c] = true;
});
addEventListener('keyup', e => { keys[codeOf(e)] = false; });
function clearInput() { mouse.down = false; clearTouch(); for (const k in keys) keys[k] = false; for (const k in pressed) delete pressed[k]; }
addEventListener('blur', () => { clearInput(); if (typeof onBlur === 'function') onBlur(); });
function mousePos(e) {
  [mouse.fx, mouse.fy] = scrPos(e.clientX, e.clientY);
  mouse.x = (mouse.fx * VW - UX) / US;
  mouse.y = (mouse.fy * VH - UY) / US;
}
addEventListener('mousemove', e => { mousePos(e); mouse.moved = true; });
addEventListener('mousedown', e => { if (e.button === 0) { mousePos(e); mouse.moved = true; mouse.click = true; mouse.down = !G.ui; initAudio(); } });
addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
addEventListener('wheel', e => { mouse.wheel += Math.sign(e.deltaY); }, { passive: true });
addEventListener('contextmenu', e => { e.preventDefault(); mouse.right = true; });
addEventListener('resize', resize);
const anyKey = list => list.some(k => keys[k]);
const anyPressed = list => list.some(k => pressed[k]);
const KM = [
  { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], dash: ['Space'], act: ['KeyE'], ult: ['KeyQ'], atk: ['KeyG'], sk: [['Digit1'], ['Digit2'], ['Digit3'], ['Digit4']], tk: [['KeyZ'], ['KeyX'], ['KeyC'], ['KeyV']] },
  { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], dash: ['Enter', 'NumpadEnter', 'Numpad0'], act: ['Slash', 'Numpad1'], ult: ['Period', 'Numpad2'], atk: ['Comma', 'Numpad3'], sk: [['KeyK', 'Numpad4'], ['KeyL', 'Numpad5'], ['Semicolon', 'Numpad6'], ['Quote', 'Numpad7']], tk: [['Digit7', 'Numpad8'], ['Digit8', 'Numpad9'], ['Digit9', 'NumpadDivide'], ['Digit0', 'NumpadMultiply']] },
];
const KMSOLO = {}; for (const k in KM[0]) KMSOLO[k] = k === 'sk' || k === 'tk' ? KM[0][k].map((a, i) => a.concat(KM[1][k][i])) : KM[0][k].concat(KM[1][k]); KMSOLO.atk.push('KeyJ');

// ---------- 音效與音樂(全部由程式合成) ----------
let AC = null, sfxGain, musGain, noiseBuf;
const VOL = { sfx: 0.6, mus: 0.35, mute: false };
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    AC = new C();
    sfxGain = AC.createGain(); musGain = AC.createGain();
    const comp = AC.createDynamicsCompressor();
    sfxGain.connect(comp); musGain.connect(comp); comp.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol();
  } catch (e) { AC = null; }
}
function applyVol() { if (!AC) return; sfxGain.gain.value = VOL.mute ? 0 : VOL.sfx; musGain.gain.value = VOL.mute ? 0 : VOL.mus * 0.6; }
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
const SFX = {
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
const sfxLast = {};
function sfx(name) {
  if (!AC || VOL.mute || AC.state !== 'running') return;
  const now = AC.currentTime, gap = name === 'hit' || name === 'die' || name === 'gem' ? 0.05 : 0.035;
  if (now - (sfxLast[name] || -1) < gap) return;
  sfxLast[name] = now; SFX[name]();
}
// 音樂:16 步一小節的簡單音序器
const MUS = {
  base: { bpm: 96, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], root: 48, lead: [0, -1, 2, -1, 1, -1, 2, 1, 0, -1, 2, -1, 1, 2, 1, -1], drum: 0.35, wave: 'triangle' },
  fight: { bpm: 138, chords: [[0, 3, 7], [0, 3, 7], [8, 12, 15], [10, 14, 17]], root: 45, lead: [0, 1, 2, 1, 0, 1, 2, 1, 2, 1, 0, 1, 2, 2, 1, 0], drum: 1, wave: 'square' },
  boss: { bpm: 160, chords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [6, 10, 13]], root: 41, lead: [0, 0, 2, 0, 1, 0, 2, 1, 0, 0, 2, 0, 1, 2, 1, 2], drum: 1.2, wave: 'sawtooth' },
};
let musName = null, musStep = 0, musNext = 0;
function music(name) { if (musName !== name) { musName = name; musStep = 0; musNext = 0; } }
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
function musicTick() {
  if (!AC || !musName || VOL.mute || VOL.mus <= 0 || AC.state !== 'running') return;
  const M = MUS[musName], sl = 60 / M.bpm / 4, now = AC.currentTime;
  if (musNext < now) musNext = now + 0.05;
  while (musNext < now + 0.12) {
    const s = musStep % 16, bar = Math.floor(musStep / 16), ch = M.chords[bar % 4], dl = musNext - now;
    if (s % 4 === 0 || s === 10) tone(midi(M.root + ch[0] % 12), midi(M.root + ch[0] % 12), sl * 1.8, 'triangle', 0.26, dl, musGain);
    const l = M.lead[s]; if (l >= 0) { const f = midi(M.root + 24 + ch[l] + (bar % 8 > 3 && s % 8 === 6 ? 12 : 0)); tone(f, f, sl * 1.4, M.wave, M.wave === 'triangle' ? 0.16 : 0.05, dl, musGain); }
    if (s % 8 === 0) tone(130, 45, 0.12, 'sine', 0.38 * M.drum, dl, musGain);
    if (s % 8 === 4) noise(0.1, 0.15 * M.drum, 2600, dl, 'bandpass', musGain);
    if (s % 2 === 0) noise(0.03, 0.06 * M.drum, 7000, dl, 'highpass', musGain);
    musStep++; musNext += sl;
  }
}
