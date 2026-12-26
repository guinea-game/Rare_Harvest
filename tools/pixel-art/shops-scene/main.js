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
registerPalette('farm', buildPalette({ ramps: [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ROOF.slice(1, 7), WALL.slice(1, 6), WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK] }));

const CX = 240, TOP = 62, BOT = 208;
// island outline: a wide superellipse, flat along the front
const rim = (y) => { const v = (y - 139) / 72; return Math.abs(v) >= 1 ? 0 : 214 * Math.pow(1 - Math.abs(v) ** 2.6, 1 / 2.6); };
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
  else { for (const [dx, bw, bh] of [[-16, 7, 17], [10, 7, 18], [-9, 18, 13], [-4, 8, 28]]) { put(x + dx, y - bh, bw, bh, WALL, 4); const cx = x + dx + bw / 2; if (bw < 15) paintSurface(L, shapePoly([x + dx - 1, y - bh, cx, y - bh - bw * 1.2, x + dx + bw + 1, y - bh]), formFlat(), { ramp: ROOF, body: 4, occ: 0 }, { z: 0.682 }); L.brush({ z: 0.68, occ: 0 }).rect(Math.round(cx) - 1, y - bh + 4, 2, 4, GLASS[0]); } }
  bush(Object.assign(L), x - w * 0.8, y + 2, 5, seed, false);
}

