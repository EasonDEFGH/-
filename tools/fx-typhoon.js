// 自己寫的特效:颱風。從天上往下看的雲圖 —— 三條螺旋雲帶、清楚的颱風眼、眼牆最亮;雲跟雲中間是空的,看得到地面
import { fit, clamp, smooth, tileNoise, TAU } from 'pixelfx';
const D = 1.5, RX = 118, RY = 98, K = 1.75, EYE = 0.1;
export const meta = {
  name: 'Typhoon', desc: 'A typhoon from above: three spiral cloud bands, a bright eyewall and a clear eye.', tags: ['weather'], size: [240, 208], origin: [120, 104], duration: D, loop: true, fps: 12,
  options: { palette: ['#6f97cc', '#8fb4e0', '#aecbea', '#cfe2f6', '#e6f1fc', '#f6fbff', '#ffffff', '#ffffff'], seed: 4 },
};
export function draw(p, t, o) {
  const C = fit(o.palette, 8), ph = t / D * TAU / 3, S = o.seed;
  p.shade(-RX, -RY, RX, RY, (x, y, out) => {
    const rho = Math.hypot(x / RX, y / RY); if (rho > 1 || rho < EYE) return;
    const th = Math.atan2(y, x), a = th - K * Math.log(rho) - ph, m = ((a * 3 / TAU) % 1 + 1) % 1; // 三條雲帶,轉三分之一圈剛好接回來
    const n = tileNoise(m * 6, rho * 7, 6, 0, S), n2 = tileNoise(m * 14, rho * 18, 14, 0, S + 3), wall = 1 - smooth(EYE, 0.33, rho);
    const w = 0.4 - rho * 0.13 + n * 0.13 + n2 * 0.05, d = Math.abs(m - 0.5), I = Math.max(w - d, wall * 0.42 - 0.08 + n * 0.08) * smooth(1, 0.9, rho + n * 0.06); // 每條雲帶中間厚、往外變細
    if (I < 0.02) return; const L = clamp(I * 2.1 + (m - 0.5) * 0.75 + n2 * 0.3 + wall * 0.4);
    out.c = C[clamp(Math.floor(L * 7.6), 0, 7)];
  });
}
