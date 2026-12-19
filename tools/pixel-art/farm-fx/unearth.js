import { Rng, TAU, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Unearth", desc: "Turf bursts off a plot: sods and clods are thrown wide and a ring of dust rolls outward.", tags: ["farm", "dig"],
  size: [92, 60], origin: [46, 44], duration: 1, loop: false, fps: 15, bg: "ground", options: { palette: ["#5a3020", "#8a4e30", "#b87848", "#5f9c38", "#a6d656", "#f6e4bc"], seed: 9 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const bits = Array.from({ length: 24 }, (_, i) => ({ x: R.range(-18, 18), vx: R.range(-46, 46), vy: -R.range(60, 150), s: i % 4 ? 2 : 4, g: i % 2, end: R.range(0.6, 0.85) }));
  const puffs = Array.from({ length: 12 }, (_, i) => ({ a: (i / 12) * TAU, r: R.range(4, 6.5), d: R.range(0, 0.08) }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    for (const f of puffs) { const u = (t - f.d) / 0.75; if (u <= 0 || u >= 1) continue; const k = 1 - (1 - u) ** 2; p.disc(Math.cos(f.a) * (14 + 18 * k), Math.sin(f.a) * (5 + 5 * k) - u * 4, f.r * (0.7 + u * 0.5), C[5], 0.75 * (1 - u)); }
    if (t < 0.08) p.ellipse(0, 0, 22, 8, WHITE);
    for (const b of bits) { if (t > b.end) continue; const x = Math.round(b.x * 0.6 + b.vx * t * 0.75), y = Math.round(Math.min(4, b.vy * t * 0.75 + 190 * t * t)), s = t > b.end - 0.12 ? 1 : b.s; p.rect(x, y - s, s, s, C[b.g ? 1 : 0]); if (s > 1) p.rect(x, y - s, s, 1, C[b.g ? 4 : 2]); }
  } };
}