const STONE = rampFrom([0x5c5470, 0x948a98, 0xccc0b4, 0xf4e8d0, 0xfffaf0], 8);
const SLATE = rampFrom([0x34344c, 0x5c6078, 0x8c90a0, 0xbcbcc0, 0xd8d4cc], 8);
const BLUE = rampFrom([0x1c2450, 0x2c4080, 0x3c5894, 0x4c6ca0], 6);
const PLUM = rampFrom([0x34184c, 0x54307c, 0x7848a0, 0x9868b8], 6);
const GOLD = rampFrom([0x8a5a1c, 0xd89c30, 0xffd860, 0xfff4b8], 5);
// ?theme=hanok 등: 같은 간판 자리에 테마 건물 (kits/kit.js). 분수는 물줄기 그림 때문에 그대로.
const K = THEMED ? makeKit({ TURF, LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS, WALL }, (L, x, y, rx, ry) => paintSurface(L, shapeEllipse(x, y, rx, ry), formFlat(), { ramp: TURF, body: 2, pattern: null }, { z: 0.535 }), (x, y) => KEEP(x, y)) : null;
const KR = K?.ramps();
registerPalette('farm', buildPalette({ ramps: [[0x70bcf3], ...(K ? KR.flat : []), RED, PETAL, GLASS, WATER, STONE, SLATE, BLUE, PLUM, GOLD, ROOF, WALL, WOOD, LEAF, ...mixRamps([LEAF.slice(1, 8), ROOF.slice(1, 7), WALL.slice(1, 6), WOOD.slice(0, 6), ...(K ? KR.lit : []), STONE.slice(1, 7), SLATE.slice(1, 7), BLUE, PLUM], [SUN], mix)] }));
const ink = (L, z) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
/** 떠 있는 바위: 층층이 좁아지는 몸, 매달린 조각, 늘어진 풀, 위는 둥근 풀밭. (x, y) 풀밭 한가운데, w 반폭. */
function base(L, x, y, w, depth, seed) {
  const pts = [], N = 22;
  for (let i = 0; i <= N; i++) { const u = i / N, a = u * 2 - 1; pts.push(x + a * w, y + depth * Math.pow(Math.max(0, 1 - Math.abs(a + 0.12 * Math.sin(seed))), 0.75) * (0.72 + 0.28 * hash2(i, 1, seed)) + 3); }
  const s = shapeEdge(shapePoly([...pts, x + w, y, x - w, y]), { kind: 'chip', amp: 2, cell: 5, seed });
  paintSurface(L, s, formRidged(formRelief({ shape: s, round: 6, bumps: [[0.07, 3], [0.18, 1.2]], facets: 5, seed }), { along: 'u', period: 9, profile: 'round', jitter: 0.5, seed }), { ramp: ROCK, body: 4, occ: 0, wear: 0.3, pattern: patternSum(patternOf('cells', { cell: 8, cracks: 0.3, seed }), patternOf('streaks', { along: 'v', cell: [10, 3], amount: 0.25, seed })) }, { z: 0.56 });
  for (const [dx, dy, r] of [[-w * 0.5, depth * 0.86, 4], [w * 0.42, depth * 1.02, 3], [w * 0.05, depth * 1.2, 3]]) { const b = shapeBlob(x + dx, y + dy, r, r * 0.9, { amp: 0.2, seed: seed + dx }); paintSurface(L, b, formRelief({ shape: b, round: 3, seed }), { ramp: ROCK, body: 4, occ: 0 }, { z: 0.565 }); }
  const lip = shapeEdge(shapeEllipse(x, y + 3, w + 2, w * 0.2 + 3), { kind: 'scallop', amp: 3, cell: 6, sides: 'bottom', seed });
  paintSurface(L, lip, formFlat(), { ramp: TURF, body: 2, occ: 0 }, { z: 0.552 });
  paintSurface(L, shapeEdge(shapeEllipse(x, y, w + 1, w * 0.2 + 1), { kind: 'scallop', amp: 1, cell: 5, seed }), formPlane({ origin: [x, y + w * 0.2], pitch: 45 }), { ramp: TURF, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.25, seed }) }, { z: 0.545 });
  for (let i = 0; i < w / 4; i++) { const vx = Math.round(x - w * 0.8 + hash2(i, 3, seed) * w * 1.6), vy = Math.round(y + w * 0.2 * Math.sqrt(Math.max(0, 1 - ((vx - x) / w) ** 2)) + 3), n = 3 + Math.round(hash2(i, 4, seed) * 7); for (let j = 0; j < n; j++) { L.brush({ z: 0.54, occ: 0, nx: -0.2, ny: -0.1 }); L.rect(vx + Math.round(Math.sin(j * 0.8 + i)), vy + j, j < n - 2 ? 2 : 1, 1, LEAF[4 + (j >> 1) % 2]); } }
}
/** 둥근 돌탑: 돌쌓기 몸, 흉벽, 고깔 지붕, 깃발, 빛나는 창. y 는 밑동. */
function tower(L, x, y, r, h, cone, z, roof = ROOF, flag = true, seed = 1, body = 5) {
  paintSurface(L, shapeOp(shapeRect(x - r, y - h, r * 2 + 1, h), shapeEllipse(x + 0.5, y - 1, r + 0.5, 3), 'or'), formRound({ of: 'cylinder', box: [x - r, y - h, r * 2 + 1, h + 2], bands: 4, light: [-1, -0.2] }), { ramp: STONE, body, occ: 0, pattern: patternOf('courses', { cell: 3, seed }) }, { z });
  paintSurface(L, shapeRect(x - r - 1, y - h - 3, r * 2 + 3, 4), formRound({ of: 'cylinder', box: [x - r - 1, y - h - 3, r * 2 + 3, 4], bands: 4, light: [-1, -0.2] }), { ramp: STONE, body: 6, occ: 0 }, { z: z - 0.004 });
  ink(L, z - 0.006); L.rect(x - r - 1, y - h + 1, r * 2 + 3, 1, STONE[1]);
  const top = y - h - 3, wide = r + 3;
  paintSurface(L, shapePoly([x - wide, top, x + 0.5, top - cone, x + wide + 1, top]), formRound({ of: 'cone', box: [x - wide, top - cone, wide * 2 + 1, cone], bands: 4, light: [-1, -0.4] }), { ramp: roof, body: 4, occ: 0, pattern: patternOf('scales', { cell: 3, seed }) }, { z: z - 0.008 });
  ink(L, z - 0.01); L.rect(x - wide, top, wide * 2 + 1, 1, roof[1]);
  if (flag) { L.rect(x, top - cone - 7, 1, 8, WOOD[2]); L.rect(x + 1, top - cone - 7, 6, 2, RED[3]); L.rect(x + 1, top - cone - 5, 4, 2, RED[2]); }
  for (let k = 0; k < Math.floor(h / 14); k++) { const wy = y - h + 4 + k * 12; L.rect(x - 1, wy, 3, 6, STONE[0]); L.rect(x, wy + 1, 1, 4, PETAL[2]); }
}
function wall(L, x, y, w, h, z, seed, body = 5) {
  paintSurface(L, shapeRect(x, y - h, w, h), formFlat(), { ramp: STONE, body, occ: 0, pattern: patternOf('courses', { cell: 3, seed }) }, { z });
  ink(L, z - 0.003);
  for (let i = 0; i < w; i += 5) { L.rect(x + i, y - h - 3, 3, 3, STONE[5]); L.rect(x + i, y - h - 3, 3, 1, STONE[7]); L.rect(x + i + 2, y - h - 2, 1, 2, STONE[3]); }
  L.rect(x, y - h, w, 1, STONE[6]); L.rect(x, y - h + 1, w, 1, STONE[3]); L.rect(x, y - 1, w, 1, STONE[2]);
}
const pine = (L, x, y, h, s) => { const w = h * 0.2, sh = shapeEdge(shapePoly([x, y - h, x + w, y - h * 0.3, x + w * 0.7, y, x - w * 0.7, y, x - w, y - h * 0.3]), { kind: 'wobble', amp: 1, cell: 3, seed: s }); paintSurface(L, sh, formRound({ of: 'cylinder', box: [x - w, y - h, w * 2, h], bands: 3, light: [-1, -0.6], tilt: [0.7, -0.4] }), { ramp: PINE, body: 4, occ: 0, pattern: patternOf('clumps', { cell: 3, seed: s }) }, { z: 0.44 }); };
const tree = (L, x, y, r, s) => { ink(L, 0.45); L.rect(x - 1, y - 6, 3, 7, WOOD[2]); L.rect(x - 1, y - 6, 1, 7, WOOD[4]); crownMass(L.brush({ z: 0.44, occ: 0 }), { x, y: y - 6 - r * 0.7, rx: r, ry: r * 0.85, ramp: LEAF, body: 5, clumps: 4, gaps: 0, marks: 0.16, seed: s }); };

