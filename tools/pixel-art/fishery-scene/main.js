// @ts-check
import { createApp, setFrame, bakeScene, buildPalette, registerPalette, layerStack, keyLight, mergeEnv, withUrlEnv, rampFrom, litRamp, mixRamps,
  Plate, skyGradient, cloudField, shapeRect, shapePoly, shapeEllipse, shapeBlob, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRelief, formRidged,
  patternOf, patternSum, paintSurface, crownMass, treeTrunk, bakeOcclusion, rampAt, Z, OCC_CAST, hash2 } from './engine/pixelcore.js';
import { THEMED, makeKit } from './kit.js';

const W = 480, H = 270;
setFrame(W, H);
const SKYT = rampFrom([0x4ba3ea, 0x7cc4f6, 0xb4e2fb, 0xe2f5fc], 9);
const CLOUD = rampFrom([0xa9cdee, 0xd3e8f8, 0xf6fbff, 0xffffff], 4);
const TURF = rampFrom([0x2c5a2a, 0x5f9c38, 0x8cc94a, 0xb8e468, 0xe0f698], 9);
const LEAF = rampFrom([0x173a2a, 0x2c6a38, 0x4f9a40, 0x86c850, 0xc4ea78], 9);
const PINE = rampFrom([0x12332e, 0x1f5844, 0x3a8456, 0x74b468], 8);
const ROCK = rampFrom([0x3e3244, 0x6e5a5e, 0xa08872, 0xd0b894, 0xf2e2bc], 8);
const ROOF = rampFrom([0x5e1c24, 0xa83630, 0xe0603c, 0xf8a060], 8);
const WALL = rampFrom([0x8a6a58, 0xc8aa84, 0xf0dcb4, 0xfff8e2], 7);
const WOOD = rampFrom([0x3c2224, 0x744430, 0xae7444, 0xdeaa6c], 7);
const PATH = rampFrom([0x7c5a3c, 0xc09a60, 0xe6ca8a, 0xf8eabc], 7);
const WATER = rampFrom([0x2a6cb8, 0x58aaec, 0xa4dcfa, 0xffffff], 6);
const RED = rampFrom([0x8a1c2c, 0xe03c3c, 0xff8a70], 5), PETAL = [0xffffff, 0xffd0e4, 0xffe98a, 0xffb82e], GLASS = rampFrom([0x2c5a94, 0x6cb4e8, 0xd4f2fc], 4);

const stack = layerStack({ planes: 1, near: 0, sky: true, haze: { color: 0xbfe2f6, from: 0.3, to: 0.3 } });
const far = stack.planes[0].name, play = stack.layers.find((l) => l.parallax === 1)?.name ?? 'surface';
let ENV = stack.apply({ ambient: { near: [0.34, 0.37, 0.43], far: [0.5, 0.56, 0.64] }, sun: { color: [1, 0.94, 0.8], intensity: 1.15 }, litClamp: 1, bloom: { halo: 0 }, palette: 'farm' });
ENV = withUrlEnv(mergeEnv(ENV, keyLight({ azimuth: 125, elevation: 52 })));
const SUN = ENV.sun.color.map((c) => c * 1.15 * 1.5), mix = { fill: ENV.ambient.near, steps: 7, from: 0, to: 1, litClamp: 1 };
// ?theme=hanok 등: 같은 자리에 테마 건물 · 나무 · 울타리 (kits/kit.js).
const K = THEMED ? makeKit({ TURF, LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS, WALL }, (L, x, y, rx, ry) => shadow(L, x, y, rx, ry), (x, y) => KEEP(x, y)) : null;
const KR = K?.ramps();
registerPalette('farm', buildPalette({ ramps: [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ...(K ? KR.lit : [ROOF.slice(1, 7)]), ...(K ? [] : [WALL.slice(1, 6)]), WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK, ...(K ? [WALL, ...KR.flat] : [])] }));

const CX = 240, TOP = 62, BOT = 208;
// island outline: a wide superellipse, flat along the front
const rim = (y) => { const v = (y - 139) / 72; return Math.abs(v) >= 1 ? 0 : 180 * Math.pow(1 - Math.abs(v) ** 2.6, 1 / 2.6); };
const turfPts = []; for (let y = 67; y <= 211; y += 4) turfPts.push(CX + rim(y), y); for (let y = 211; y >= 67; y -= 4) turfPts.push(CX - rim(y), y);

