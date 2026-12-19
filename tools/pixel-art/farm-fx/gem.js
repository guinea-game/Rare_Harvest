import { Rng, TAU, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Gem flash", desc: "A cut gem hops out of the soil, hangs with long cross glints turning on it, and shatters to blue sparks.", tags: ["farm", "gem"],
  size: [72, 72], origin: [36, 58], duration: 1.2, loop: false, fps: 15, bg: "ground", options: { palette: ["#2f78c8", "#62b8f4", "#a8e4ff", "#e8faff"], seed: 4 } };
const ROWS = ["..kkkkkkk..", ".k3332222k.", "k333322221k", "kkkkkkkkkkk", "k332222111k", ".k3222211k.", "..k32211k..", "...k321k...", "....k1k....", ".....k....."];
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const sp = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * TAU, r: R.range(14, 28), d: 0.72 + R.range(0, 0.06) }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    const cy = Math.round(-30 * (1 - (1 - Math.min(1, t / 0.28)) ** 3) + Math.sin(t * 7));
    if (t < 0.74) { const L = Math.round(8 + 14 * Math.abs(Math.sin(t * 5)));
      for (let j = 4; j < L; j++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(a * j, cy + b * j, C[j > L * 0.6 ? 1 : 3]);
      ROWS.forEach((r, y) => [...r].forEach((c, x) => c !== "." && p.px(x - 5, cy + y - 5, c === "k" ? hex("#2a3a78") : C[+c]))); p.px(-2, cy - 3, WHITE); p.px(-3, cy - 3, WHITE); }
    for (const s of sp) { const u = (t - s.d) / 0.38; if (u <= 0 || u >= 1) continue; const k = 1 - (1 - u) ** 2, x = Math.round(Math.cos(s.a) * s.r * k), y = Math.round(cy + Math.sin(s.a) * s.r * k); p.px(x, y, WHITE); if (u < 0.6) { p.px(x + 1, y, C[2]); p.px(x - 1, y, C[2]); p.px(x, y + 1, C[1]); p.px(x, y - 1, C[1]); } }
  } };
}
