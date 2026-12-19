import { Rng, TAU, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Harvest pop", desc: "The crop comes free: a ring snaps out, leaves are thrown up and rock down, four-point stars hang and wink.", tags: ["farm", "harvest", "pickup"],
  size: [64, 56], origin: [32, 42], duration: 0.8, loop: false, fps: 15, bg: "ground", options: { palette: ["#4e8a34", "#8cc95e", "#ffc83a", "#fff2a0", "#ffffff"], seed: 5 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed), CY = -12;
  const leaves = Array.from({ length: 8 }, (_, i) => ({ a: -Math.PI * (0.12 + (0.76 * i) / 7), sp: R.range(50, 88), ph: R.range(0, TAU), end: R.range(0.6, 0.76) }));
  const stars = Array.from({ length: 6 }, (_, i) => ({ a: (i / 6) * TAU + 0.4, r: R.range(14, 21), s: i % 2 ? 1 : 2, d: 0.06 + i * 0.03 }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    const u = t / 0.26;
    if (u < 1) { const r = 5 + 17 * (1 - (1 - u) ** 3); p.ring(0, CY, r, u < 0.5 ? 2 : 1, u < 0.35 ? C[4] : C[3]); }
    for (const l of leaves) { if (t > l.end) continue; const k = 1 - Math.exp(-4 * t), x = Math.round((Math.cos(l.a) * l.sp * k) / 4 * 1.5 + Math.sin(t * 9 + l.ph) * 1.5), y = Math.round(CY + (Math.sin(l.a) * l.sp * k) / 4 * 1.2 + 34 * t * t), f = Math.sin(t * 12 + l.ph) > 0 ? 1 : -1;
      p.px(x, y, C[1]); p.px(x + f, y - 1, C[1]); if (t < l.end - 0.12) { p.px(x + f, y, C[0]); p.px(x + 2 * f, y - 1, C[0]); } }
    for (const s of stars) { const a = (t - s.d) / 0.42; if (a < 0 || a > 1) continue; const k = 1 - (1 - a) ** 3, x = Math.round(Math.cos(s.a) * s.r * k), y = Math.round(CY + Math.sin(s.a) * s.r * 0.8 * k), n = a > 0.75 ? 0 : a < 0.15 ? 1 : s.s;
      for (let j = 1; j <= n; j++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + dx * j, y + dy * j, C[j > 1 ? 2 : 3]); p.px(x, y, C[4]); }
  } };
}