const box = (L, x, y, w, h, ramp, body, pat, z) => paintSurface(L, shapeRect(x, y, w, h), formFlat(), { ramp, body, occ: 0, pattern: pat ?? null }, { z });
const courses = (cell, seed) => patternOf('courses', { cell, seed });
/** 처마가 넓은 기와지붕. (x0, x1) 처마, (t0, t1) 용마루. */
function roofOf(L, x0, x1, y1, t0, t1, y0, ramp, seed, z = 0.46) {
  paintSurface(L, shapeEdge(shapePoly([x0, y1, t0, y0, t1, y0, x1, y1]), { kind: 'scallop', amp: 1, cell: 4, sides: 'bottom', seed }), formPlane({ origin: [x0, y1], pitch: 40 }), { ramp, body: 4, occ: 0, pattern: patternOf('scales', { cell: 4, seed }) }, { z });
  ink(L, z - 0.004); L.rect(t0 - 1, y0 - 1, t1 - t0 + 2, 2, ramp[5]); L.rect(t0 - 1, y0 + 1, t1 - t0 + 2, 1, ramp[1]);
  for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), a = Math.round(t0 + (x0 - t0) * t), b = Math.round(t1 + (x1 - t1) * t); L.rect(a, y, 2, 1, ramp[5]); L.rect(b - 2, y, 2, 1, ramp[1]); }
  L.rect(x0, y1, x1 - x0, 2, WOOD[1]); L.rect(x0, y1, x1 - x0, 1, WOOD[4]);
}
/** 글씨가 얹히는 간판: 나무 테에 밝은 판, 위쪽 쇠사슬. */
function sign(L, x, y, w, h) { ink(L, 0.4); L.rect(x - 2, y - 2, w + 4, h + 4, WOOD[0]); L.rect(x - 1, y - 1, w + 2, h + 2, WOOD[4]); L.rect(x - 1, y - 1, w + 2, 1, WOOD[6]); L.rect(x, y, w, h, WALL[6]); L.rect(x, y + h - 1, w, 1, WALL[4]); for (const [a, b] of [[x - 1, y - 1], [x + w, y - 1], [x - 1, y + h], [x + w, y + h]]) L.rect(a, b, 1, 1, GOLD[3]); }
function pane(L, x, y, w, h, z = 0.45) { ink(L, z); L.rect(x - 2, y - 2, w + 4, h + 4, WOOD[1]); L.rect(x - 1, y - 1, w + 2, h + 2, WOOD[4]); L.rect(x, y, w, h, GLASS[2]); for (let i = 0; i < h; i++) L.rect(x + Math.max(0, w - 4 - i), y + i, 2, 1, GLASS[3]); L.rect(x, y, w, 1, GLASS[1]); L.rect(x + (w >> 1), y, 1, h, WOOD[3]); L.rect(x - 2, y + h + 1, w + 4, 2, WOOD[5]); }
function lantern(L, x, y) { ink(L, 0.42); L.rect(x - 1, y - 2, 4, 1, WOOD[0]); L.rect(x - 1, y - 1, 4, 6, WOOD[0]); L.rect(x, y, 2, 4, PETAL[2]); L.rect(x, y, 1, 2, PETAL[0]); }
function pile(L, x, y, c) { for (const [a, b] of [[0, 0], [3, 0], [6, 0], [1, -2], [5, -2], [3, -4]]) { L.rect(x + a, y + b - 2, 3, 3, c[0]); L.rect(x + a, y + b - 2, 2, 1, c[1]); L.rect(x + a + 2, y + b, 1, 1, c[2]); } }

