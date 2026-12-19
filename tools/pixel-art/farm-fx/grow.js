import { Rng, TAU, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Grow", desc: "Two rings of green light open at the foot and little leaves and sparks pop upward.", tags: ["farm", "grow"],
  size: [56, 56], origin: [28, 46], duration: 0.8, loop: false, fps: 15, bg: "ground", options: { palette: ["#4e9a34", "#8cd95e", "#d8ffa0"], seed: 8 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const L = Array.from({ length: 10 }, (_, i) => ({ x: -18 + i * 4, v: R.range(34, 62), d: R.range(0, 0.18), f: i % 2 ? 1 : -1 }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    for (const d of [0, 0.14]) { const u = (t - d) / 0.4; if (u < 0 || u >= 1) continue; const r = 5 + 18 * (1 - (1 - u) ** 2); for (let k = 0; k < 70; k++) { if (u > 0.6 && k % 2) continue; const a = (k / 70) * TAU; p.px(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 0.35), C[u < 0.4 ? 2 : 1]); } }
    for (const l of L) { const a = t - l.d; if (a < 0 || a > 0.55) continue; const x = Math.round(l.x + Math.sin(a * 10 + l.x) * 2), y = Math.round(-l.v * a); p.px(x, y, C[2]); p.px(x + l.f, y - 1, C[1]); if (a < 0.4) { p.px(x, y - 1, C[1]); p.px(x + l.f, y, C[0]); } }
  } };
}