const FLAT = { ny: -0.5 };
/** @param {any} L @param {number} z */
const up = (L, z) => L.brush({ z, occ: 0, nx: 0, ny: -0.45, mat: 0 });
/** The finishing pass recolours marks under 4 px: these are declared. */
let KEEP = (x, y) => {};
const dot = (L, x, y, c) => { L.put(x, y, c); KEEP(x, y); };
function flower(L, x, y, c, z) { up(L, z); for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) dot(L, x + a, y + b, c); dot(L, x, y, PETAL[3]); }
function tuft(L, x, y, z) { up(L, z); dot(L, x, y, TURF[2]); dot(L, x + 2, y, TURF[2]); dot(L, x + 1, y + 1, TURF[2]); dot(L, x, y - 1, TURF[6]); dot(L, x + 2, y - 1, TURF[6]); }
function shadow(L, x, y, rx, ry) { const s = shapeEllipse(x, y, rx, ry); paintSurface(L, s, formFlat(), { ramp: TURF, body: 2, pattern: null }, { z: 0.535 }); }
function appleTree(L, x, y, k, seed) {
  shadow(L, x + 4, y, 17 * k, 5 * k);
  treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 24 * k, w: 6 * k, flare: 3, limbs: 2, ramp: WOOD, body: 3, seed });
  crownMass(L.brush({ z: 0.45, occ: 0 }), { x, y: y - 29 * k, rx: 19 * k, ry: 16 * k, ramp: LEAF, body: 5, clumps: 6, gaps: 0.1, marks: 0.16, seed });
  L.brush({ z: 0.42, occ: 0, nx: 0, ny: 0 });
  for (let i = 0; i < 7; i++) { const a = i * 2.4 + seed, r = 0.3 + 0.5 * hash2(i, 1, seed), ax = Math.round(x + Math.cos(a) * 18 * k * r), ay = Math.round(y - 28 * k + Math.sin(a) * 15 * k * r); L.rect(ax, ay, 3, 3, RED[2]); L.rect(ax, ay, 2, 1, RED[4]); L.put(ax + 2, ay + 2, RED[0]); }
}
function cypress(L, x, y, h, seed) {
  shadow(L, x + 2, y, h * 0.22, 3);
  L.brush({ z: 0.47, occ: 0, nx: 0, ny: 0 }).rect(x - 1, y - 4, 3, 5, WOOD[2]);
  const w = h * 0.17, pts = [x, y - h, x + w * 0.6, y - h * 0.72, x + w, y - h * 0.3, x + w * 0.7, y - 3, x - w * 0.7, y - 3, x - w, y - h * 0.3, x - w * 0.6, y - h * 0.72];
  const s = shapeEdge(shapePoly(pts), { kind: 'wobble', amp: 1, cell: 4, seed });
  paintSurface(L, s, formRound({ of: 'cylinder', box: [x - w, y - h, w * 2, h], bands: 3, light: [-1, -0.6], tilt: [0.7, -0.4] }), { ramp: PINE, body: 4, pattern: patternOf('clumps', { cell: 4, seed }), occ: 0 }, { z: 0.46 });
}
function bush(L, x, y, r, seed, blossom = true) {
  crownMass(L.brush({ z: 0.44, occ: 0 }), { x, y: y - r * 0.6, rx: r, ry: r * 0.75, ramp: LEAF, body: 4, clumps: 4, gaps: 0.05, marks: 0.2, seed });
  if (blossom) for (let i = 0; i < 4; i++) flower(L, Math.round(x - r * 0.7 + i * r * 0.5), Math.round(y - r * 0.5 + (hash2(i, 2, seed) - 0.5) * r * 0.8), PETAL[i % 2], 0.42);
}
function rock(L, x, y, rx, ry, seed) {
  const s = shapeOp(shapeBlob(x, y - ry * 0.55, rx, ry, { amp: 0.16, seed }), shapeRect(x - rx - 3, y - ry * 2 - 3, rx * 2 + 6, ry * 2 + 4), 'and');
  shadow(L, x + 2, y, rx + 1, 3);
  paintSurface(L, s, formRound({ of: 'sphere', box: [x - rx, y - ry * 1.6, rx * 2, ry * 2], bands: 3, tilt: [0.6, -0.4] }), { ramp: ROCK, body: 5, pattern: patternOf('cells', { cell: 6, cracks: 0.2, seed }), occ: 0 }, { z: 0.45 });
  paintSurface(L, shapeEdge(shapeOp(shapeEllipse(x - 1, y - ry * 1.45, rx * 0.75, ry * 0.42), s, 'and'), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed }), formFlat(), { ramp: TURF, body: 4, occ: 0 }, { z: 0.445 });
}
function fence(L, pts) {
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); L.brush({ z: 0.445, occ: 0, nx: 0, ny: -0.5 }); L.put(x, y - 8, WOOD[5]); L.put(x, y - 4, WOOD[5]); L.brush({ ny: 0.4 }); L.put(x, y - 7, WOOD[2]); L.put(x, y - 3, WOOD[2]); } }
  for (const [x, y] of pts) { L.brush({ z: 0.44, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 11, 3, 12, WOOD[4]); L.rect(x + 1, y - 10, 1, 11, WOOD[1]); L.rect(x - 1, y - 11, 3, 1, WOOD[6]); }
}
function isle(L, x, y, w, seed, tower) {
  const s = shapeEdge(shapePoly([x - w, y, x + w, y, x + w * 0.55, y + w * 0.5, x + w * 0.1, y + w * 1.05, x - w * 0.3, y + w * 0.7, x - w * 0.75, y + w * 0.4]), { kind: 'wobble', amp: 2, cell: 5, seed });
  paintSurface(L, s, formRelief({ shape: s, round: 5, seed }), { ramp: ROCK, body: 4, pattern: patternOf('cells', { cell: 7, cracks: 0.2, seed }), occ: 0 }, { z: 0.69 });
  paintSurface(L, shapeEdge(shapeEllipse(x, y, w + 1, 4), { kind: 'scallop', amp: 1, cell: 4, seed }), formPlane({ origin: [x, y], pitch: 50 }), { ramp: TURF, body: 5, occ: 0 }, { z: 0.688 });
  const put = (bx, by, bw, bh, ramp, b) => paintSurface(L, shapeRect(bx, by, bw, bh), formRound({ of: 'cylinder', box: [bx, by, bw, bh], bands: 3 }), { ramp, body: b, occ: 0 }, { z: 0.684 });
  if (tower === 'mill') { put(x - 4, y - 17, 9, 18, WALL, 4); paintSurface(L, shapePoly([x - 6, y - 17, x + 0.5, y - 24, x + 7, y - 17]), formFlat(), { ramp: ROOF, body: 4, occ: 0 }, { z: 0.683 }); L.brush({ z: 0.68, occ: 0 }); for (let i = -10; i <= 10; i++) { L.rect(x + i, y - 16 + i, 2, 1, WOOD[5]); L.rect(x + i, y - 16 - i, 2, 1, WOOD[5]); if (Math.abs(i) > 3) { L.rect(x + i + (i > 0 ? -2 : 1), y - 16 + i, 2, 1, WALL[6]); L.rect(x + i + (i > 0 ? -2 : 1), y - 16 - i, 2, 1, WALL[6]); } } L.rect(x - 1, y - 5, 3, 6, WOOD[1]); }
  else if (tower === 'home') { put(x - 9, y - 11, 19, 12, WALL, 4); paintSurface(L, shapePoly([x - 12, y - 10, x - 7, y - 20, x + 8, y - 20, x + 13, y - 10]), formFlat(), { ramp: ROOF, body: 4, occ: 0 }, { z: 0.683 }); L.brush({ z: 0.68, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 6, 4, 7, WOOD[2]); L.rect(x - 7, y - 7, 3, 3, GLASS[1]); L.rect(x + 6, y - 7, 3, 3, GLASS[1]); L.rect(x + 4, y - 24, 3, 5, ROCK[5]);
    crownMass(L.brush({ z: 0.682, occ: 0 }), { x: x + 18, y: y - 10, rx: 7, ry: 7, ramp: LEAF, body: 5, clumps: 3, gaps: 0, marks: 0.1, seed }); L.brush({ z: 0.681, occ: 0, nx: 0, ny: 0 }).rect(x + 17, y - 4, 2, 5, WOOD[2]); }
  else { for (const [dx, bw, bh] of [[-16, 7, 17], [10, 7, 18], [-9, 18, 13], [-4, 8, 28]]) { put(x + dx, y - bh, bw, bh, WALL, 4); const cx = x + dx + bw / 2; if (bw < 15) paintSurface(L, shapePoly([x + dx - 1, y - bh, cx, y - bh - bw * 1.2, x + dx + bw + 1, y - bh]), formFlat(), { ramp: ROOF, body: 4, occ: 0 }, { z: 0.682 }); L.brush({ z: 0.68, occ: 0 }).rect(Math.round(cx) - 1, y - bh + 4, 2, 4, GLASS[0]); } }
  bush(Object.assign(L), x - w * 0.8, y + 2, 5, seed, false);
}

// 테마: 측백 → 테마 침엽수, 사과나무 → 테마 활엽수, 울타리 → 테마 담.
if (K) { cypress = K.conifer; appleTree = K.tree; fence = K.fence; }
// 테마: 덤불 · 나무는 건물을 다 그린 뒤 (near 단계 첫머리) 건물 자리를 피해 그린다.
if (K) { const b0 = bush, c0 = cypress, a0 = appleTree; bush = (L, x, y, r, sd, bl) => K.later(x, y, r, () => b0(L, x, y, r, sd, bl)); /* 둘에 하나는 테마 상징물 */ let nLm = 0; cypress = (L, x, y, h, sd) => K.later(x, y, h * 0.3, () => (nLm++ % 2 === 1 ? K.landmark(L, x, y, nLm >> 1) : c0(L, x, y, h, sd))); appleTree = (L, x, y, k, sd) => K.later(x, y, 18 * k, () => a0(L, x, y, k, sd)); }

const STAGES = [
  { name: 'sky', paint(ctx) {
    KEEP = (x, y) => ctx.keep(x, y);
    const L = ctx.layers.sky, seed = ctx.seed;
    skyGradient(L, 0, 0, W, H, SKYT, { seam: 2, warp: 6, curve: 0.9, seed });
    const P = new Plate(W, H), tones = { shade: 1, body: 2, lit: 3, rim: 4 };
    cloudField(P, { top: 4, bottom: 62, cover: 0.3, cell: [80, 20], tones, light: [-0.6, -1], seed: seed + 5 });
    cloudField(P, { top: 70, bottom: 170, cover: 0.5, cell: [60, 30], tones, light: [-0.6, -1], belly: 6, seed: seed + 9 });
    cloudField(P, { top: 170, bottom: 290, cover: 0.72, cell: [74, 34], tones, light: [-0.6, -1], belly: 6, seed: seed + 2 });
    P.flush(L, CLOUD);
  } },
  { name: 'cliff', paint(ctx) {
    const L = ctx.layers[play], seed = ctx.seed, pts = [];
    for (let x = CX - 178; x <= CX + 178; x += 6) { const u = (x - CX) / 179, y = 139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6); pts.push(x, y - 3); }
    const low = []; for (let x = CX + 178; x >= CX - 178; x -= 6) { const u = (x - CX) / 179, y = 139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6); low.push(x, y + 14 + (1 - u * u) * 24 + hash2(x, 1, seed) * 12); }
    const s = shapeEdge(shapePoly([...pts, ...low]), { kind: 'wobble', amp: 3, cell: 7, seed });
    paintSurface(L, s, formRidged(formRelief({ shape: s, round: 6, bumps: [[0.05, 4], [0.14, 1.4]], facets: 6, seed }), { along: 'u', period: 17, profile: 'round', jitter: 0.5, seed }), { ramp: ROCK, body: 4, occ: 0, wear: 0.3, pattern: patternSum(patternOf('cells', { cell: 11, cracks: 0.3, seed }), patternOf('streaks', { along: 'v', cell: [14, 3], amount: 0.2, seed })) }, { z: 0.56 });
  } },
  { name: 'turf', paint(ctx) {
    const L = ctx.layers[play], seed = ctx.seed;
    const lip = shapePoly(turfPts.map((v, i) => (i % 2 ? v + 5 : v)));
    paintSurface(L, shapeEdge(lip, { kind: 'scallop', amp: 4, cell: 8, sides: 'bottom', seed }), formFlat(), { ramp: TURF, body: 2, occ: 0 }, { z: 0.552 });
    const s = shapeEdge(shapePoly(turfPts), { kind: 'scallop', amp: 2, cell: 7, seed });
    const drift = (F) => { const n = Math.sin(F.u * 0.021 + 1.3) + Math.sin(F.v * 0.07 + F.u * 0.013) + Math.sin(F.u * 0.05 - F.v * 0.11); return n > 1.5 ? 1 : 0; };
    paintSurface(L, s, formPlane({ origin: [CX, 211], pitch: 45 }), { ramp: TURF, body: 4, occ: 0, pattern: drift }, { z: 0.545 });
    const path = shapeEdge(shapePoly([138, 84, 346, 84, 352, 88, 344, 92, 130, 92, 128, 88]), { kind: 'wobble', amp: 2, cell: 9, seed });
    paintSurface(L, path, formPlane({ origin: [CX, 92], pitch: 45 }), { ramp: PATH, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.3, seed }) }, { z: 0.54 });
    paintSurface(L, shapeEdge(shapePoly([60, 132, 84, 128, 104, 112, 122, 94, 134, 84, 142, 92, 130, 104, 112, 120, 90, 138, 60, 142]), { kind: 'wobble', amp: 2, cell: 9, seed: seed + 3 }), formPlane({ origin: [224, 88], pitch: 45 }), { ramp: PATH, body: 4, occ: 0 }, { z: 0.539 });
  } },
  { name: 'growth', paint(ctx) {
    const L = ctx.layers[play];
    for (const [x, y, h, s] of [[296, 73, 28, 3], [310, 76, 38, 4], [330, 78, 30, 5], [96, 104, 30, 6], [386, 104, 34, 7], [404, 130, 30, 8], [398, 186, 28, 9]]) cypress(L, x, y, h, s);
    if (!K) rock(L, 356, 86, 10, 8, 2); rock(L, 408, 158, 9, 8, 3);   // 테마는 그 자리에 정자 rock(L, 106, 199, 11, 8, 5); rock(L, 366, 203, 10, 7, 6);
    for (const [x, y, r, s] of [[176, 80, 7, 1], [276, 80, 6, 2], ...(K ? [] : [[344, 84, 7, 3], [372, 94, 7, 5]]), [78, 160, 8, 6], [88, 184, 8, 7], [402, 146, 7, 8], [392, 200, 7, 9], [130, 206, 6, 10]]) bush(L, x, y, r, s);
    fence(L, [[70, 156], [72, 172], [80, 186], [94, 196]]); fence(L, [[410, 140], [412, 158], [406, 176], [394, 190], [378, 200]]);
    for (const [x, y] of [[152, 204], [158, 206], [330, 206], [384, 122]]) { L.brush({ z: 0.43, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 3, 3, 4, WALL[5]); L.rect(x - 3, y - 6, 7, 3, RED[2]); L.rect(x - 2, y - 7, 5, 1, RED[3]); L.rect(x - 2, y - 5, 2, 1, PETAL[0]); L.rect(x + 1, y - 6, 2, 1, PETAL[0]); }
    // vines over the lip
    for (let i = 0; i < 26; i++) { const x = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (x - CX) / 179, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (Math.abs(x - CX) > 170) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(x + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'fishery', paint(ctx) {
    const L = ctx.layers[play], cx = 248, cy = 154;
    const ink = (z = 0.44) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    const flat = (pts, ramp, body, z, pat) => paintSurface(L, shapePoly(pts), formFlat(), { ramp, body, occ: 0, pattern: pat ?? null }, { z });
    // 석호: 모래톱 → 얕은 물 → 깊은 물.
    paintSurface(L, shapeEdge(shapeEllipse(cx, cy, 132, 46), { kind: 'wobble', amp: 2, cell: 9, seed: 4 }), formPlane({ origin: [cx, cy + 46], pitch: 45 }), { ramp: PATH, body: 5, occ: 0, pattern: patternOf('marks', { amount: 0.25, seed: 3 }) }, { z: 0.537 });
    paintSurface(L, shapeEdge(shapeEllipse(cx, cy + 1, 122, 40), { kind: 'wobble', amp: 2, cell: 9, seed: 5 }), formPlane({ origin: [cx, cy + 40], pitch: 45 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.536 });
    paintSurface(L, shapeEdge(shapeEllipse(cx, cy + 3, 104, 32), { kind: 'wobble', amp: 2, cell: 11, seed: 6 }), formPlane({ origin: [cx, cy + 34], pitch: 45 }), { ramp: WATER, body: 1, occ: 0 }, { z: 0.535 });
    paintSurface(L, shapeEdge(shapeEllipse(cx + 6, cy + 6, 70, 20), { kind: 'wobble', amp: 2, cell: 11, seed: 7 }), formPlane({ origin: [cx, cy + 26], pitch: 45 }), { ramp: WATER, body: 0, occ: 0 }, { z: 0.534 });
    ink(0.533); for (let i = 0; i < 60; i++) { const a = hash2(i, 1, 4) * Math.PI * 2, r = 0.2 + hash2(i, 2, 4) * 0.75, x = Math.round(cx + Math.cos(a) * 112 * r), y = Math.round(cy + 2 + Math.sin(a) * 34 * r); L.rect(x, y, 3 + (i % 3), 1, WATER[3]); }
    for (let x = cx - 122; x <= cx + 122; x++) { const y = Math.round(cy + 1 - 40 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 122) ** 2))); if ((x >> 2) % 3) L.rect(x, y, 1, 1, WATER[4]); }
    // 수련과 갈대: 물가에 생기를 더한다
    const lilyPad = (x, y, r, seed) => { paintSurface(L, shapeEdge(shapeEllipse(x, y, r, r * 0.5), { kind: 'scallop', amp: 1, cell: 3, seed }), formFlat(), { ramp: LEAF, body: 4, occ: 0 }, { z: 0.5305 }); if (hash2(x, y, seed) > 0.5) { ink(0.5303); L.rect(x - 1, y - 1, 2, 2, PETAL[2]); L.put(x, y - 2, PETAL[0]); } };
    for (const [x, y, r, s] of [[148, 170, 6, 21], [360, 158, 6, 22], [248, 192, 6, 23], [208, 190, 5, 24], [318, 182, 5, 25]]) lilyPad(x, y, r, s);
    const reed = (x, y, seed) => { ink(0.529); for (let i = 0; i < 3; i++) { const h = 6 + Math.round(hash2(i, x, seed) * 5); L.rect(x + (i - 1) * 2, y - h, 1, h, i === 1 ? PINE[4] : PINE[3]); } L.rect(x - 2, y - 11, 1, 3, WOOD[1]); L.rect(x + 2, y - 13, 1, 3, WOOD[1]); };
    for (const [x, y, s] of [[140, 150, 31], [356, 150, 32], [196, 205, 33], [300, 205, 34]]) reed(x, y, s);
    // 선착장: 물가 둔치에서 뻗어나가 작은 배를 매어 둔 널빤지 부두
    const dx0 = cx - 8, dw = 16, dy0 = 101, dy1 = 158;
    for (let y = dy0; y < dy1; y++) { ink(0.5); const seam = (y - dy0) % 3 === 0; L.rect(dx0 + 2, y, dw - 4, 1, seam ? WOOD[2] : (y % 2 ? WOOD[4] : WOOD[5])); L.rect(dx0, y, 2, 1, WOOD[1]); L.rect(dx0 + dw - 2, y, 2, 1, WOOD[5]); }
    for (let y = dy0 + 5; y < dy1 - 4; y += 11) { ink(0.499); L.rect(dx0 - 1, y, 2, 3, WOOD[0]); L.put(dx0 - 1, y, WOOD[6]); L.rect(dx0 + dw - 1, y, 2, 3, WOOD[0]); L.put(dx0 + dw, y, WOOD[6]); }
    // 부두 끝 발판: 배를 매는 작은 마루
    const hx0 = dx0 - 5, hw = dw + 16, hy0 = dy1 - 10, hy1 = dy1 + 6;
    flat([hx0, hy0, hx0 + hw, hy0, hx0 + hw + 2, hy1, hx0 - 2, hy1], WOOD, 4, 0.498, patternOf('boards', { along: 'u', cell: 4, seed: 9 }));
    ink(0.4975); L.rect(hx0, hy0, hw, 1, WOOD[6]); L.rect(hx0 - 2, hy1 - 1, hw + 4, 1, WOOD[1]);
    for (const [px, py] of [[hx0 + 2, hy1 - 3], [hx0 + hw - 4, hy1 - 3]]) { ink(0.4965); L.rect(px, py, 2, 5, WOOD[1]); L.rect(px, py + 5, 2, 1, WATER[4]); }
    // 작은 배: 발판 오른쪽에 나란히 매어 있다
    { const bx = hx0 + hw + 9, by = hy0 + 1, bh = 22; ink(0.495);
      for (let i = 0; i < bh; i++) { const w = i > bh - 7 ? Math.max(1, Math.round((bh - i) / 6 * 5)) : 5; L.rect(bx - w, by + i, w * 2, 1, i % 2 ? WOOD[3] : WOOD[4]); L.put(bx - w, by + i, WOOD[0]); L.put(bx + w - 1, by + i, WOOD[6]); }
      L.rect(bx - 4, by, 8, 1, WOOD[1]); L.rect(bx - 3, by + 7, 6, 2, WOOD[1]); L.rect(bx - 3, by + 14, 6, 2, WOOD[1]);
      L.rect(bx - 9, by + 6, 6, 1, WOOD[2]); L.rect(bx - 10, by + 5, 2, 3, WOOD[3]); L.rect(bx + 3, by + 15, 6, 1, WOOD[2]); L.rect(bx + 8, by + 14, 2, 3, WOOD[3]);
      L.rect(hx0 + hw - 3, hy0 + 2, bx - 5 - (hx0 + hw - 3), 1, WOOD[0]);
      L.rect(bx - 6, by + bh, 12, 1, WATER[4]); L.rect(bx - 7, by + bh - 6, 1, 6, WATER[4]); L.rect(bx + 6, by + bh - 6, 1, 6, WATER[4]); }
    if (!K) {
    // 어부 오두막 (왼쪽 위)
    const hx = 150, hy = 92; shadow(L, hx + 3, hy + 1, 26, 4);
    paintSurface(L, shapeRect(hx - 20, hy - 20, 40, 21), formRidged(formFlat(), { along: 'v', period: 4, profile: 'step' }), { ramp: WOOD, body: 4, occ: 0, pattern: patternOf('boards', { along: 'u', cell: 4, seed: 2 }) }, { z: 0.48 });
    // 박공: 지붕 사이를 세로 널빤지로 막고 다락 창을 낸다
    paintSurface(L, shapePoly([hx - 23, hy - 19, hx, hy - 34, hx + 23, hy - 19]), formFlat(), { ramp: WOOD, body: 5, occ: 0, pattern: patternOf('boards', { along: 'v', cell: 3, seed: 4 }) }, { z: 0.47 });
    for (const [p, yaw] of [[[hx, hy - 38, hx, hy - 30, hx - 24, hy - 16, hx - 27, hy - 19], 35], [[hx, hy - 38, hx + 27, hy - 19, hx + 24, hy - 16, hx, hy - 30], -50]]) paintSurface(L, shapePoly(p), formPlane({ origin: [hx, hy - 34], yaw, pitch: 25 }), { ramp: ROOF, body: 4, occ: 0, pattern: patternOf('tiles', { cell: 3, seed: 1 }) }, { z: 0.452 });
    ink(0.449); L.rect(hx - 3, hy - 27, 6, 5, WOOD[1]); L.rect(hx - 2, hy - 26, 4, 3, GLASS[1]); L.put(hx - 2, hy - 26, GLASS[2]);
    ink(0.448); L.rect(hx - 4, hy - 13, 8, 14, WOOD[1]); L.rect(hx - 3, hy - 12, 6, 13, WOOD[3]); L.rect(hx + 1, hy - 6, 1, 1, PETAL[2]); L.rect(hx - 16, hy - 14, 8, 6, WOOD[1]); L.rect(hx - 15, hy - 13, 6, 4, GLASS[1]); L.rect(hx - 15, hy - 13, 2, 2, GLASS[2]); L.rect(hx + 9, hy - 14, 8, 6, WOOD[1]); L.rect(hx + 10, hy - 13, 6, 4, GLASS[1]); L.rect(hx + 10, hy - 13, 2, 2, GLASS[2]);
    L.rect(hx + 10, hy - 32, 4, 8, ROCK[4]); L.rect(hx + 9, hy - 33, 6, 1, ROCK[6]); L.rect(hx + 13, hy - 32, 1, 8, ROCK[2]);
    // 오두막 꾸밈: 돌 기초 · 모서리 기둥 · 덧창 · 꽃 상자 · 등불 · 기대 둔 낚싯대
    ink(0.447); L.rect(hx - 21, hy - 2, 42, 3, ROCK[3]); for (let x = hx - 20; x < hx + 20; x += 5) L.rect(x, hy - 2, 3, 1, ROCK[5]);
    L.rect(hx - 21, hy - 20, 2, 18, WOOD[1]); L.rect(hx + 19, hy - 20, 2, 18, WOOD[1]); L.rect(hx - 6, hy + 1, 12, 2, ROCK[4]); L.rect(hx - 6, hy + 1, 12, 1, ROCK[6]);
    for (const wx of [hx - 16, hx + 9]) { L.rect(wx - 2, hy - 14, 2, 6, WOOD[2]); L.rect(wx + 8, hy - 14, 2, 6, WOOD[2]); L.rect(wx - 1, hy - 6, 10, 2, WOOD[2]); L.rect(wx - 1, hy - 6, 10, 1, WOOD[4]); for (let k = 0; k < 5; k++) L.rect(wx - 1 + k * 2, hy - 8, 2, 2, LEAF[3 + (k % 2)]); L.put(wx + 1, hy - 8, PETAL[1]); L.put(wx + 5, hy - 8, PETAL[0]); }
    L.rect(hx + 4, hy - 15, 3, 1, WOOD[0]); L.rect(hx + 5, hy - 14, 3, 4, WOOD[0]); L.rect(hx + 6, hy - 13, 1, 2, PETAL[2]);
    for (let k = 0; k < 24; k++) { L.put(hx - 23 - (k >> 2), hy - k, WOOD[2]); if (k < 20) L.put(hx - 26 - (k >> 2), hy - k, WOOD[3]); } L.rect(hx - 29, hy - 24, 2, 2, RED[2]); L.rect(hx - 32, hy - 20, 2, 2, RED[2]);
    } else {
    // 테마 어부 오두막: 같은 자리 (밑 가운데 150, 92), 초가 세 칸과 툇마루, 옆 굴뚝, 기대 둔 낚싯대.
    const hx = 150, hy = 92;
    K.house(L, { x: hx - 22, b: hy, w: 44, h: 18, rh: 17, humble: true, bays: 3, doors: [1], base: 2 });
    K.chimney(L, hx + 28, hy + 2, 12, 0.476);
    ink(0.447); for (let k = 0; k < 24; k++) { L.put(hx - 27 - (k >> 2), hy - k, WOOD[2]); if (k < 20) L.put(hx - 30 - (k >> 2), hy - k, WOOD[3]); }
    }
    // 그물 걸이와 통 · 상자
    { const nx = 104, ny = 118; ink(0.45); L.rect(nx - 14, ny - 22, 2, 23, WOOD[2]); L.rect(nx + 13, ny - 22, 2, 23, WOOD[2]); L.rect(nx - 15, ny - 23, 31, 2, WOOD[4]); for (let y = 0; y < 14; y++) for (let x = 0; x < 26; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) L.rect(nx - 12 + x, ny - 20 + y + Math.round(Math.sin(x / 26 * Math.PI) * 2), 1, 1, WALL[4]); for (const [fx, fy] of [[nx - 6, ny - 12], [nx + 4, ny - 9]]) { L.rect(fx, fy, 4, 2, WATER[2]); L.rect(fx + 4, fy - 1, 1, 4, WATER[1]); } }
    for (const [bx, by] of [[182, 96], [190, 98]]) { ink(0.445); L.rect(bx - 3, by - 8, 7, 9, WOOD[3]); L.rect(bx - 3, by - 6, 7, 1, ROCK[2]); L.rect(bx - 3, by - 2, 7, 1, ROCK[2]); L.rect(bx - 2, by - 9, 5, 1, WOOD[5]); }
    if (!K) {
    // 등대 (오른쪽 위): 흰 몸에 빨간 띠, 꼭대기 등불
    const lx = 352, ly = 96; shadow(L, lx + 3, ly + 1, 12, 3);
    paintSurface(L, shapePoly([lx - 9, ly, lx - 6, ly - 44, lx + 6, ly - 44, lx + 9, ly]), formRound({ of: 'cylinder', box: [lx - 9, ly - 44, 18, 44], bands: 4, light: [-1, -0.2] }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.47 });
    ink(0.465); for (const [y0, h] of [[-14, 6], [-32, 6]]) { const w = Math.round(9 - 3 * (-y0 / 44)); L.rect(lx - w, ly + y0, w * 2, h, RED[2]); L.rect(lx - w, ly + y0, 2, h, RED[3]); }
    L.rect(lx - 8, ly - 46, 16, 2, WOOD[1]); L.rect(lx - 5, ly - 54, 10, 8, WOOD[0]); L.rect(lx - 4, ly - 53, 8, 6, PETAL[2]); L.rect(lx - 2, ly - 52, 3, 3, PETAL[0]); L.rect(lx - 6, ly - 57, 12, 3, RED[1]); L.rect(lx - 1, ly - 60, 2, 3, RED[1]);
    L.rect(lx - 2, ly - 8, 4, 8, WOOD[1]); L.rect(lx - 3, ly - 26, 5, 4, GLASS[1]);
    } else {
    // 테마 등대 자리: 물가 정자와 등불 기둥.
    K.pavilion(L, 350, 104, 34); K.lamp(L, 326, 104); K.lamp(L, 374, 104);
    }
    // 생선 건조대 (왼쪽 풀밭)
    { const rx = 102, ry = 170; shadow(L, rx + 2, ry + 1, 15, 3); ink(0.446);
      L.rect(rx - 11, ry - 16, 2, 17, WOOD[2]); L.rect(rx + 10, ry - 16, 2, 17, WOOD[2]); L.rect(rx - 13, ry - 18, 27, 2, WOOD[4]); L.rect(rx - 13, ry - 18, 27, 1, WOOD[6]);
      for (let k = 0; k < 4; k++) { const fx = rx - 7 + k * 5, c = k % 2 ? ROCK[4] : GLASS[1]; L.rect(fx, ry - 16, 1, 2, WALL[3]); L.rect(fx - 1, ry - 14, 3, 6, c); L.put(fx - 2, ry - 8, c); L.put(fx + 2, ry - 8, c); L.put(fx, ry - 13, WOOD[0]); } }
    // 모닥불과 통나무 의자 (왼쪽 아래)
    { const fx = 140, fy = 190; shadow(L, fx - 4, fy + 1, 18, 3); ink(0.444);
      for (let a = 0; a < 8; a++) { const x = Math.round(fx + Math.cos(a * Math.PI / 4) * 6), y = Math.round(fy + Math.sin(a * Math.PI / 4) * 3); L.rect(x - 1, y - 1, 3, 2, ROCK[a % 2 ? 3 : 5]); }
      L.rect(fx - 4, fy - 1, 8, 2, WOOD[1]); L.rect(fx - 3, fy - 2, 6, 1, WOOD[2]); L.rect(fx - 3, fy - 5, 6, 4, RED[2]); L.rect(fx - 2, fy - 7, 4, 2, RED[3]); L.rect(fx - 1, fy - 9, 2, 2, RED[4]); L.rect(fx - 1, fy - 5, 2, 3, PETAL[2]);
      L.rect(fx - 22, fy - 4, 11, 4, WOOD[3]); L.rect(fx - 22, fy - 4, 11, 1, WOOD[5]); L.rect(fx - 22, fy - 4, 2, 4, WOOD[5]); L.put(fx - 21, fy - 3, WOOD[1]); L.rect(fx - 22, fy, 11, 1, WOOD[1]); }
    // 부두 어귀: 쌓인 상자 · 어장 팻말 · 통
    const crate = (x, y) => { ink(0.444); L.rect(x, y - 7, 9, 8, WOOD[3]); L.rect(x, y - 7, 9, 1, WOOD[5]); L.rect(x, y - 7, 1, 8, WOOD[1]); L.rect(x + 8, y - 7, 1, 8, WOOD[1]); L.rect(x, y, 9, 1, WOOD[1]); L.rect(x + 1, y - 4, 7, 1, WOOD[2]); };
    shadow(L, 227, 107, 12, 3); crate(218, 106); crate(227, 106); ink(0.4435); crate(222, 99); L.rect(223, 91, 7, 2, GLASS[1]); L.rect(224, 90, 2, 1, ROCK[5]);
    { const sx = 268, sy = 105; ink(0.444); L.rect(sx, sy - 12, 2, 13, WOOD[2]); L.rect(sx - 6, sy - 15, 14, 8, WOOD[4]); L.rect(sx - 6, sy - 15, 14, 1, WOOD[6]); L.rect(sx - 6, sy - 8, 14, 1, WOOD[1]); L.rect(sx - 3, sy - 13, 6, 3, GLASS[1]); L.rect(sx + 3, sy - 14, 2, 5, GLASS[1]); L.put(sx - 2, sy - 13, PETAL[0]); }
    { const bx = 281, by = 106; ink(0.445); L.rect(bx - 3, by - 8, 7, 9, WOOD[3]); L.rect(bx - 3, by - 6, 7, 1, ROCK[2]); L.rect(bx - 3, by - 2, 7, 1, ROCK[2]); L.rect(bx - 2, by - 9, 5, 1, WOOD[5]); }
    // 엮은 바구니 더미 (오른쪽 아래)
    for (const [bx, by] of [[340, 199], [349, 200], [344, 194]]) { ink(by < 197 ? 0.4435 : 0.444); L.rect(bx - 4, by - 5, 8, 6, WOOD[4]); for (let x = 0; x < 8; x += 2) L.rect(bx - 4 + x, by - 5, 1, 6, WOOD[2]); L.rect(bx - 4, by - 5, 8, 1, WOOD[6]); L.rect(bx - 4, by, 8, 1, WOOD[1]); }
    // 부두 말뚝 위 갈매기
    for (const [gx, gy] of [[257, 105], [238, 127]]) { ink(0.4955); L.rect(gx - 2, gy - 3, 5, 3, WALL[6]); L.rect(gx - 2, gy - 3, 3, 1, ROCK[4]); L.rect(gx + 2, gy - 5, 2, 2, WALL[6]); L.put(gx + 4, gy - 4, PETAL[2]); L.put(gx - 3, gy - 2, ROCK[3]); L.put(gx, gy, RED[2]); }
  } },
  { name: 'bridge', paint(ctx) { // 농장에서 건너오는 줄다리
    const L = ctx.layers[play], sag = (x) => Math.round(7 * Math.sin(Math.PI * Math.min(1, (x + 30) / 96)));
    for (let x = 0; x < 67; x++) { const y = 130 + sag(x); L.brush({ z: 0.5, occ: 0, nx: 0, ny: -0.5 }); if (x % 5 !== 4) { L.rect(x, y, 1, 8, WOOD[4 + ((x / 5 | 0) % 2)]); L.put(x, y, WOOD[6]); L.brush({ ny: 0.4 }).rect(x, y + 8, 1, 2, WOOD[1]); }
      const r = 118 + Math.round(9 * Math.sin(Math.PI * ((x + 16) % 33) / 33)); L.brush({ z: 0.49, occ: 0, nx: 0, ny: -0.3 }); L.rect(x, r, 1, 2, WALL[4]); L.rect(x, r + 15, 1, 2, WALL[4]); if (x % 8 === 0) { L.rect(x, r, 1, y - r, WALL[3]); } }
    for (const px of [16, 49, 65]) for (const dy of [0, 12]) { L.brush({ z: 0.485, occ: 0, nx: 0, ny: 0 }); L.rect(px, 115 + dy, 4, 20, WOOD[3]); L.rect(px, 115 + dy, 4, 2, WOOD[6]); L.rect(px + 3, 117 + dy, 1, 18, WOOD[1]); }
  } },
  { name: 'near', paint(ctx) { // clouds drifting across the island's foot: they hide the cliff's lower edge
    const L = ctx.layers[play];
    K?.flush();
    bakeOcclusion(L, { reach: 2, contact: 0.6, crevice: 0.4 });
    const seed = ctx.seed;
    for (let i = 0; i < 170; i++) { const x = Math.round(34 + hash2(i, 1, seed) * 412), y = Math.round(90 + hash2(i, 2, seed) * 112); if (Math.abs(x - CX) > rim(y) - 8 || Math.hypot(x - 248, (y - 154) * 2.9) < 140) continue; i % 5 ? tuft(L, x, y, 0.53) : flower(L, x, y, PETAL[i % 3], 0.53); }
    for (const [x, y, rx, ry, k] of [[-4, 262, 46, 24, 1], [70, 272, 44, 20, 2], [128, 266, 34, 16, 3], [196, 276, 52, 20, 4], [262, 268, 30, 15, 5], [318, 276, 50, 22, 6], [384, 264, 40, 19, 7], [446, 268, 46, 27, 8], [488, 250, 24, 18, 9]])
      crownMass(L.brush({ z: 0.3 - k * 0.004, occ: 0, mat: 0 }), { surface: true, x, y, rx, ry, ramp: CLOUD, body: 1, clumps: 5, shade: 0.3, lit: 0.35, seed: k });
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
