// ---------- 像素介面:方框、按鈕、血條、圓鈕都用整格的像素點拼起來 ----------
const CORNER = { 0: [], 1: [1], 2: [2, 1], 3: [3, 1, 1], 4: [4, 2, 1, 1] }, UIC = new Map(); // 圓角每一列往內縮幾格
const cornerOf = R => CORNER[R] || arcIn(R), upx = () => PN / TK; // upx:一格像素等於介面的幾個單位
const RIMHI = 'rgba(255,255,255,.3)', RIMLO = 'rgba(24,8,44,.3)';
function frameAt(g, W, H, R, f, o, lw, hi, lo) { // R 圓角、f 底色、o 外框色、lw 外框粗、hi 上緣亮邊、lo 下緣暗邊(都是幾格)
  const A = cornerOf(R), B = cornerOf(Math.max(0, R - lw)), N = Math.max(R, lw), a = y => A[y] || 0, b = y => lw + (B[y - lw] || 0);
  if (o && lw) { g.fillStyle = o; for (let y = 0; y < N; y++) for (const v of [y, H - 1 - y]) if (y < lw) g.fillRect(a(y), v, W - a(y) * 2, 1); else { const w = b(y) - a(y); g.fillRect(a(y), v, w, 1); g.fillRect(W - a(y) - w, v, w, 1); } if (H > N * 2) { g.fillRect(0, N, lw, H - N * 2); g.fillRect(W - lw, N, lw, H - N * 2); } }
  if (!f) return; g.fillStyle = f; for (let y = lw; y < N; y++) for (const v of [y, H - 1 - y]) g.fillRect(b(y), v, W - b(y) * 2, 1); if (H > N * 2) g.fillRect(lw, N, W - lw * 2, H - N * 2);
  if (hi && H - lw * 2 > 3) { g.fillStyle = RIMHI; for (let i = 0; i < hi; i++) g.fillRect(b(lw + i), lw + i, W - b(lw + i) * 2, 1); } if (lo && H - lw * 2 > 3) { g.fillStyle = RIMLO; for (let i = 0; i < lo; i++) g.fillRect(b(lw + i), H - 1 - lw - i, W - b(lw + i) * 2, 1); }
}
function pbox(x, y, w, h, R, f, o = OUT, lw = 1, hi = 0, lo = 0) { // 對齊像素格的方框;R 給 99 就是圓
  const m = X.getTransform(), X0 = Math.round(x * m.a + m.e), Y0 = Math.round(y * m.d + m.f), W = Math.max(2, Math.round(w * m.a / PN)), H = Math.max(2, Math.round(h * m.d / PN)); R = Math.min(R, W >> 1, H >> 1); X.setTransform(PN, 0, 0, PN, X0, Y0);
  if (R < 7) frameAt(X, W, H, R, f, o, lw, hi, lo); else { const k = W + '|' + H + '|' + R + '|' + f + '|' + o + '|' + lw + '|' + hi + '|' + lo; let c = UIC.get(k); if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; frameAt(c.getContext('2d'), W, H, R, f, o, lw, hi, lo); if (UIC.size > 160) UIC.delete(UIC.keys().next().value); UIC.set(k, c); } X.imageSmoothingEnabled = false; X.drawImage(c, 0, 0); } X.setTransform(m);
}
// rr() 畫在介面上時走這裡:正圓維持圓形,其他一律是小小的像素圓角
function steprr(x, y, w, h, r, f, st) { const k = Math.min(w, h) / 2; pbox(x, y, w, h, Math.abs(w - h) < 4 && r >= k - 1 ? 99 : r >= 15 ? 3 : r >= 7 ? 2 : r > 2 ? 1 : 0, f, st ? X.strokeStyle : null, st ? Math.max(1, Math.round(X.lineWidth * TK / PN)) : 0); }
function pcut(x, y, r, k, c) { // 圓鈕冷卻中:從下往上蓋住 k 的比例
  const m = X.getTransform(), W = Math.round(r * 2 * m.a / PN), A = arcIn(W >> 1), top = Math.round(W * (1 - clamp(k, 0, 1))); X.setTransform(PN, 0, 0, PN, Math.round((x - r) * m.a + m.e), Math.round((y - r) * m.d + m.f)); X.fillStyle = c; for (let v = Math.max(1, top); v < W - 1; v++) { const i = Math.max(1, A[Math.min(v, W - 1 - v)] || 0); X.fillRect(i, v, W - i * 2, 1); } X.setTransform(m);
}
function pips(x, y, n, c, W = 1e9) { // 稀有度:一排小方塊,越稀有越多顆。W:格子多寬,放不下就縮小一點
  const m = X.getTransform(), w = n * 3 + 1, P = Math.max(1, Math.min(PN, Math.floor(W * m.a / w))); X.setTransform(P, 0, 0, P, Math.round(x * m.a + m.e) - (w * P >> 1), Math.round(y * m.d + m.f) - P * 2); X.fillStyle = OUT; X.fillRect(0, 0, w, 4); X.fillStyle = c; for (let i = 0; i < n; i++) X.fillRect(i * 3 + 1, 1, 2, 2); X.fillStyle = '#fff'; for (let i = 0; i < n; i++) X.fillRect(i * 3 + 1, 1, 1, 1); X.setTransform(m);
}
function pcross(u, v, x, y, w, c) { const s = upx(), h = Math.round(w / 2) * s; X.fillStyle = c; X.fillRect(Math.min(u, x) - h, Math.min(v, y) - h, Math.abs(u - x) + h * 2, Math.abs(v - y) + h * 2); } // 直的或橫的粗線,w 是幾格粗
const uiArrow = c => spr('uarrow' + c, 34, 34, g => arrowUp(g, 0, 0, 1.15, c));
