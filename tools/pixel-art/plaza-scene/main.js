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
    for (const [x, y, h, s] of [[150, 77, 34, 1], [163, 74, 26, 2], [296, 73, 28, 3], [310, 76, 38, 4], [330, 78, 30, 5], [96, 104, 30, 6], [386, 104, 34, 7], [404, 130, 30, 8], [398, 186, 28, 9]]) cypress(L, x, y, h, s);
    rock(L, 120, 92, 8, 7, 1); rock(L, 356, 86, 10, 8, 2); rock(L, 408, 158, 9, 8, 3); rock(L, 106, 199, 11, 8, 5); rock(L, 366, 203, 10, 7, 6);
    for (const [x, y, r, s] of [[176, 80, 7, 1], [276, 80, 6, 2], [344, 84, 7, 3], [108, 110, 7, 4], [372, 94, 7, 5], [78, 160, 8, 6], [88, 184, 8, 7], [402, 146, 7, 8], [392, 200, 7, 9], [130, 206, 6, 10]]) bush(L, x, y, r, s);
    fence(L, [[70, 156], [72, 172], [80, 186], [94, 196]]); fence(L, [[410, 140], [412, 158], [406, 176], [394, 190], [378, 200]]);
    for (const [x, y] of [[384, 122]]) { L.brush({ z: 0.43, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 3, 3, 4, WALL[5]); L.rect(x - 3, y - 6, 7, 3, RED[2]); L.rect(x - 2, y - 7, 5, 1, RED[3]); L.rect(x - 2, y - 5, 2, 1, PETAL[0]); L.rect(x + 1, y - 6, 2, 1, PETAL[0]); }
    // vines over the lip
    for (let i = 0; i < 26; i++) { const x = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (x - CX) / 179, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (Math.abs(x - CX) > 170) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(x + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'paving', paint(ctx) { // 분수를 둘러싼 둥근 돌바닥
    const L = ctx.layers[play], cy = 156, r0 = 138;
    paintSurface(L, shapeEllipse(CX, cy, r0, r0 / 3), formFlat(), { ramp: PATH, body: 4, occ: 0 }, { z: 0.538 }); // 돌 이음매는 plaza.py 가 새긴다
    up(L, 0.537);
    // 밑돌: 앞쪽 테두리의 두께
    for (let x = CX - r0; x <= CX + r0; x++) { const y = Math.round(cy + Math.sqrt(Math.max(0, r0 * r0 - (x - CX) ** 2)) / 3); if (y > cy + 8) { L.rect(x, y, 1, 2, ROCK[3]); L.rect(x, y + 2, 1, 1, TURF[2]); } }
    const way = shapeEdge(shapePoly([226, 90, 254, 90, 256, 112, 224, 112]), { kind: 'wobble', amp: 1, cell: 7, seed: 3 });
    paintSurface(L, way, formPlane({ origin: [CX, 112], pitch: 45 }), { ramp: PATH, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.3, seed: 2 }) }, { z: 0.539 });
    for (let i = 0; i < 34; i++) { const a = hash2(i, 1, 9) * Math.PI * 2, r = 134 + hash2(i, 2, 9) * 8; tuft(L, Math.round(CX + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r / 3), 0.53); }
  } },
  { name: 'props', paint(ctx) {
    const L = ctx.layers[play], ink = (z = 0.43) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    const dark = (x, y, rx, ry) => paintSurface(L, shapeEllipse(x, y, rx, ry), formFlat(), { ramp: PATH, body: 2, occ: 0 }, { z: 0.535 });
    const IRON = [WOOD[0], ROCK[1], ROCK[3]];
    function lamp(x, y) { dark(x + 2, y, 6, 2); ink(); L.rect(x - 3, y - 2, 7, 3, IRON[0]); L.rect(x - 2, y - 3, 5, 1, IRON[1]); L.rect(x - 1, y - 25, 3, 22, IRON[0]); L.rect(x - 1, y - 25, 1, 22, IRON[2]); L.rect(x - 2, y - 13, 5, 1, IRON[1]);
      L.rect(x - 3, y - 27, 7, 2, IRON[1]); L.rect(x - 3, y - 34, 7, 7, IRON[0]); L.rect(x - 2, y - 33, 5, 5, PETAL[2]); L.rect(x - 1, y - 32, 2, 3, PETAL[0]); L.rect(x - 4, y - 35, 9, 1, IRON[0]); L.rect(x - 2, y - 37, 5, 2, IRON[1]); L.rect(x, y - 39, 1, 2, IRON[0]);
      for (const s of [-1, 1]) { const hx = x + s * 6; L.rect(Math.min(x, hx), y - 22, 7, 1, IRON[0]); crownMass(L.brush({ z: 0.425, occ: 0 }), { x: hx, y: y - 18, rx: 4, ry: 3, ramp: LEAF, body: 5, clumps: 3, gaps: 0, marks: 0.1, seed: x + s }); ink(0.42); L.rect(hx - 2, y - 19, 2, 2, RED[3]); L.rect(hx + 1, y - 18, 2, 2, PETAL[1]); L.rect(hx, y - 20, 1, 1, PETAL[3]); ink(); } }
    function stall(x, y, cloth, goods) { dark(x + 2, y + 1, 20, 4); ink(0.438); for (const dx of [-17, 16]) { L.rect(x + dx, y - 27, 2, 28, WOOD[3]); L.rect(x + dx, y - 27, 1, 28, WOOD[5]); }
      L.rect(x - 15, y - 18, 31, 10, WOOD[0]); // 안쪽 그늘
      L.rect(x - 18, y - 9, 37, 10, WOOD[2]); for (let i = 0; i < 37; i += 6) { L.rect(x - 18 + i, y - 8, 5, 8, WOOD[4]); L.rect(x - 18 + i, y - 8, 5, 1, WOOD[5]); } L.rect(x - 19, y - 11, 39, 2, WOOD[6]); L.rect(x - 19, y - 9, 39, 1, WOOD[1]);
      goods.forEach((g, i) => { const gx = x - 17 + i * 12; L.rect(gx, y - 14, 11, 4, WOOD[3]); L.rect(gx, y - 14, 11, 1, WOOD[5]); for (let k = 0; k < 5; k++) { L.rect(gx + (k % 3) * 3 + 1 + (k > 2 ? 1 : 0), y - 17 - (k > 2 ? 2 : 0), 3, 3, g[0]); L.rect(gx + (k % 3) * 3 + 1 + (k > 2 ? 1 : 0), y - 17 - (k > 2 ? 2 : 0), 2, 1, g[1]); } });
      for (let i = 0; i < 8; i++) for (let j = 0; j < 11; j++) { const w = 5, sx = x - 20 + i * w + Math.round((3.5 - i) * (1 - j / 10) * 0.9); L.rect(sx, y - 35 + j, w, 1, (i % 2 ? cloth : [WALL[4], WALL[5], WALL[6]])[j < 3 ? 2 : j < 9 ? 1 : 0]); } for (let i = 0; i < 8; i++) L.rect(x - 19 + i * 5, y - 24, 3, 2, i % 2 ? cloth[0] : WALL[4]); }
    function barrel(x, y) { dark(x + 1, y, 6, 2); paintSurface(L, shapeRect(x - 4, y - 11, 9, 12), formRound({ of: 'cylinder', box: [x - 4, y - 11, 9, 12], bands: 3 }), { ramp: WOOD, body: 4, occ: 0 }, { z: 0.436 }); ink(); L.rect(x - 4, y - 9, 9, 1, IRON[1]); L.rect(x - 4, y - 3, 9, 1, IRON[1]); L.rect(x - 3, y - 12, 7, 2, WOOD[1]); L.rect(x - 4, y - 11, 9, 1, WOOD[6]); }
    function crate(x, y, c) { dark(x + 5, y, 7, 2); ink(); L.rect(x, y - 8, 11, 9, WOOD[1]); L.rect(x + 1, y - 7, 9, 3, WOOD[5]); L.rect(x + 1, y - 3, 9, 3, WOOD[4]); for (let i = 0; i < 3; i++) { L.rect(x + 1 + i * 3, y - 10, 3, 3, c[0]); L.rect(x + 1 + i * 3, y - 10, 2, 1, c[1]); } }
    lamp(206, 194); lamp(274, 194);
    // 노점 기둥 위 삼각 깃발
    for (const [px, c] of [[149, RED], [183, 0x58a8b8], [297, PETAL[3]], [331, RED]]) { ink(0.437); L.rect(px, 163, 1, 7, WOOD[1]); const col = Array.isArray(c) ? c[2] : c; for (let k = 0; k < 4; k++) L.rect(px + 1, 163 + k, 5 - k - (k >> 1), 1, col); }
    // 문장 깃발을 단 높은 장대 (회관 양옆)
    if (K) { K.banner(L, 176, 108); K.banner(L, 300, 108); }
    for (const [px, flip] of (K ? [] : [[176, 1], [304, -1]])) { dark(px + 2, 131, 5, 2); ink(0.46); L.rect(px - 1, 82, 3, 50, WOOD[1]); L.rect(px - 1, 82, 1, 50, WOOD[4]); L.rect(px - 2, 79, 5, 3, PETAL[3]); L.rect(px - 3, 129, 7, 3, ROCK[3]);
      for (let j = 0; j < 22; j++) { const w = 13 - (j > 16 ? Math.abs(19 - j) * 0 : 0), cut = j > 16 ? (j - 16) * 2 : 0; for (let i = 0; i < w; i++) { if (i > w - 1 - cut && j > 16 && i > 4 && i < w - 4 + (j - 16)) continue; const xx = px + flip * (2 + i), wave = Math.round(Math.sin(i * 0.5) * 1); L.rect(xx, 84 + j + wave, 1, 1, j < 2 ? RED[1] : (i > 3 && i < 9 && j > 5 && j < 13) ? (i === 6 || j === 9 ? PETAL[2] : PETAL[3]) : RED[2 + ((i + j) % 7 === 0 ? 1 : 0)]); } } }
    // 짐마차와 건초
    { const cx = 404, cy = 116; dark(cx, cy + 1, 16, 3); ink(0.44); L.rect(cx - 14, cy - 12, 26, 3, WOOD[1]); L.rect(cx - 14, cy - 12, 26, 1, WOOD[5]); L.rect(cx - 13, cy - 15, 24, 3, WOOD[3]); paintSurface(L, shapeBlob(cx - 1, cy - 18, 12, 6, { amp: 0.15, seed: 3 }), formRound({ of: 'sphere', box: [cx - 13, cy - 24, 24, 12], bands: 3 }), { ramp: PATH, body: 5, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [5, 2], amount: 0.4, seed: 2 }) }, { z: 0.438 });
      ink(0.43); for (const wx of [cx - 9, cx + 7]) { for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; L.rect(Math.round(wx + Math.cos(t) * 4.5), Math.round(cy - 4 + Math.sin(t) * 4.5), 1, 1, WOOD[1]); } L.rect(wx - 3, cy - 4, 7, 1, WOOD[3]); L.rect(wx, cy - 7, 1, 7, WOOD[3]); L.rect(wx, cy - 4, 1, 1, ROCK[2]); } L.rect(cx + 12, cy - 11, 9, 1, WOOD[2]); }
    // 장작 더미 · 자루 · 항아리
    ink(0.44); for (const [sx, sy, c] of [[354, 184, PATH]]) { L.rect(sx, sy - 7, 7, 8, c[2]); L.rect(sx + 1, sy - 8, 5, 1, c[4]); L.rect(sx + 1, sy - 6, 2, 5, c[4]); L.rect(sx + 2, sy - 9, 3, 1, WOOD[1]); }
    // 우물 (왼쪽 위 길 끝)
    if (K) K.well(L, 138, 98);
    else { const wx = 138, wy = 97; dark(wx + 2, wy + 1, 12, 3); ink(0.437);
      L.rect(wx - 9, wy - 9, 18, 10, ROCK[2]); for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) L.rect(wx - 8 + k * 4 + (i % 2) * 2, wy - 8 + i * 3, 3, 2, ROCK[(i + k) % 2 ? 4 : 5]);
      L.rect(wx - 10, wy - 11, 20, 2, ROCK[6]); L.rect(wx - 7, wy - 11, 14, 1, WATER[0]); L.rect(wx - 6, wy - 11, 4, 1, WATER[1]);
      for (const px of [wx - 9, wx + 8]) { L.rect(px, wy - 25, 2, 15, WOOD[2]); L.rect(px, wy - 25, 1, 15, WOOD[4]); }
      L.rect(wx - 8, wy - 22, 16, 1, WOOD[1]); L.rect(wx - 1, wy - 21, 1, 5, WALL[3]); L.rect(wx - 3, wy - 16, 5, 4, WOOD[3]); L.rect(wx - 3, wy - 16, 5, 1, WOOD[5]); L.rect(wx - 3, wy - 14, 5, 1, ROCK[2]);
      for (let j = 0; j < 7; j++) L.rect(wx - 12 + j, wy - 26 - j, 25 - j * 2, 1, j === 6 ? ROOF[5] : j % 2 ? ROOF[3] : ROOF[4]); L.rect(wx - 12, wy - 26, 25, 1, ROOF[1]); }
    // 벤치와 꽃 화분 (앞 왼쪽 풀밭)
    { const bx = 120, by = 187; dark(bx + 2, by + 1, 11, 2); ink(0.437);
      for (const lx of [bx - 8, bx + 7]) { L.rect(lx, by - 5, 2, 6, WOOD[1]); L.rect(lx, by - 13, 2, 8, WOOD[2]); }
      L.rect(bx - 10, by - 6, 21, 3, WOOD[4]); L.rect(bx - 10, by - 6, 21, 1, WOOD[6]); L.rect(bx - 10, by - 4, 21, 1, WOOD[2]);
      L.rect(bx - 9, by - 13, 19, 2, WOOD[4]); L.rect(bx - 9, by - 13, 19, 1, WOOD[5]); L.rect(bx - 9, by - 10, 19, 1, WOOD[3]);
      dark(bx + 18, by + 1, 5, 2); L.rect(bx + 14, by - 5, 8, 6, ROOF[2]); L.rect(bx + 14, by - 5, 8, 1, ROOF[4]); L.rect(bx + 15, by, 6, 1, ROOF[1]);
      crownMass(L.brush({ z: 0.433, occ: 0 }), { x: bx + 18, y: by - 7, rx: 5, ry: 3, ramp: LEAF, body: 5, clumps: 3, gaps: 0, marks: 0.1, seed: 11 }); ink(0.43); L.rect(bx + 15, by - 9, 2, 2, RED[3]); L.rect(bx + 19, by - 10, 2, 2, PETAL[2]); L.rect(bx + 17, by - 8, 2, 2, PETAL[1]); }
    stall(166, 204, [0x3c7c94, 0x58a8b8, 0x84ccd0], [[RED[2], RED[4]], [PETAL[3], PETAL[2]], [LEAF[5], LEAF[7]]]); stall(314, 204, [LEAF[3], LEAF[5], LEAF[6]], [[PETAL[1], PETAL[0]], [RED[2], RED[4]], [0xf08030, PETAL[3]]]);
    barrel(141, 201); crate(337, 201, [RED[2], RED[4]]);
    // 나무 사이에 건 깃발 줄
    ink(0.45); for (const [x0, y0, x1, y1] of [[163, 58, 210, 62], [270, 62, 296, 56], [330, 60, 386, 84], [96, 86, 150, 54]]) { const n = x1 - x0; for (let i = 0; i <= n; i++) { const t = i / n, y = Math.round(y0 + (y1 - y0) * t + 8 * Math.sin(Math.PI * t)); L.rect(x0 + i, y, 1, 1, WOOD[1]); if (i % 7 === 3) for (let k = 0; k < 4; k++) L.rect(x0 + i - 2 + (k >> 1) + (k > 2 ? 0 : 0), y + 1 + k, 5 - k - (k >> 1), 1, [RED[2], PETAL[3], 0x58a8b8, PETAL[1]][(i / 7 | 0) % 4]); } }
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
    for (let i = 0; i < 170; i++) { const x = Math.round(34 + hash2(i, 1, seed) * 412), y = Math.round(90 + hash2(i, 2, seed) * 112); if (Math.abs(x - CX) > rim(y) - 8 || Math.hypot(x - CX, (y - 156) * 3) < 146) continue; i % 5 ? tuft(L, x, y, 0.53) : flower(L, x, y, PETAL[i % 3], 0.53); }
    for (const [x, y, rx, ry, k] of [[-4, 262, 46, 24, 1], [70, 272, 44, 20, 2], [128, 266, 34, 16, 3], [196, 276, 52, 20, 4], [262, 268, 30, 15, 5], [318, 276, 50, 22, 6], [384, 264, 40, 19, 7], [446, 268, 46, 27, 8], [488, 250, 24, 18, 9]])
      crownMass(L.brush({ z: 0.3 - k * 0.004, occ: 0, mat: 0 }), { surface: true, x, y, rx, ry, ramp: CLOUD, body: 1, clumps: 5, shade: 0.3, lit: 0.35, seed: k });
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
