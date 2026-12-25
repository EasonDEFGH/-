// ---------- 像素字:每個字都是一格一格的點,只用整數倍放大,筆畫才會整齊 ----------
const GLYI = new Map(); { let n = 0; for (const c of FNT.cs) GLYI.set(c, n++); }
for (const F of FNT.f) { // 解開字的點陣:F.a 每個字多寬、F.o 從第幾個位元開始
  const s = atob(F.d), n = GLYI.size; F.b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) F.b[i] = s.charCodeAt(i); F.d = ''; F.a = new Uint8Array(n); F.o = new Uint32Array(n); F.x = new Map(); for (let i = 0, o = 0; i < n; i++) { F.o[i] = o; o += (F.a[i] = parseInt(F.w[i], 36)) * F.h; }
}
const mctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function sysGlyph(F, c) { // 字庫裡沒有的字:用電腦的字型畫好再變成點
  let q = F.x.get(c); if (q) return q; const p = F.px, w = Math.max(3, Math.round(p * (c.charCodeAt(0) < 0x2000 ? 0.62 : 1))), b = new Uint8Array(w * F.h), g = mctx; g.canvas.width = w * 4; g.canvas.height = F.h * 4; g.font = 'bold ' + p * 3.8 + 'px ' + FONT; g.textBaseline = 'middle'; g.fillText(c, 0, F.mid * 4, w * 4); const d = g.getImageData(0, 0, w * 4, F.h * 4).data;
  for (let y = 0; y < F.h; y++) for (let x = 0; x < w; x++) { let n = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) n += d[((y * 4 + v) * w * 4 + x * 4 + u) * 4 + 3]; b[y * w + x] = n > 1500 ? 1 : 0; } F.x.set(c, q = { a: w, b }); return q;
}
const glyW = (F, c) => { const i = GLYI.get(c); return i === undefined ? sysGlyph(F, c).a : F.a[i]; };
const strW = (F, s) => { let w = 0; for (const c of s) w += glyW(F, c); return w; };
function strBits(F, s) { // 一整串字的點陣,四周留一格給外框(右邊多留一格給加粗)
  const w = strW(F, s) + 3, h = F.h + 2, B = new Uint8Array(w * h); let x = 1; for (const c of s) { const i = GLYI.get(c); if (i === undefined) { const g = sysGlyph(F, c); for (let v = 0; v < F.h; v++) for (let u = 0; u < g.a; u++) B[(v + 1) * w + x + u] = g.b[v * g.a + u]; x += g.a; continue; } const a = F.a[i]; for (let v = 0, o = F.o[i]; v < F.h; v++) for (let u = 0; u < a; u++, o++) if (F.b[o >> 3] >> (7 - (o & 7)) & 1) B[(v + 1) * w + x + u] = 1; x += a; }
  return F.px > 12 ? bolden({ w, h, B }) : { w, h, B };
}
function bolden(q) { // 筆畫太細:右邊還有空位的地方加粗一格,筆畫之間的縫不會被填滿
  const { w, h, B } = q; for (let y = 0; y < h; y++) for (let k = (y + 1) * w - 3; k > y * w; k--) if (B[k] && !B[k + 1] && !B[k + 2]) B[k + 1] = 1; return q;
}
function dbl(q) { const { w, h, B } = q, W = w * 2, O = new Uint8Array(W * h * 2); for (let y = 0; y < h * 2; y++) for (let x = 0; x < W; x++) O[y * W + x] = B[(y >> 1) * w + (x >> 1)]; return { w: W, h: h * 2, B: O }; }
function epx(q) { // 大標題:放大兩倍時把鋸齒修圓一點(Scale2x)
  const { w, h, B } = q, W = w * 2, O = new Uint8Array(W * h * 2), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : B[y * w + x]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y), a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1), o = y * 2 * W + x * 2; O[o] = c === a && c !== d && a !== b ? a : p; O[o + 1] = a === b && a !== c && b !== d ? b : p; O[o + W] = d === c && d !== b && c !== a ? c : p; O[o + W + 1] = b === d && b !== a && d !== c ? d : p; } return { w: W, h: h * 2, B: O };
}
// 想要的字高(畫布像素)→ 用哪一套字、放大幾倍。中文最少用 16 點,筆畫才分得開;只有真的放不下才用 12 點
const FPICK = new Map(); let fpKey = '';
function fontAt(T) {
  const dpr = devicePixelRatio || 1, one = 16 * DPX / dpr, q = PN + '|' + one + TOUCH; if (q !== fpKey) { fpKey = q; FPICK.clear(); } const key = Math.round(T * 4); let P = FPICK.get(key); if (P) return P; let bs = 9;
  const go = (f, k, e, cost = 0, d = 0) => { const em = FNT.f[f].px * k * (1 << e), s = Math.abs(Math.log(em / T)) + (em > T ? 0.015 : 0) + cost; if (s < bs) { bs = s; P = { f, k, e, d, id: f * 10 + e + d * 5, mid: FNT.f[f].mid * (1 << e), F: FNT.f[f] }; } };
  const thin = TOUCH ? one < 10 ? 0.4 : 0 : one < 10 ? 0.4 : one < 12 ? 0.3 : one < 15 ? 0.15 : PN > 3 ? 0.1 : 0; // 一格點只有一個螢幕像素時,螢幕越細字越小,就越不想用
  if (T < 12.6) go(0, 1, 0, thin); go(1, 1, 0, thin); go(0, 1, 1, 0, 1); go(1, 2, 0); go(1, 3, 0); for (let k = 2; k < 9; k++) { go(0, k, 1, 0.02); go(1, k, 1, 0.02); go(0, k, 2, 0.03); } FPICK.set(key, P); return P;
}
const emOf = size => { const P = fontAt(size * TK); return P.F.px * (P.k << P.e) / TK; }; // 這個大小實際畫出來多高
function measure(str, size) { const P = fontAt(size * TK); return strW(P.F, String(str)) * (P.k << P.e) / TK; }
// 字太長就縮小到放得下
function fitS(str, size, maxw) { while (size > 9 && measure(str, size) > maxw) size -= 0.5; return size; }
const RGBAS = new Map(); function rgbaOf(c) { let v = RGBAS.get(c); if (v !== undefined) return v; mctx.fillStyle = '#000'; mctx.fillStyle = c; const s = mctx.fillStyle; if (s[0] === '#') v = (0xff000000 | parseInt(s.slice(5, 7), 16) << 16 | parseInt(s.slice(3, 5), 16) << 8 | parseInt(s.slice(1, 3), 16)) >>> 0; else { const m = s.match(/[\d.]+/g).map(Number); v = (Math.round(m[3] * 255) << 24 | m[2] << 16 | m[1] << 8 | m[0]) >>> 0; } RGBAS.set(c, v); return v; }
const textCache = new Map(); let TK = 1; // TK:目前文字的放大倍率
function textSprite(str, P, color, stroke) {
  const key = P.id + '|' + color + '|' + stroke + '|' + str; let s = textCache.get(key); if (s) { textCache.delete(key); textCache.set(key, s); return s; }
  let q = strBits(P.F, str); if (P.d) q = bolden(dbl(q)); else for (let i = 0; i < P.e; i++) q = epx(q); const { w, h, B } = q, m = 1 << P.e, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), O = new Uint32Array(im.data.buffer), f = rgbaOf(color);
  if (stroke) { const k = rgbaOf(stroke); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (B[y * w + x]) for (let v = Math.max(0, y - m); v <= y + m && v < h; v++) for (let u = Math.max(0, x - m); u <= x + m && u < w; u++) if ((v - y) * (v - y) + (u - x) * (u - x) <= m * m + 1) O[v * w + u] = k; }
  for (let i = 0; i < B.length; i++) if (B[i]) O[i] = f; g.putImageData(im, 0, 0); s = { c, w: w - m * 3, pad: m }; textCache.set(key, s); if (textCache.size > (TOUCH ? 400 : 900)) textCache.delete(textCache.keys().next().value); return s;
}
// align: 0 左, 0.5 中, 1 右;y 為文字中線
function txt(str, x, y, size = 18, color = '#fff', align = 0.5, stroke = OUT) {
  str = String(str); if (!str) return 0;
  if (WM) { TXQ.push([str, x, y, TOUCH ? size * 1.25 : size, color, align, stroke]); return 0; }
  const P = fontAt(size * TK), s = textSprite(str, P, color, stroke || ''), m = X.getTransform(), w = s.w * P.k / TK; X.imageSmoothingEnabled = false;
  if (!m.b && m.a > 0) { const k = P.k * m.a / TK; X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(s.c, Math.round((x - w * align) * m.a + m.e) - s.pad * k, Math.round(y * m.d + m.f - P.mid * k) - s.pad * k, s.c.width * k, s.c.height * k); X.setTransform(m); }
  else { const k = P.k / TK; X.drawImage(s.c, x - w * align - s.pad * k, y - (P.mid + s.pad) * k, s.c.width * k, s.c.height * k); }
  return w;
}
const wrapCache = new Map(), ASCW = /[\w.+%×-]/; // 換行時數字和英文不拆開,數字也不跟後面的單位分開
function wrapLines(str, size, maxw) {
  const P = fontAt(size * TK), mw = maxw * TK / (P.k << P.e), key = P.id + '|' + Math.floor(mw) + '|' + str; let r = wrapCache.get(key); if (r) return r;
  r = []; for (const para of String(str).split('\n')) { let line = '', lw = 0; for (const ch of para) { const w = glyW(P.F, ch); if (lw + w > mw && line) { const m = ASCW.test(ch) ? line.match(/[\w.+%×-]*$/)[0] : (line.match(/[\w.+%×-]+ $/) || [''])[0]; if (m && m.length < line.length) { r.push(line.slice(0, -m.length)); line = m + ch; lw = strW(P.F, line); continue; } if (',。、!?:;)」%,!?:;)'.includes(ch)) { r.push(line + ch); line = ''; lw = 0; continue; } r.push(line); line = ch; lw = w; } else { line += ch; lw += w; } } r.push(line); }
  if (wrapCache.size > 400) wrapCache.clear(); wrapCache.set(key, r); return r;
}
const lineH = (size, lh) => Math.max(size * lh, emOf(size) * 1.17), paraH = (str, size, maxw, lh = 1.4) => wrapLines(str, size, maxw).length * lineH(size, lh);
// 換行換得好看一點:行數跟原本一樣,但先找標點、再找詞和詞的中間斷開,不會把「炸彈」拆成兩行、最後一行也不會只剩一個字
const niceCache = new Map(); let SEG = null; try { SEG = new Intl.Segmenter('zh-Hant', { granularity: 'word' }); } catch (e) { }
function niceLines(s, F, mw, K, mid) {
  const T = s.match(/[「((]?(?:[\w.+%×-]+(?: [^\w\s])?|\S)[,。、!?:;)」%,!?:;)]*| /g) || [], n = T.length, W = [0], pen = [0], B = SEG && new Set([...SEG.segment(s)].map(g => g.index)); let at = 0;
  for (let i = 0; i < n; i++) { W.push(W[i] + strW(F, T[i])); at += T[i].length; pen.push(/[,。、!?:;)」,!?:;)]$/.test(T[i]) ? 0 : T[i] === ' ' || T[i + 1] === ' ' ? 0.1 : !B ? 0.2 : B.has(at) ? 0.15 : 0.6); }
  const avg = W[n] / K, sp = strW(F, ' '); let C = [0], from = []; for (let i = 1; i <= n; i++) C[i] = 1e9;
  for (let k = 1; k <= K; k++) { const N = new Array(n + 1).fill(1e9), f = []; for (let i = k; i <= n; i++) for (let j = i - 1; j >= k - 1; j--) { const w = W[i] - W[j] - (T[i - 1] === ' ' ? sp : 0) - (T[j] === ' ' ? sp : 0); if (w > mw) break; if (C[j] > 1e8) continue; const c = C[j] + (mid ? ((w - avg) / mw) ** 2 * 2 : i === n ? w < F.px * 2.2 ? 0.5 : 0 : ((mw - w) / mw) ** 2 * 0.6) + (i < n ? pen[i] : 0); if (c < N[i]) { N[i] = c; f[i] = j; } } C = N; from.push(f); }
  if (C[n] > 1e8) return null; const r = []; for (let k = K - 1, i = n; k >= 0; k--) { const j = from[k][i]; r.unshift(T.slice(j, i).join('').trim()); i = j; } return r;
}
function wrapNice(str, size, maxw, mid) {
  const L = wrapLines(str, size, maxw); if (L.length < 2) return L; const P = fontAt(size * TK), mw = maxw * TK / (P.k << P.e), key = P.id + '|' + Math.floor(mw) + (mid ? 'm|' : '|') + str; let r = niceCache.get(key); if (r) return r;
  r = []; for (const p of String(str).split('\n')) { const g = wrapLines(p, size, maxw); r.push(...(g.length > 1 && niceLines(p, P.F, mw, g.length, mid) || g)); } if (r.length !== L.length) r = L; if (niceCache.size > 400) niceCache.clear(); niceCache.set(key, r); return r;
}
function para(str, x, y, size, color, maxw, align = 0, lh = 1.4, stroke = OUT) {
  const L = wrapNice(str, size, maxw, align === 0.5), h = lineH(size, lh); L.forEach((l, i) => txt(l, x, y + i * h, size, color, align, stroke)); return L.length * h;
}
const fitP = (str, size, maxw, maxh, lh) => { while (size > 9 && paraH(str, size, maxw, lh) > maxh) size -= 0.5; return size; }; // 一段字太高就縮小到放得下
// 圖案裡的字(招牌、圖示):把字的每一點畫成小方塊
function glyphRects(g, s, x, y, size, col, st) {
  const F = FNT.f[0], q = strBits(F, s), k = size / F.px, x0 = x - (q.w - 3) * k / 2 - k, y0 = y - (F.mid + 1) * k; for (const [c, o] of st ? [[st, k], [col, 0]] : [[col, 0]]) { g.fillStyle = c; for (let v = 0; v < q.h; v++) for (let u = 0; u < q.w; u++) if (q.B[v * q.w + u]) g.fillRect(x0 + u * k - o - 0.02, y0 + v * k - o - 0.02, k + o * 2 + 0.04, k + o * 2 + 0.04); }
}
