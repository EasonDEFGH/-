'use strict';
// ---------- 音樂:基地一首、每一關各一首,頭目戰是那一關曲子的激烈版。全部由程式合成 ----------
// 旋律一格是半拍:1~7 是音階的音,a~g 高八度,x y z 低一點的 5 6 7,「-」拉長、「.」休息。每段 8 小節,A、B 是每一小節的和聲
// 一首歌照「前奏 → A → A(加和聲)→ B → A(換樂器)→ 安靜段 → B」走,整輪結束再換調,要好幾分鐘才會完全重複
const SCL = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], mix: [0, 2, 4, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], har: [0, 2, 3, 5, 7, 8, 11], hij: [0, 1, 4, 5, 7, 8, 10] };
const SONGB = { k: 60, s: 'maj', bpm: 92, A: '13456345', a: '5-3-1-35 6-5-3--. 4-6-a-65 5---2-.. 6-a-6-53 5-3-1--. 4-4-3-2- 2---5---', B: '45362511', b: 'a-6-4-6- 7-5-2-5- 5-3-7-5- 6---3-.. 4-3-2-4- 5-7-b-7- a------- ....5-7-', L: ['flu', 'bell', 'mar'], ar: [0, 3, 2, 3], ba: 'long', dr: 'soft', sw: 0.12 };
const SONGS = [
  { k: 62, s: 'mix', bpm: 126, A: '17411745', a: '1--3--5- 4--2--4- 6--4--6- 5---3--- 1--3--5- 7--4--2- 4-5-6-4- 5---2-z-', B: '41714155', b: 'a--6--4- 5--3--5- 4--2--4- 3---1--- a-b-a-6- 5-a-5-3- 2-5-7-b- 7---5---', L: ['pul', 'tri', 'bell'], ar: [0, 1, 2, 3], ba: 'oct', dr: 'rock' },
  { k: 57, s: 'har', bpm: 118, A: '11451645', a: '1-5-3-5- 1-5-3-2- 4-a-6-a- 5-7-5-4- 1-5-3-5- 6-a-6-3- 4-6-4-2- 5---z---', B: '63414155', b: 'c--a--6- 5--3--5- 6--4--6- 5---3--- 4-6-a-6- 3-5-a-5- 7-b-7-5- 5-4-2-z-', L: ['org', 'flu', 'bell'], ar: [2, 4, 0, 3], ba: 'walk', dr: 'creep', sw: 0.18 },
  { k: 64, s: 'dor', bpm: 116, A: '11411345', a: '1..13.4. 5..4.3.1 4..46.5. 5-3-1-.. 1..13.4. 5..7.5.3 6-.5.4.2 5--..5.7', B: '74117455', b: 'b--a--7- 6--4--6- 5--3--1- 3---..13 4--b--a- a-6-4-6- 5-7-2-5- 5-------', L: ['plk', 'org', 'mar'], ar: [2, 0, 4, 3], ba: 'syn', dr: 'creep' },
  { k: 59, s: 'min', bpm: 116, A: '16371645', a: '5-a-7-5- 6-a-6-3- 5-7-5-3- 4-2---4- 5-a-c-a- 6-a-6-3- 4-6-a-6- 5---7---', B: '67136755', b: 'c-a-6-a- b-7-4-7- a-5-3-5- 7---5--- c-b-a-6- 7-a-b-4- 5-7-b-7- 5-------', L: ['bell', 'flu', 'bell'], ar: [1, 4, 2, 3], ba: 'long', dr: 'four' },
  { k: 62, s: 'phr', bpm: 136, A: '11211762', a: '1-1-5-43 1-1-5-6- 2-2-6-54 3-2-1--- 1-1-5-43 7-5-4-2- 6-a-6-3- 2---4-2-', B: '67116722', b: 'a--6--3- b--7--4- 5-a-5-3- 1---3-5- a-b-c-a- b-7-4-7- 6-4-2-4- 2-------', L: ['saw', 'pul', 'org'], ar: [4, 1, 0, 3], ba: 'gal', dr: 'rock' },
  { k: 55, s: 'dor', bpm: 124, A: '11771471', a: '5-5-55a- 5-3-1-3- 4-4-44b- 4-2-z-2- 3-4-5-a- 6-4-6-4- 7-5-4-2- 1---5---', B: '37143751', b: 'c--b-a5- b--7-4-- a--5-3-- 4-6-a--- c--b-a5- b-7-4-7- 5-7-b-7- a-------', L: ['str', 'pul', 'flu'], ar: [0, 2, 1, 3], ba: 'walk', dr: 'shan', sw: 0.24 },
  { k: 60, s: 'maj', bpm: 138, A: '16251625', a: '5.3.5.a. 6.3.a.6. 4.2.4.6. 5.7.5--. 5.3.5.a. c.a.6.3. 4.6.a.4. 5.7.b--.', B: '43214325', b: 'a-6.4.6. 7-5.3.5. 6-4.2.4. 5-3.1--. a-6.4.6. 7-5.3.5. 4-4.6.a. b---7---', L: ['pul', 'mar', 'bell'], ar: [0, 1, 2, 3], ba: 'oct', dr: 'four', sw: 0.2 },
  { k: 60, s: 'min', bpm: 130, A: '11671145', a: '1.1.3.1. 5-4-3-1- 6.6.a.6. 7-5-4-2- 1.1.3.1. 5-7-5-3- 4.4.6.4. 5---5-7-', B: '66774455', b: 'a---c-a- 6---a-6- b---d-b- 7---b-7- 6-4-6-a- 4-6-a-c- b-7-5-7- 5-------', L: ['sq', 'saw', 'plk'], ar: [1, 4, 0, 2], ba: 'puls', dr: 'mech' },
  { k: 64, s: 'hij', bpm: 118, A: '11211271', a: '1-2-3-4- 5-4343-- 6-5-4-2- 3-2-1--- 5-6-5-43 4-6-5-42 b-7-4-2- 1---..12', B: '41214421', b: 'a-b-a-6- 5-6543-- 6-5-4-2- 1---3-5- a-b-c-b- a-6-4-6- 6-4-2-4- 1-------', L: ['sit', 'flu', 'plk'], ar: [2, 0, 4, 3], ba: 'syn', dr: 'trib' },
  { k: 57, s: 'dor', bpm: 126, A: '14141741', a: '1.3.5.35 6.4.6.4. 5.3.a.53 4-6---.. 1.3.5.35 7.4.b.74 6.a.6.4. 3.1---..', B: '74117455', b: 'b.7.4.7. a.6.4.6. 5-3-5-a- 5---..57 b.7.b.d. c.a.6.a. b-7-5-7- 5-------', L: ['mar', 'flu', 'plk'], ar: [4, 0, 2, 3], ba: 'syn', dr: 'trib', sw: 0.16 },
  { k: 58, s: 'lyd', bpm: 130, A: '12651235', a: '3---5-a- b---6-4- a---6-3- 5---7-b- c---b-a- b-a-6-4- 5-7-b-7- 5-------', B: '65216322', b: 'c-a-6-a- b-7-5-7- d-b-6-b- c---a--- c-a-c-e- e-b-7-5- d-b-6-4- 6-------', L: ['str', 'flu', 'bell'], ar: [1, 4, 0, 3], ba: 'oct', dr: 'rock' },
  { k: 62, s: 'min', bpm: 134, A: '16751647', a: '1-5-a-75 6-3-6-a- 7-4-7-b- 5-2-5-7- 1-5-a-c- a-6-3-6- 4-6-a-6- 7---4---', B: '67516755', b: 'c--a--6- b--7--4- 5--7--b- a---5--- c-b-c-e- d-b-7-b- b-7-5-7- 5---7-b-', L: ['sq', 'str', 'bell'], ar: [4, 1, 2, 3], ba: 'gal', dr: 'mech' },
];
// 一段:[旋律, 用哪個樂器, 移高, 和聲, 伴奏的花樣, 鼓(0 沒有 1 輕 2 全部), 幾小節]
const FORM = {
  base: [[0, 1, 0, 0, 1, 0, 4], ['a', 0, 0, 0, 0, 1, 8], ['b', 0, 0, 0, 2, 1, 8], ['a', 2, 0, 1, 1, 1, 8], ['b', 1, 0, 0, 3, 0, 8], ['a', 0, 0, 1, 2, 1, 8]],
  fight: [[0, 0, 0, 0, 1, 2, 4], ['a', 0, 0, 0, 0, 2, 8], ['a', 0, 0, 1, 1, 2, 8], ['b', 1, 0, 0, 2, 2, 8], ['a', 1, 0, 1, 1, 2, 8], ['b', 2, 0, 0, 3, 0, 8], ['b', 0, 0, 1, 1, 2, 8]],
  boss: [[0, 0, 0, 0, 1, 2, 2], ['b', 0, 0, 1, 1, 2, 8], ['a', 1, 0, 1, 0, 2, 8], ['a', 0, 0, 1, 1, 2, 8], ['b', 2, 0, 0, 2, 1, 8], ['b', 1, 0, 1, 1, 2, 8]],
};
const ARP = ['0.1.2.1.0.1.2.1.', '0121012101210121', '0..1..2...1..2..', '0...2...1...3...', '0213021302130213'];
const BASS = { long: '0.......5...8...', oct: '0.8.0.8.0.8.0.8.', walk: '0...5...0...8.5.', puls: '0.0.0.0.0.0.5.8.', syn: '0..0..0.5..5..8.', gal: '0.000.000.000.55', boss: '0.0008000.000858' };
const KIT = { // k 大鼓、s 小鼓、h 高音的沙沙聲、t 中鼓、r 敲木頭
  soft: { k: 'x.........x.....', r: '....x.......x..x', h: 'x...x...x...x...' }, rock: { k: 'x.....x.x..x....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, creep: { k: 'x.....x...x.....', r: '....x..x....x...', h: 'x..x..x.x..x..x.' },
  four: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' }, shan: { k: 'x.......x.....x.', s: '....x.......x...', h: 'x..xx..xx..xx..x' }, mech: { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', r: '..x.....x.....x.' },
  trib: { k: 'x.......x..x....', t: 'x..x..x.x..x.xx.', h: '....x.......x...', r: '..x...x...x...x.' },
};
const INS = { // 音色:波形、起音、延音、音量,d 是自己會慢慢變小聲的
  pul: ['p25', 0.006, 0.6, 0.085], sq: ['p50', 0.006, 0.55, 0.075], saw: ['saw', 0.012, 0.6, 0.075], str: ['saw', 0.05, 0.85, 0.062], tri: ['triangle', 0.008, 0.8, 0.17], flu: ['triangle', 0.035, 0.95, 0.16], org: ['org', 0.012, 0.85, 0.075],
  plk: ['p12', 0.004, 0, 0.12, 0.3], sit: ['saw', 0.004, 0, 0.12, 0.55], mar: ['sine', 0.003, 0, 0.24, 0.32, 4], bell: ['sine', 0.003, 0, 0.19, 0.95, 3], pad: ['triangle', 0.18, 0.9, 0.05], bas: ['bas', 0.008, 0.7, 0.165], arp: ['p25', 0.004, 0, 0.05, 0.16],
};
const MVOL = 0.66, DVOL = 0.8; // 整體音量:旋律、鼓。音樂要當背景,不能蓋過音效
let musName = null, musKey = '', musStep = 0, musNext = 0, MB = null, MG = null;
function music(name) { if (musName !== name) { musName = name; musKey = ''; } }
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
function musGraph() { // 主旋律過一個低通(不刺耳)再加一點回音
  if (MG && MG.ac === AC) return; const f = AC.createBiquadFilter(), d = AC.createDelay(1), b = AC.createGain(), w = AC.createGain(), W = {}; f.type = 'lowpass'; f.frequency.value = 5200; f.Q.value = 0.3; f.connect(musGain); b.gain.value = 0.28; w.gain.value = 0.24; f.connect(d); d.connect(b); b.connect(d); d.connect(w); w.connect(musGain);
  const mk = fn => { const n = 18, r = new Float32Array(n), i = new Float32Array(n); for (let k = 1; k < n; k++) i[k] = fn(k); return AC.createPeriodicWave(r, i); }; for (const [k, u] of [['p12', 0.125], ['p25', 0.25], ['p50', 0.5]]) W[k] = mk(q => Math.abs(2 / q / Math.PI * Math.sin(q * Math.PI * u)) * (q & 1 || u < 0.5 ? 1 : 0)); W.saw = mk(q => 1 / pw(q, 1.25)); W.org = mk(q => [0, 1, 0.55, 0.3, 0.4, 0, 0.16, 0, 0.2][q] || 0); W.bas = mk(q => [0, 1, 0.5, 0.28, 0.12, 0.08][q] || 0); MG = { ac: AC, f, d, W };
}
function mvx(t, n, dur, id, v = 1, bus) { // 彈一個音
  const [w, a, s, vol, d, p] = INS[id], f = midi(n), g = AC.createGain(), V = vol * v * MVOL, L = d ? d : dur, O = [[f, 1]]; if (p) O.push([f * p, 0.22]); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V, t + a); if (d) g.gain.exponentialRampToValueAtTime(0.0008, t + a + L); else { g.gain.linearRampToValueAtTime(V * s, t + Math.min(L * 0.5, a + 0.09)); g.gain.setValueAtTime(V * s, t + Math.max(L * 0.5, L - 0.05)); g.gain.linearRampToValueAtTime(0, t + L + 0.03); }
  for (const [q, k] of O) { const o = AC.createOscillator(); if (MG.W[w]) o.setPeriodicWave(MG.W[w]); else o.type = w; o.frequency.value = q; if (id === 'flu' && dur > 0.4) { o.frequency.setValueAtTime(q, t + 0.2); for (let i = 1; i < 8 && 0.2 + i * 0.085 < dur; i++) o.frequency.linearRampToValueAtTime(q * (i & 1 ? 1.006 : 0.995), t + 0.2 + i * 0.085); } if (k === 1) o.connect(g); else { const h = AC.createGain(); h.gain.setValueAtTime(k, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.14 + L * 0.25); o.connect(h); h.connect(g); } o.start(t); o.stop(t + L + 0.08); } g.connect(bus || MG.f);
}
function drm(c, t, v) { const dl = Math.max(0, t - AC.currentTime); v *= DVOL; if (c === 'k') tone(150, 46, 0.14, 'sine', 0.36 * v, dl, musGain); else if (c === 's') { noise(0.11, 0.13 * v, 2300, dl, 'bandpass', musGain); tone(210, 120, 0.07, 'triangle', 0.1 * v, dl, musGain); } else if (c === 'h') noise(0.03, 0.06 * v, 7500, dl, 'highpass', musGain); else if (c === 'r') tone(860, 700, 0.035, 'triangle', 0.07 * v, dl, musGain); else tone(c === 't' ? 150 : c, (c === 't' ? 150 : c) * 0.62, 0.16, 'sine', 0.24 * v, dl, musGain); }
const songId = () => { if (musName === 'base' || !G.run) return 'base'; const R = G.run; return (musName === 'boss' ? 'boss' : 'fight') + (R.endless ? Math.floor(R.t / 100) % SONGS.length : R.stage); };
const DEG = c => c >= '1' && c <= '7' ? +c - 1 : c >= 'a' && c <= 'g' ? c.charCodeAt(0) - 90 : 'xyz'.includes(c) ? 'xyz'.indexOf(c) - 3 : null;
function musBar() { // 每小節開始:現在是哪一段、什麼和聲
  const f = musKey.replace(/\d+$/, ''), S = f === 'base' ? SONGB : SONGS[+musKey.slice(f.length)], F = FORM[f], tot = F.reduce((a, s) => a + s[6], 0), n = musStep / 16, cyc = Math.floor(n / tot); let b = n % tot, i = 0; while (b >= F[i][6]) b -= F[i++][6]; const s = F[i], B = s[0] === 'b', C = B ? S.B : S.A, calm = f === 'fight' && typeof calmRun === 'function' && calmRun();
  const sc = SCL[S.s], ch = +C[b] - 1, up = S.s === 'min' && ch === 4 ? 1 : 0, key = S.k + [0, 2, -2, 1][cyc % 4] + (f === 'boss' && S.k > 60 ? -2 : 0); MB = { S, f, s, b, calm, ch, last: b === s[6] - 1, mel: s[0] ? (B ? S.b : S.a).split(' ')[b] : '', inst: S.L[(s[1] + (cyc & 1 && s[1] < 2 ? 1 - 2 * s[1] : 0)) % 3], at: d => key + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7] + (up && ((d % 7) + 7) % 7 === 6 ? 1 : 0), arp: ARP[S.ar[s[4]]], bas: calm ? BASS.long : f === 'boss' && s[5] === 2 ? BASS.boss : s[5] ? BASS[S.ba] : BASS.long, dr: calm ? Math.min(1, s[5]) : s[5] };
}
function musPlay(t, sl) { // 第幾個十六分音符要發出哪些聲音
  const p = musStep % 16; if (p === 0 || !MB) musBar(); const M = MB, S = M.S, bs = M.f === 'boss', low = M.f === 'base' ? 0.85 : 1; if (p % 2 && S.sw) t += sl * S.sw;
  if (p % 2 === 0 && M.mel) { const i = p / 2, d = DEG(M.mel[i]); if (d !== null) { let L = 1; while (M.mel[i + L] === '-') L++; const D = L * 2 * sl * 0.94, v = (M.calm ? 0.72 : 1) * (p % 8 ? 0.88 : 1) * low; mvx(t, M.at(d) + 12 + M.s[2], D, M.inst, v); if (M.s[3] && !M.calm) mvx(t, M.at(d - 2) + 12, D, M.inst, v * 0.42); if (bs) mvx(t, M.at(d), D, 'saw', v * 0.4); } }
  const a = M.arp[p]; if (a !== '.') mvx(t, M.at(M.ch + (a === '3' ? 7 : a * 2)) + (M.s[4] === 3 ? 12 : 0), 0.1, M.s[4] === 3 ? 'bell' : 'arp', M.s[4] === 3 ? 0.3 : (p % 4 ? 0.75 : 1) * (M.mel ? 1 : 1.5));
  const c = M.bas[p]; if (c !== '.') { let L = 1; while (p + L < 16 && M.bas[p + L] === '.') L++; let n = M.at(M.ch) - 12; while (n > 47) n -= 12; while (n < 35) n += 12; mvx(t, n + (c === '8' ? 12 : c === '5' ? 7 : 0), Math.min(L, 6) * sl * 0.9, 'bas', (bs ? 0.9 : 1) * low, musGain); }
  if (p === 0 && (M.s[5] < 2 || M.calm || M.s[0] === 'b')) for (const q of [0, 2, 4]) mvx(t, M.at(M.ch + q), sl * 15.5, 'pad', M.s[5] ? 0.7 : 1);
  const K = KIT[S.dr], fill = M.last && p >= 12 && M.dr === 2; if (M.dr) for (const k in K) if (K[k][p] === 'x' && !(fill && k !== 'k') && (M.dr === 2 || k === 'h' || k === 'r' || M.f === 'base' || bs)) drm(k, t, (M.dr === 2 ? 1 : 0.6) * (k === 'h' && p % 4 ? 0.7 : 1)); if (bs && M.dr === 2) { if (p % 4 === 0 && K.k[p] !== 'x') drm('k', t, 0.8); if (p % 2) drm('h', t, 0.45); } if (fill) drm([220, 190, 160, 130][p - 12], t, 1);
}
function musicTick() {
  if (!AC || !musName || VOL.mute || VOL.mus <= 0 || AC.state !== 'running') return; musGraph(); const now = AC.currentTime; if (musNext < now) musNext = now + 0.05;
  while (musNext < now + 0.16) {
    if (musStep % 16 === 0 || !musKey) { const k = songId(); if (k !== musKey) { musKey = k; musStep = 0; MB = null; const f = k.replace(/\d+$/, ''), S = f === 'base' ? SONGB : SONGS[+k.slice(f.length)]; MG.sl = 15 / (S.bpm * (f === 'boss' ? 1.14 : 1)); MG.d.delayTime.setTargetAtTime(MG.sl * 3, now, 0.01); } }
    musPlay(musNext, MG.sl); musStep++; musNext += MG.sl;
  }
}