const STAGES = [
  { name: 'air', paint(ctx) { KEEP = (x, y) => ctx.keep(x, y); ctx.layers.sky.brush({ z: 1, occ: 0 }).rect(0, 0, W, H, 0x70bcf3); } },
  { name: 'shop', paint(ctx) {
    const L = ctx.layers[play], x = 60, y = 130;
    if (K) {
      // 테마 점포: 기와 네 칸 (가운데 둘은 문), 지붕 위 간판 (같은 자리), 문 앞 좌판 · 광주리 · 항아리.
      K.house(L, { x: x - 32, b: y - 3, w: 64, h: 26, rh: 24, bays: 4, doors: [1, 2], base: 3, porch: false, z: 0.49 });
      sign(L, x - 20, y - 55, 40, 13);
      ink(L, 0.42); L.rect(x + 13, y - 8, 24, 10, WOOD[1]); L.rect(x + 14, y - 7, 22, 3, WOOD[5]); L.rect(x + 14, y - 3, 22, 4, WOOD[4]); pile(L, x + 15, y - 10, [0xf08030, PETAL[3], RED[2]]); pile(L, x + 25, y - 10, [LEAF[4], LEAF[6], LEAF[2]]);
      K.jars(L, x - 30, y + 1, true); lantern(L, x - 34, y - 26);
      return;
    }
    box(L, x - 32, y - 36, 64, 33, WALL, 4, patternOf('marks', { amount: 0.3, seed: 2 }), 0.49);
    box(L, x - 33, y - 5, 66, 6, ROCK, 5, courses(3, 3), 0.485);
    ink(L, 0.482); L.rect(x - 32, y - 36, 64, 2, WOOD[1]); for (const dx of [-12, 10]) L.rect(x + dx, y - 36, 2, 31, WOOD[1]);
    ink(L, 0.48); for (const dx of [-33, 30]) { L.rect(x + dx, y - 36, 3, 31, WOOD[3]); L.rect(x + dx, y - 36, 1, 31, WOOD[5]); }
    box(L, x + 18, y - 72, 9, 16, ROCK, 4, courses(3, 5), 0.47); ink(L, 0.465); L.rect(x + 17, y - 73, 11, 3, ROCK[6]); L.rect(x + 17, y - 70, 11, 1, ROCK[2]);
    roofOf(L, x - 40, x + 40, y - 34, x - 29, x + 29, y - 63, ROOF, 4);
    sign(L, x - 20, y - 55, 40, 13);
    // 진열창, 문
    pane(L, x - 27, y - 20, 18, 11); ink(L, 0.445); pile(L, x - 26, y - 11, [RED[2], RED[4], RED[0]]); pile(L, x - 18, y - 11, [PETAL[3], PETAL[2], WOOD[4]]);
    ink(L, 0.45); L.rect(x - 5, y - 24, 14, 24, WOOD[0]); L.rect(x - 4, y - 23, 12, 23, WOOD[4]); for (const dx of [-1, 2, 5]) L.rect(x + dx, y - 23, 1, 23, WOOD[2]); L.rect(x - 4, y - 23, 1, 23, WOOD[6]); L.rect(x - 2, y - 20, 8, 8, WOOD[1]); L.rect(x - 1, y - 19, 6, 6, GLASS[2]); L.rect(x + 2, y - 19, 2, 3, GLASS[3]); L.rect(x + 5, y - 9, 2, 2, GOLD[3]); L.rect(x - 7, y, 18, 2, ROCK[6]); L.rect(x - 7, y + 1, 18, 1, ROCK[3]);
    pane(L, x + 15, y - 20, 12, 8);
    // 줄무늬 차양
    for (let i = 0; i < 12; i++) for (let j = 0; j < 11; j++) { const u = j / 10, xa = x - 34 + i * 5.67, sx = Math.round(x + (xa - x) * (1 + u * 0.12)), ex = Math.round(x + (xa + 5.67 - x) * (1 + u * 0.12)); ink(L, 0.435); L.rect(sx, y - 33 + j, ex - sx, 1, i % 2 ? RED[j < 2 ? 1 : j < 5 ? 3 : 2] : j < 2 ? WALL[3] : j < 7 ? WALL[6] : WALL[5]); if (j === 10) { L.rect(sx, y - 22, ex - sx, 1, i % 2 ? RED[1] : WALL[4]); L.rect(sx + 1, y - 21, ex - sx - 2, 1, i % 2 ? RED[1] : WALL[3]); } }
    // 문 앞 좌판과 씨앗 자루, 화분
    ink(L, 0.42); L.rect(x + 13, y - 8, 24, 10, WOOD[1]); L.rect(x + 14, y - 7, 22, 3, WOOD[5]); L.rect(x + 14, y - 3, 22, 4, WOOD[4]); L.rect(x + 13, y - 9, 24, 1, WOOD[6]); pile(L, x + 15, y - 10, [0xf08030, PETAL[3], ROOF[2]]); pile(L, x + 26, y - 10, [LEAF[5], LEAF[7], LEAF[2]]);
    for (const [dx, c] of [[-39, LEAF], [-28, RED]]) { paintSurface(L, shapeBlob(x + dx + 4, y - 3, 5, 5.5, { amp: 0.08, seed: dx }), formRound({ of: 'sphere', box: [x + dx - 1, y - 9, 10, 11], bands: 3 }), { ramp: WOOD, body: 5, occ: 0 }, { z: 0.42 }); ink(L, 0.415); L.rect(x + dx + 1, y - 10, 6, 2, WALL[4]); L.rect(x + dx + 2, y - 11, 4, 2, c[3]); L.rect(x + dx + 3, y - 4, 3, 3, c[3]); }
    lantern(L, x + 11, y - 18); for (let i = 0; i < 5; i++) { crownMass(L.brush({ z: 0.43, occ: 0 }), { x: x - 25 + i * 4, y: y - 5, rx: 3, ry: 2, ramp: LEAF, body: 5, clumps: 2, gaps: 0, marks: 0, seed: i }); ink(L, 0.425); L.rect(x - 26 + i * 4, y - 6, 2, 2, [RED[3], PETAL[1], PETAL[2]][i % 3]); }
  } },
  { name: 'forge', paint(ctx) {
    const L = ctx.layers[play], x = 170, y = 130;
    if (K) {
      // 테마 대장간: 초가 네 칸, 큰 흙 굴뚝, 지붕 위 간판 (같은 자리). 화덕 · 연장 걸이 · 모루는 아래 그대로.
      K.house(L, { x: x - 32, b: y, w: 64, h: 34, rh: 24, humble: true, bays: 4, doors: [], open: [0, 1], base: 0, porch: false, z: 0.49 });
      K.chimney(L, x + 22, y - 40, 22, 0.468);
      sign(L, x - 20, y - 54, 40, 13);
    } else {
    box(L, x - 32, y - 36, 64, 37, SLATE, 4, courses(5, 2), 0.49);
    ink(L, 0.485); for (let i = 0; i < 8; i++) { const o = i % 2 ? 4 : 6; L.rect(x - 33, y - 36 + i * 5, o, 4, SLATE[5]); L.rect(x - 33, y - 33 + i * 5, o, 1, SLATE[2]); L.rect(x + 33 - o, y - 36 + i * 5, o, 4, SLATE[4]); L.rect(x + 33 - o, y - 33 + i * 5, o, 1, SLATE[2]); }
    box(L, x + 15, y - 75, 13, 26, ROCK, 4, courses(3, 6), 0.47); ink(L, 0.465); L.rect(x + 13, y - 76, 17, 3, ROCK[6]); L.rect(x + 13, y - 73, 17, 1, ROCK[2]); L.rect(x + 17, y - 77, 9, 1, WOOD[0]); L.rect(x + 25, y - 72, 3, 22, ROCK[3]);
    roofOf(L, x - 40, x + 40, y - 34, x - 27, x + 27, y - 62, BLUE, 7);
    sign(L, x - 20, y - 54, 40, 13);
    }
    // 화덕 아치
    for (let j = 0; j < 27; j++) { const half = j < 8 ? Math.round(Math.sqrt(Math.max(0, 100 - (9 - j) ** 2)) * 1.1) : 11; ink(L, 0.45); L.rect(x - 16 - half - 2, y - 27 + j, half * 2 + 4, 1, (j >> 1) % 3 ? ROCK[5] : ROCK[3]); }
    for (let j = 0; j < 24; j++) { const half = j < 7 ? Math.round(Math.sqrt(Math.max(0, 81 - (8 - j) ** 2))) : 9; ink(L, 0.445); L.rect(x - 16 - half, y - 24 + j, half * 2, 1, j < 8 ? 0x2a1c2c : 0x40222c); }
    L.rect(x - 24, y - 2, 16, 3, SLATE[2]); L.rect(x - 24, y - 3, 16, 1, SLATE[5]);
    for (const [dx, h] of [[-23, 5], [-20, 9], [-17, 12], [-14, 10], [-11, 6]]) { L.rect(x + dx, y - 3 - h, 3, h, RED[2]); L.rect(x + dx, y - 3 - Math.round(h * 0.75), 3, Math.round(h * 0.75), 0xf08030); L.rect(x + dx + 1, y - 3 - Math.round(h * 0.5), 2, Math.round(h * 0.5), PETAL[3]); } L.rect(x - 18, y - 6, 5, 3, PETAL[2]);
    // 연장 걸이
    ink(L, 0.45); L.rect(x + 1, y - 29, 29, 15, WOOD[0]); box(L, x + 2, y - 28, 27, 13, WOOD, 4, patternOf('boards', { along: 'u', cell: 4, seed: 3 }), 0.445); ink(L, 0.44);
    const M = [SLATE[2], SLATE[5], SLATE[7]];
    L.rect(x + 6, y - 26, 1, 10, WOOD[1]); L.rect(x + 3, y - 27, 6, 3, M[0]); L.rect(x + 3, y - 27, 6, 1, M[2]); // 망치
    L.rect(x + 13, y - 26, 1, 10, WOOD[1]); L.rect(x + 11, y - 27, 5, 2, M[1]); L.rect(x + 11, y - 25, 2, 2, M[0]); // 괭이
    L.rect(x + 18, y - 20, 1, 5, WOOD[1]); for (const [a, b] of [[18, -21], [17, -22], [17, -23], [18, -24], [19, -25], [20, -26], [21, -26], [22, -25]]) L.rect(x + a, y + b, 2, 1, M[2]); // 낫
    L.rect(x + 26, y - 27, 1, 8, M[2]); L.rect(x + 25, y - 26, 1, 6, M[1]); L.rect(x + 24, y - 19, 4, 1, GOLD[2]); L.rect(x + 25, y - 18, 2, 3, WOOD[1]); // 칼
    // 모루, 물통, 장작
    paintSurface(L, shapeRect(x + 5, y - 5, 10, 7), formRound({ of: 'cylinder', box: [x + 5, y - 5, 10, 7], bands: 3 }), { ramp: WOOD, body: 3, occ: 0 }, { z: 0.425 }); ink(L, 0.42); L.rect(x + 7, y - 8, 6, 3, M[0]); L.rect(x + 2, y - 11, 15, 3, SLATE[3]); L.rect(x + 2, y - 11, 15, 1, M[2]); L.rect(x, y - 10, 3, 1, SLATE[3]); L.rect(x + 4, y - 8, 11, 1, SLATE[1]);
    paintSurface(L, shapeRect(x + 22, y - 11, 11, 13), formRound({ of: 'cylinder', box: [x + 22, y - 11, 11, 13], bands: 3 }), { ramp: WOOD, body: 4, occ: 0 }, { z: 0.425 }); ink(L, 0.42); L.rect(x + 22, y - 9, 11, 1, SLATE[2]); L.rect(x + 22, y - 2, 11, 1, SLATE[2]); L.rect(x + 23, y - 12, 9, 2, WATER[2]); L.rect(x + 24, y - 12, 3, 1, WATER[4]); L.rect(x + 22, y - 10, 11, 1, WOOD[6]);
    for (const [dx, dy] of [[-40, 0], [-36, 0], [-32, 0], [-38, -4], [-34, -4], [-36, -8]]) { L.rect(x + dx, y + dy - 3, 4, 4, WOOD[1]); L.rect(x + dx, y + dy - 3, 3, 3, WOOD[5]); L.rect(x + dx + 1, y + dy - 2, 1, 1, WOOD[2]); }
    lantern(L, x - 2, y - 22);
  } },
  { name: 'hall', paint(ctx) { // 길드 회관: 돌로 쌓은 아래층, 뾰족 아치 문과 색유리 창, 종탑
    const L = ctx.layers[play], x = 300, y = 130;
    /** 뾰족 아치의 줄마다 반폭: 위 r 줄은 두 원호가 만나는 모양. */
    const arch = (j, half, r) => j >= r ? half : Math.round(half - (half * 1.6) + Math.sqrt(Math.max(0, (half * 1.6) ** 2 - (r - j) ** 2 * 1.6)));
    if (K) {
      // 테마 경매장: 높은 기단 위 단청 2층 전각, 가운데 큰 문, 간판 (같은 자리) 은 아래 지붕 위.
      K.wall(L, x - 30, y - 58, 60, 14, 0.478, 5, { doors: [] });
      K.roof(L, x - 30, y - 72, 60, 18, 0.474, { over: 9, lift: 5, hip: 12, dan: true });
      K.house(L, { x: x - 48, b: y - 6, w: 96, h: 32, rh: 20, bays: 6, doors: [1, 2, 3, 4], grand: true, base: 0, porch: false, z: 0.49 });
    } else {
    box(L, x - 48, y - 46, 96, 40, STONE, 4, courses(4, 2), 0.49);
    for (const cx of [x - 48, x + 42]) { box(L, cx, y - 48, 6, 42, STONE, 5, courses(4, 3), 0.485); ink(L, 0.48); L.rect(cx, y - 48, 6, 1, STONE[7]); L.rect(cx + 5, y - 47, 1, 41, STONE[2]); L.rect(cx - 1, y - 20, 8, 2, STONE[6]); L.rect(cx - 1, y - 18, 8, 1, STONE[2]); }
    roofOf(L, x - 56, x + 56, y - 46, x - 36, x + 36, y - 68, PLUM, 5, 0.47);
    // 종탑과 첨탑
    box(L, x - 8, y - 82, 16, 16, STONE, 5, courses(4, 4), 0.465); ink(L, 0.46);
    for (let j = 0; j < 10; j++) { const h = arch(j, 3, 4); L.rect(x - h, y - 79 + j, h * 2, 1, j > 6 ? STONE[2] : 0x2a1c2c); } L.rect(x - 2, y - 75, 4, 4, GOLD[2]); L.rect(x - 2, y - 75, 1, 3, GOLD[4]); L.rect(x - 3, y - 71, 6, 1, GOLD[3]);
    L.rect(x - 9, y - 83, 18, 2, STONE[7]);
    paintSurface(L, shapePoly([x - 10, y - 82, x, y - 92, x + 10, y - 82]), formRound({ of: 'cone', box: [x - 10, y - 92, 20, 10], bands: 3, light: [-1, -0.4] }), { ramp: PLUM, body: 4, occ: 0, pattern: patternOf('scales', { cell: 3, seed: 2 }) }, { z: 0.462 }); ink(L, 0.459); L.rect(x - 10, y - 82, 20, 1, PLUM[0]); L.rect(x, y - 92, 1, 1, GOLD[3]);
    // 가로 들보와 아래 처마
    box(L, x - 50, y - 47, 100, 3, WOOD, 3, null, 0.46); ink(L, 0.455); L.rect(x - 50, y - 47, 100, 1, WOOD[5]); for (let i = -48; i < 50; i += 6) L.rect(x + i, y - 44, 2, 2, WOOD[1]);
    // 뾰족 아치 문
    for (let j = 0; j < 38; j++) { const h = arch(j, 14, 12); ink(L, 0.452); L.rect(x - h - 2, y - 44 + j, h * 2 + 4, 1, j % 4 === 0 ? STONE[3] : STONE[6]); }
    for (let j = 0; j < 36; j++) { const h = arch(j, 12, 11); ink(L, 0.45); L.rect(x - h, y - 42 + j, h * 2, 1, WOOD[0]); if (h > 1) { L.rect(x - h + 1, y - 42 + j, h - 1, 1, WOOD[j % 6 === 5 ? 2 : 4]); L.rect(x + 1, y - 42 + j, h - 1, 1, WOOD[j % 6 === 5 ? 2 : 3]); } }
    ink(L, 0.445); for (const dy of [-30, -18]) { L.rect(x - 11, y + dy, 22, 1, SLATE[1]); for (let i = -10; i < 11; i += 4) L.rect(x + i, y + dy - 1, 1, 1, SLATE[4]); } L.rect(x - 4, y - 24, 2, 4, GOLD[3]); L.rect(x + 2, y - 24, 2, 4, GOLD[3]);
    // 색유리 뾰족 창
    const GLASSES = [RED[2], GOLD[2], BLUE[3], LEAF[5], PLUM[4], GOLD[3]];
    for (const cx of [x - 32, x + 32]) { for (let j = 0; j < 24; j++) { const h = arch(j, 7, 6); ink(L, 0.452); L.rect(cx - h - 1, y - 41 + j, h * 2 + 2, 1, STONE[6]); } for (let j = 0; j < 22; j++) { const h = arch(j, 5, 5); for (let i = -h; i < h; i++) L.rect(cx + i, y - 40 + j, 1, 1, i === -1 || j === 9 || j === 16 ? 0x2a1c2c : GLASSES[((i + 6) >> 1) * 3 + (j >> 2) & 3 ? ((i + 6 + j) >> 2) % 6 : 1]); } L.rect(cx - 6, y - 17, 13, 2, STONE[7]); L.rect(cx - 6, y - 15, 13, 1, STONE[2]); }
    // 문장 깃발: 파란 바탕에 금빛 왕관
    for (const cx of [x - 18, x + 14]) { ink(L, 0.44); L.rect(cx - 1, y - 47, 6, 1, WOOD[1]); for (let j = 0; j < 22; j++) { const cut = j > 17 ? Math.abs(2 - (j - 18)) : 0; L.rect(cx, y - 46 + j, 4, 1, BLUE[j < 1 ? 1 : 3]); if (j > 17 && cut < 2) L.rect(cx + 1 + (j - 18 > 1 ? 1 : 0), y - 46 + j, 2 - cut, 1, BLUE[0]); } L.rect(cx + 3, y - 46, 1, 18, BLUE[1]); L.rect(cx, y - 40, 4, 1, GOLD[3]); L.rect(cx, y - 39, 1, 2, GOLD[2]); L.rect(cx + 2, y - 39, 1, 2, GOLD[2]); L.rect(cx, y - 37, 4, 1, GOLD[2]); }
    }
    // 계단과 융단
    for (let i = 0; i < 3; i++) { box(L, x - 50 - i * 3, y - 6 + i * 3, 100 + i * 6, 3, STONE, 5 - i, null, 0.44 - i * 0.002); ink(L, 0.43); L.rect(x - 50 - i * 3, y - 6 + i * 3, 100 + i * 6, 1, STONE[7]); L.rect(x - 50 - i * 3, y - 4 + i * 3, 100 + i * 6, 1, STONE[2]); L.rect(x - 10 - i, y - 6 + i * 3, 20 + i * 2, 3, RED[2]); L.rect(x - 10 - i, y - 6 + i * 3, 20 + i * 2, 1, RED[3]); L.rect(x - 10 - i, y - 4 + i * 3, 20 + i * 2, 1, RED[0]); L.rect(x - 9 - i, y - 6 + i * 3, 1, 3, GOLD[3]); L.rect(x + 8 + i, y - 6 + i * 3, 1, 3, GOLD[3]); }
    sign(L, x - 24, y - 64, 48, 13);
    for (const cx of [x - 44, x + 41]) lantern(L, cx + 1, y - 31);
    for (const cx of [x - 40, x + 40]) { // 계단 앞 꽃 화분
      paintSurface(L, shapePoly([cx - 8, y - 2, cx + 8, y - 2, cx + 6, y + 7, cx - 6, y + 7]), formRound({ of: 'cylinder', box: [cx - 8, y - 2, 16, 9], bands: 3 }), { ramp: ROOF, body: 3, occ: 0 }, { z: 0.425 }); ink(L, 0.42); L.rect(cx - 9, y - 3, 18, 2, ROOF[5]); L.rect(cx - 8, y - 1, 16, 1, ROOF[1]);
      crownMass(L.brush({ z: 0.418, occ: 0 }), { x: cx, y: y - 7, rx: 9, ry: 6, ramp: LEAF, body: 5, clumps: 5, gaps: 0, marks: 0.2, seed: cx }); ink(L, 0.41); for (const [a, b, c] of [[-6, -8, RED[3]], [-1, -11, PETAL[1]], [4, -8, PETAL[2]], [-3, -5, PETAL[0]], [2, -5, RED[3]]]) L.rect(cx + a, y + b, 3, 2, c);
    }
    for (const cx of [x - 34, x + 31]) lantern(L, cx, y - 30);
  } },
  { name: 'fountain', paint(ctx) {
    const L = ctx.layers[play], x = 420, y = 130;
    const ring = (cx, cy, rx, ry, h, ramp, b, z) => { paintSurface(L, shapeOp(shapeEllipse(cx, cy, rx, ry), shapeOp(shapeRect(cx - rx, cy, rx * 2, h), shapeEllipse(cx, cy + h, rx, ry), 'or'), 'or'), formRound({ of: 'cylinder', box: [cx - rx, cy - ry, rx * 2, h + ry * 2], bands: 5, light: [-1, -0.2] }), { ramp, body: b, occ: 0, pattern: courses(4, 3) }, { z }); };
    ring(x, y - 7, 31, 9, 0, SLATE, 2, 0.5); ring(x, y - 14, 29, 9, 5, SLATE, 4, 0.49);
    paintSurface(L, shapeEllipse(x, y - 15, 30, 9.5), formFlat(), { ramp: SLATE, body: 6, occ: 0 }, { z: 0.485 }); ink(L, 0.48);
    const oval = (cx, cy, rx, ry, c) => { for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))); if (w) L.rect(cx - w, cy + j, w * 2, 1, c); } };
    oval(x, y - 15, 27, 7.5, STONE[2]); oval(x, y - 14, 26, 6.6, WATER[1]); oval(x, y - 13, 23, 4.6, WATER[2]);
    if (K) {
      // 테마: 분수 대신 소원 우물. 수반 (동전이 쌓이는 자리) 은 그대로, 가운데 물줄기 대신 두 기둥에 테마 지붕과 두레박.
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; L.rect(Math.round(x + Math.cos(a) * 28.5) - 1, Math.round(y - 15 + Math.sin(a) * 8.6), 2, 1, SLATE[4]); }
      ink(L, 0.47); for (const px of [x - 15, x + 13]) { L.rect(px, y - 40, 3, 27, WOOD[2]); L.rect(px, y - 40, 1, 27, WOOD[4]); }
      L.rect(x - 16, y - 34, 32, 2, WOOD[3]); L.rect(x - 16, y - 34, 32, 1, WOOD[5]);
      L.rect(x - 1, y - 32, 1, 12, WALL[3]); L.rect(x - 4, y - 21, 7, 5, WOOD[3]); L.rect(x - 4, y - 21, 7, 1, WOOD[5]); L.rect(x - 4, y - 18, 7, 1, ROCK[2]);
      K.roof(L, x - 14, y - 41, 28, 10, 0.462, { over: 6, lift: 3, hip: 4 });
    } else {
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; L.rect(Math.round(x + Math.cos(a) * 28.5) - 1, Math.round(y - 15 + Math.sin(a) * 8.6), 2, 1, SLATE[4]); }
      paintSurface(L, shapePoly([x - 6, y - 12, x - 3, y - 18, x - 3, y - 28, x + 3, y - 28, x + 3, y - 18, x + 6, y - 12]), formRound({ of: 'cylinder', box: [x - 6, y - 28, 12, 16], bands: 4, light: [-1, -0.2] }), { ramp: STONE, body: 5, occ: 0 }, { z: 0.47 });
      ring(x, y - 30, 14, 4, 1, STONE, 4, 0.465); paintSurface(L, shapePoly([x - 13, y - 29, x + 13, y - 29, x + 4, y - 23, x - 4, y - 23]), formRound({ of: 'cylinder', box: [x - 13, y - 29, 26, 7], bands: 4, light: [-1, -0.2] }), { ramp: STONE, body: 4, occ: 0 }, { z: 0.463 }); ink(L, 0.46); oval(x, y - 31, 14, 4, STONE[6]); oval(x, y - 31, 12, 3, WATER[1]); oval(x, y - 30, 10, 2, WATER[3]);
      L.rect(x - 2, y - 39, 4, 9, STONE[5]); L.rect(x + 1, y - 39, 1, 9, STONE[2]); L.rect(x - 4, y - 41, 8, 2, STONE[6]); L.rect(x - 4, y - 40, 8, 1, STONE[3]);
    }
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
