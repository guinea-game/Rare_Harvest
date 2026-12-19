import { Rng, TAU, WHITE, hex } from "../../core/index.js";
export const meta = { name: "Rarity beam", desc: "A pillar of rarity light drops on the bed, holds while motes climb it, then narrows to a thread and is gone.", tags: ["farm", "rarity", "beam"],
  size: [60, 108], origin: [30, 98], duration: 1.3, loop: false, fps: 15, bg: "ground", options: { palette: ["#8e2a58", "#c2457a", "#f08ab8", "#ffd6ea"], width: 9, rainbow: 0, seed: 6 } };
export function create(o) {
  const C = o.palette.map((c) => (typeof c === "string" ? hex(c) : c)), R = new Rng(o.seed);
  const motes = Array.from({ length: 14 }, () => ({ x: R.range(-20, 20), v: R.range(46, 92), d: R.range(0.1, 0.6), s: R.int ? 1 : 1 }));
  const B = ["#ff7f7f", "#ffb85a", "#ffe36e", "#92dc80", "#7cc0ff", "#b894ff"].map(hex);
  let t = 0;
  return { update(dt) { t += dt; }, draw(p) {
    const inn = Math.min(1, t / 0.12), out = Math.max(0, (t - 0.8) / 0.4); if (out < 1) {
      const w = Math.max(1, Math.round(o.width * (1 - out) * (t < 0.2 ? 1.35 : 1 + 0.08 * Math.sin(t * 30)))), bottom = -96 + 96 * inn;
      for (let x = -w; x <= w; x++) { const q = Math.abs(x) / w; const c = o.rainbow ? (q < 0.25 ? WHITE : B[Math.min(5, Math.floor(((x + w) / (2 * w + 1)) * 6))]) : q < 0.3 ? WHITE : q < 0.6 ? C[3] : q < 0.85 ? C[2] : C[1];
        for (let y = -96; y <= bottom; y++) { if (q > 0.85 && (x + y) & 1) continue; if (y < -84 && ((x * 3 + y) & 3) < (-84 - y) / 4) continue; p.px(x, y, c); } }
      if (inn >= 1) { const r = 8 + 16 * Math.min(1, (t - 0.12) / 0.3); for (let k = 0; k < 80; k++) { if (out > 0.4 && k % 2) continue; const a = (k / 80) * TAU; p.px(Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r * 0.32), o.rainbow ? B[k % 6] : C[k % 3 ? 2 : 3]); } } }
    for (const m of motes) { const a = t - m.d; if (a < 0 || a > 0.6) continue; const x = Math.round(m.x + Math.sin(a * 8 + m.x) * 2), y = Math.round(-m.v * a), c = o.rainbow ? B[Math.abs(Math.round(m.x)) % 6] : C[2]; p.px(x, y, WHITE); if (a < 0.42) { p.px(x + 1, y, c); p.px(x - 1, y, c); p.px(x, y + 1, c); p.px(x, y - 1, c); } }
  } };
}
