// 自己寫的特效:銀河。兩條亮亮的星雲旋臂繞著金色的核心轉,旋臂裡有會閃的星星;沒有暗暗的霧
import { fit, clamp, smooth, tileNoise, rand, TAU } from 'pixelfx';
const D = 2.4, RX = 112, RY = 70, K = 2.1;
export const meta = {
  name: 'Galaxy', desc: 'A bright spiral galaxy: a golden core, two glowing arms and twinkling stars.', tags: ['cosmic'], size: [232, 148], origin: [116, 74], duration: D, loop: true, fps: 12,
  options: { arm: ['#5a3fd6', '#7a5cff', '#b06cff', '#ff7ae0', '#ffb0ec', '#ffe0f8', '#ffffff', '#ffffff'], blue: ['#2f55d8', '#3f7bff', '#5aa8ff', '#7fd4ff', '#b8efff', '#e8fcff', '#ffffff', '#ffffff'], core: ['#ff9a4a', '#ffb62e', '#ffd24a', '#ffe88a', '#fff6c8', '#ffffff'], seed: 7 },
};
export function draw(p, t, o) {
  const A = fit(o.arm, 8), B = fit(o.blue, 8), G = fit(o.core, 6), ph = t / D * Math.PI, S = o.seed;
  p.shade(-RX, -RY, RX, RY, (x, y, out) => {
    const rho = Math.hypot(x / RX, y / RY); if (rho > 1) return;
    const th = Math.atan2(y / RY, x / RX), a = th - K * Math.log(rho + 0.02) - ph, m = ((a * 2 / TAU) % 1 + 1) % 1, n = tileNoise(m * 6, rho * 8, 6, 0, S), n2 = tileNoise(m * 16, rho * 22, 16, 0, S + 3);
    if (rho < 0.17 + n * 0.02) { out.c = G[clamp(Math.floor((1 - rho / 0.19) * 6.5 + 0.4), 0, 5)]; return; }
    const w = 0.35 - rho * 0.2 + n * 0.13 + n2 * 0.05, d = Math.abs(m - 0.5), I = Math.max(w - d, (0.3 - rho) * 1.4) * smooth(1, 0.86, rho + n * 0.08); if (I < 0.02) return;
    const L = clamp(I * 2.5 + (m - 0.5) * 0.6 + n2 * 0.35 + (1 - rho) * 0.16); out.c = (m + n * 0.25 < 0.44 ? B : A)[clamp(Math.floor(L * 7.6), 0, 7)];
  });
  for (let i = 0; i < 34; i++) { // 星星:跟著旋臂一起轉,一閃一閃
    const h = i * 7.13 + S, rho = 0.24 + 0.72 * Math.abs(Math.sin(h * 1.7)), q = (i & 1) * Math.PI + K * Math.log(rho + 0.02) + Math.PI / 2 + Math.sin(h * 3.1) * 0.7 + ph, x = Math.cos(q) * rho * RX, y = Math.sin(q) * rho * RY, k = 0.5 + 0.5 * Math.sin(t / D * TAU * (1 + i % 3) + h);
    if (k < 0.25) continue; p.px(x, y, '#ffffff'); if (k > 0.72 && i % 3 === 0) { p.px(x - 1, y, '#e8fcff'); p.px(x + 1, y, '#e8fcff'); p.px(x, y - 1, '#e8fcff'); p.px(x, y + 1, '#e8fcff'); }
  }
}
