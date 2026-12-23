// 自己寫的特效:紅色 X 斬。兩道刀光交叉,中間閃一下再碎成火花。
import { hex } from 'pixelfx';
export const meta = { name: 'X slash', size: [150, 150], origin: [75, 75], duration: 1, loop: false, fps: 30, options: { seed: 1 } };
const C = ['#4a0614', '#a80f28', '#ff2a48', '#ff8a96', '#ffffff'].map(hex), R = 62;
const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function cut(p, u, s) { // u:這一刀開始後幾秒;s:方向
  if (u < 0) return; const head = Math.min(1, u / 0.09), tail = Math.max(0, Math.min(1, (u - 0.12) / 0.4)) ** 2, k = 1 - Math.max(0, u - 0.1) / 0.42; if (k <= 0) return;
  const a = tail * 0.5; for (let q = a; q <= head; q += 0.25 / R) { // 沿著刀痕一點一點畫,中間白、外側深紅
    const h = Math.sin(Math.PI * (q - a) / (head - a)) ** 0.8 * 13 * k, x = (q * 2 - 1) * R * s, y = (q * 2 - 1) * R - Math.sin(Math.PI * q) * 7;
    for (let d = -Math.round(h); d <= h; d++) { const v = Math.abs(d) / 13 / k; p.dot(x + d, y, C[v < 0.15 ? 4 : v < 0.31 ? 3 : v < 0.54 ? 2 : v < 0.77 ? 1 : 0]); }
  }
  p.glowLine(-R * s * 0.8, -R * 0.8, (head * 2 - 1) * R * s, (head * 2 - 1) * R, 12, C[2], 0.4 * k);
}
export function draw(p, t) {
  cut(p, t, 1); cut(p, t - 0.13, -1);
  const f = t - 0.24; if (f > 0 && f < 0.2) { const k = 1 - f / 0.2, l = 26 * k + 6; p.glow(0, -5, 40, C[2], 0.8 * k); p.circle(0, -5, 7 * k + 1, C[4]); p.line(-l, -5, l, -5, C[4]); p.line(0, -5 - l, 0, -5 + l, C[4]); }
  if (f > 0) for (let i = 0; i < 34; i++) { const T = 0.3 + rnd(i) * 0.4; if (f > T) continue; const u = f / T, a = rnd(i + 50) * 6.283, d = (14 + rnd(i + 90) * 56) * (1 - (1 - u) ** 2), x = Math.cos(a) * d, y = -5 + Math.sin(a) * d + u * u * 14, c = u < 0.3 ? C[4] : u < 0.65 ? C[3] : C[2]; p.dot(x, y, c); if (u < 0.6) { p.dot(x + 1, y, c); p.dot(x, y + 1, c); } p.light(x, y, C[2], 0.4 * (1 - u)); }
}
