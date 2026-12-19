import { Rng, TAU, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Farm level up", desc: "Gold light climbs in stepped columns, two hoops rise through it, and stars are thrown out, hang and wink.", tags: ["farm", "level"],
  size: [120, 112], origin: [60, 100], duration: 1.4, loop: false, fps: 15, bg: "ground", options: { palette: ["#e8861e", "#ffb52e", "#ffd84a", "#fff2a0"], seed: 3 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const cols = Array.from({ length: 13 }, (_, i) => ({ x: (i - 6) * 5, h: 78 - Math.abs(i - 6) * 8 + R.range(-6, 8), d: Math.abs(i - 6) * 0.025 + R.range(0, 0.05) }));
  const stars = Array.from({ length: 16 }, (_, i) => ({ a: -Math.PI * (0.06 + (0.88 * i) / 15), r: R.range(34, 52), s: i % 3 ? 2 : 3, d: 0.12 + R.range(0, 0.22), life: R.range(0.6, 0.85) }));
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    for (const c of cols) { const u = (t - c.d) / 0.95; if (u <= 0 || u >= 1) continue;
      const top = c.h * (1 - (1 - Math.min(1, u * 3)) ** 3), bot = u > 0.45 ? ((u - 0.45) / 0.55) ** 2 * c.h : 0;
      if (top - bot < 2) continue;
      const w = u > 0.75 ? 1 : 3, e = Math.abs(c.x) > 18;
      p.rect(c.x - (w >> 1), -Math.round(top), w, Math.round(top - bot), C[e ? 1 : 2]);
      if (w > 1) p.rect(c.x, -Math.round(top) - 2, 1, Math.round(top - bot), e ? C[3] : WHITE); }
    for (const d of [0.1, 0.32]) { const u = (t - d) / 0.7; if (u <= 0 || u >= 1) continue; const y = -6 - 62 * (1 - (1 - u) ** 2), r = 36 - u * 12;
      for (let k = 0; k < 90; k++) { const a = (k / 90) * TAU, f = Math.sin(a) > 0; if (u > 0.7 && k % 2) continue; p.px(Math.round(Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.22), f ? C[3] : C[0]); if (f) p.px(Math.round(Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.22) + 1, C[1]); } }
    for (const s of stars) { const u = (t - s.d) / s.life; if (u <= 0 || u >= 1) continue; const k = 1 - (1 - u) ** 3, x = Math.round(Math.cos(s.a) * s.r * k), y = Math.round(-38 + Math.sin(s.a) * s.r * k + 12 * u * u), n = u > 0.8 ? 0 : u > 0.6 ? 1 : s.s;
      for (let j = 1; j <= n; j++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.px(x + a * j, y + b * j, C[j > 1 ? 1 : 3]); p.px(x, y, WHITE); }
  } };
}
