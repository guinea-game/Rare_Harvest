import { Rng, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Sow", desc: "A pinch of seeds arcs down, bounces once and settles; two green leaves wink out of the soil.", tags: ["farm", "seed", "plant"],
  size: [48, 40], origin: [24, 30], duration: 0.7, loop: false, fps: 15, bg: "ground", options: { palette: ["#4e8a34", "#8cc95e", "#d8f4a0", "#fff0b8", "#b98a4a"], seed: 2 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const seeds = Array.from({ length: 7 }, (_, i) => ({ x: -15 + i * 5 + R.range(-1, 1), y: R.range(-5, 2), d: i * 0.025 }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    for (const s of seeds) { const a = t - s.d; if (a < 0) continue;
      if (a < 0.32) { const u = a / 0.32, k = u < 0.65 ? 1 - (u / 0.65) ** 2 : Math.sin(((u - 0.65) / 0.35) * Math.PI) * 0.16, x = Math.round(s.x * (0.35 + 0.65 * Math.min(1, u / 0.65))), y = Math.round(s.y - 22 * k); p.px(x, y, C[3]); p.px(x, y - 1, C[3]); p.px(x + 1, y, C[4]); p.px(x + 1, y - 1, C[3]); }
      else if (a < 0.56) { const u = (a - 0.32) / 0.24, h = u < 0.2 ? 1 : u < 0.75 ? 2 : 1, x = Math.round(s.x), y = Math.round(s.y); for (let j = 0; j < h; j++) { p.px(x - 1 - j, y - 1 - j, C[j ? 2 : 1]); p.px(x + 1 + j, y - 1 - j, C[j ? 2 : 1]); } p.px(x, y, C[0]); } }
  } };
}
