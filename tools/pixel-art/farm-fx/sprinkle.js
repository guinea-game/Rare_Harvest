import { Rng, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Sprinkle", desc: "A can tips over the bed: slanted drops fall in a short shower, each one popping into a tiny two-armed splash.", tags: ["farm", "water"],
  size: [48, 44], origin: [24, 34], duration: 0.8, loop: false, fps: 15, bg: "ground", options: { palette: ["#1f5fa8", "#4aa4f0", "#9ad8ff", "#ffffff"], seed: 7 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const drops = Array.from({ length: 17 }, (_, i) => ({ x: -16 + ((i * 7.3) % 35) + R.range(-1, 1), y: R.range(-6, 3), d: (i / 17) * 0.36 + R.range(0, 0.03) }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    for (const r of drops) { const a = t - r.d; if (a < 0) continue;
      if (a < 0.16) { const u = a / 0.16, y = Math.round(r.y - 24 * (1 - u)), x = Math.round(r.x + 5 * (1 - u)); p.px(x, y, C[2]); p.px(x, y - 1, C[1]); p.px(x + 1, y - 2, C[1]); p.px(x + 1, y - 3, C[0]); }
      else if (a < 0.36) { const u = (a - 0.16) / 0.2, w = Math.round(1 + u * 3), h = Math.round(Math.sin(u * Math.PI) * 3), x = Math.round(r.x), y = Math.round(r.y);
        if (u < 0.35) p.px(x, y, C[3]); p.px(x - w, y - h, C[u < 0.6 ? 2 : 1]); p.px(x + w, y - h, C[u < 0.6 ? 2 : 1]); if (u < 0.6) { p.px(x - 1, y, C[1]); p.px(x + 1, y, C[1]); } }
    }
  } };
}
