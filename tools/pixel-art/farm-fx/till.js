import { Rng, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Till", desc: "A hoe bites the soil: clods hop out and tumble back, a low puff of dust rolls off to both sides.", tags: ["farm", "dirt", "dig"],
  size: [60, 40], origin: [30, 30], duration: 0.7, loop: false, fps: 15, bg: "ground", options: { palette: ["#5a3020", "#8a4e30", "#b87848", "#e0a870", "#f6d8a8"], seed: 4 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const clods = Array.from({ length: 11 }, (_, i) => ({ x: R.range(-5, 5), vx: (i % 2 ? 1 : -1) * R.range(12, 42), vy: -R.range(70, 135), s: i % 3 ? 2 : 3, c: i % 3, d: R.range(0, 0.06), end: R.range(0.45, 0.62) }));
  const puffs = Array.from({ length: 6 }, (_, i) => ({ dir: i % 2 ? 1 : -1, sp: R.range(16, 34), r: R.range(2.5, 4.5), y: R.range(-3, 1), d: R.range(0, 0.08) }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    for (const f of puffs) { const a = t - f.d, u = a / 0.5; if (u <= 0 || u >= 1) continue;
      p.disc(f.dir * (4 + f.sp * (1 - (1 - u) ** 2) * 0.55), f.y - u * 3, f.r * (0.6 + u * 0.7), C[4], 0.6 * (1 - u)); }
    if (t < 0.09) { p.line(-9, -1, 9, -1, C[4]); p.line(-5, -3, 5, -3, WHITE); }
    for (const c of clods) { const a = t - c.d; if (a < 0 || a > c.end) continue;
      const x = Math.round(c.x + c.vx * a), y = Math.round(Math.min(0, -2 + c.vy * a + 230 * a * a)), s = a > c.end - 0.1 ? 1 : c.s;
      p.rect(x, y - s, s, s, C[c.c]); if (s > 1) p.px(x, y - s, C[c.c + 1]); }
  } };
}
