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
const BLUE = rampFrom([0x1c2450, 0x2c4080, 0x3c5894, 0x4c6ca0], 6);
// ?theme=hanok 등: 멀리 뜬 섬 셋의 건물을 테마로 (kits/kit.js).
const K = THEMED ? makeKit({ TURF, LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS, WALL }, (L, x, y, rx, ry) => shadow(L, x, y, rx, ry), (x, y) => KEEP(x, y)) : null;
const KR = K?.ramps();
registerPalette('farm', buildPalette({ ramps: [[0x70bcf3], ...(K ? KR.flat : []), RED, PETAL, GLASS, WATER, STONE, BLUE, ROOF, WALL, WOOD, ROCK, LEAF, ...mixRamps([...(K ? KR.lit : []), TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ROOF.slice(1, 7), WALL.slice(1, 6), WOOD.slice(0, 6), PATH.slice(1, 6), STONE.slice(1, 7), BLUE], [SUN], mix)] }));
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

const STAGES = [
  { name: 'air', paint(ctx) { KEEP = (x, y) => ctx.keep(x, y); ctx.layers.sky.brush({ z: 1, occ: 0 }).rect(0, 0, W, H, 0x70bcf3); } },
  { name: 'castle', paint(ctx) {
    const L = ctx.layers[play], x = 90, y = 130;
    base(L, x, y, 52, 44, 5);
    if (K) {   // 궁궐: 양옆 행각, 2층 정전, 앞 담과 대문
      K.house(L, { x: x - 46, b: y - 4, w: 28, h: 12, rh: 9, bays: 2, doors: [0], base: 1, porch: false, z: 0.5 });
      K.house(L, { x: x + 18, b: y - 4, w: 28, h: 12, rh: 9, bays: 2, doors: [1], base: 1, porch: false, z: 0.5 });
      K.wall(L, x - 16, y - 36, 32, 12, 0.49, 3, { doors: [] });
      K.roof(L, x - 16, y - 48, 32, 14, 0.486, { over: 6, lift: 4, hip: 6, dan: true });
      K.house(L, { x: x - 26, b: y - 8, w: 52, h: 20, rh: 14, bays: 5, doors: [1, 2, 3], grand: true, base: 3, porch: false, z: 0.488 });
      K.gate(L, x, y + 6, 40);
      K.conifer(L, x - 47, y + 5, 19, 1); K.conifer(L, x + 49, y + 5, 16, 2); bush(L, x - 22, y + 9, 5, 3); bush(L, x + 20, y + 10, 5, 4);
      return;
    }
    tower(L, x - 13, y - 14, 5, 46, 17, 0.5, BLUE, true, 2, 4); tower(L, x + 15, y - 14, 5, 43, 15, 0.5, BLUE, false, 3, 4);
    wall(L, x - 20, y - 8, 42, 34, 0.49, 4, 4); // 본성
    tower(L, x + 1, y - 10, 8, 60, 24, 0.485, ROOF, true, 5);
    ink(L, 0.47); L.rect(x + 11, y - 40, 2, 24, STONE[2]); L.rect(x - 8, y - 40, 1, 24, STONE[2]); L.rect(x + 19, y - 40, 3, 24, STONE[3]);
    for (const dx of [-14, 13]) { L.rect(x + dx, y - 33, 5, 8, STONE[1]); L.rect(x + dx + 1, y - 32, 3, 6, PETAL[2]); L.rect(x + dx + 2, y - 32, 1, 6, WOOD[2]); L.rect(x + dx, y - 25, 5, 1, STONE[7]); }
    wall(L, x - 36, y + 3, 72, 15, 0.46, 6); // 앞 성벽
    tower(L, x - 37, y + 4, 6, 27, 14, 0.45, ROOF, false, 7); tower(L, x + 38, y + 4, 6, 27, 14, 0.45, ROOF, true, 8);
    paintSurface(L, shapeRect(x - 10, y - 21, 21, 25), formFlat(), { ramp: STONE, body: 6, occ: 0, pattern: patternOf('courses', { cell: 3, seed: 9 }) }, { z: 0.445 }); // 성문
    ink(L, 0.44); for (let i = 0; i < 21; i += 5) { L.rect(x - 10 + i, y - 24, 3, 3, STONE[6]); L.rect(x - 10 + i, y - 24, 3, 1, STONE[7]); }
    L.rect(x - 10, y - 21, 1, 25, STONE[3]); L.rect(x + 10, y - 21, 1, 25, STONE[2]);
    L.rect(x - 5, y - 12, 11, 16, STONE[1]); L.rect(x - 4, y - 13, 9, 1, STONE[1]); L.rect(x - 4, y - 11, 9, 15, WOOD[3]); for (const dx of [-2, 1, 3]) L.rect(x + dx, y - 11, 1, 15, WOOD[1]); L.rect(x - 4, y - 5, 9, 1, WOOD[5]); L.rect(x, y - 2, 1, 1, PETAL[2]);
    L.rect(x - 3, y - 19, 7, 5, RED[2]); L.rect(x - 3, y - 19, 7, 1, RED[3]); L.rect(x, y - 18, 1, 3, PETAL[2]); L.rect(x - 1, y - 17, 3, 1, PETAL[2]);
    paintSurface(L, shapePoly([x - 4, y + 4, x + 5, y + 4, x + 8, y + 13, x - 7, y + 13]), formPlane({ origin: [x, y + 13], pitch: 45 }), { ramp: PATH, body: 4, occ: 0 }, { z: 0.442 });
    ink(L, 0.452); for (let i = 0; i < 26; i++) { const h = 2 + Math.round(9 * hash2(i, 2, 3) * Math.abs(Math.sin(i * 0.5))); for (let j = 0; j < h; j++) if (Math.abs(i - 13) > 2) L.rect(x - 32 + i * 2.5 | 0, y + 2 - j, 2, 1, LEAF[3 + ((i + j) % 3)]); }
    pine(L, x - 47, y + 5, 19, 1); pine(L, x + 49, y + 5, 16, 2); bush(L, x - 22, y + 9, 5, 3); bush(L, x + 20, y + 10, 5, 4); bush(L, x + 30, y + 8, 4, 5, false); bush(L, x - 31, y + 8, 4, 6, false);
  } },
  { name: 'mill', paint(ctx) {
    const L = ctx.layers[play], x = 240, y = 130;
    base(L, x, y, 42, 36, 8);
    if (K) {   // 방앗간과 물레방아 (바퀴는 그림에 그린다: 멀리서는 돌지 않는다)
      K.house(L, { x: x - 18, b: y - 2, w: 36, h: 16, rh: 13, bays: 3, doors: [1], base: 2, porch: false, z: 0.49 });
      ink(L, 0.47); for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2; L.put(Math.round(x + 24 + Math.cos(t) * 9), Math.round(y - 10 + Math.sin(t) * 9), WOOD[a % 6 ? 3 : 1]); if (a % 6 === 0) for (let r = 2; r < 9; r++) L.put(Math.round(x + 24 + Math.cos(t) * r), Math.round(y - 10 + Math.sin(t) * r), WOOD[2]); }
      L.rect(x + 23, y - 11, 3, 3, WOOD[1]); L.rect(x + 14, y - 1, 20, 3, WATER[2]); L.rect(x + 14, y - 1, 20, 1, WATER[4]);
      K.sheaf(L, x - 26, y + 2, 5); K.tree(L, x - 34, y + 3, 0.45, 4); bush(L, x - 14, y + 8, 4, 2);
      return;
    }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12 - r; i++) { const px = x + 11 + i * 2 + r, py = y - 4 + r * 4; ink(L, 0.5 - r * 0.01); L.rect(px, py - 4, 1, 5, PATH[(i + r) % 2 ? 2 : 3]); L.rect(px, py - 6, 1, 3, PATH[(i * 7 + r) % 3 ? 5 : 6]); } // 밀밭
    const prof = (t) => 8.5 + 5 * t; // 위가 좁은 몸통
    for (const [t0, t1, ramp, pat, b] of [[0, 0.72, WALL, patternOf('marks', { amount: 0.4, seed: 3 }), 4], [0.72, 1, STONE, patternOf('courses', { cell: 3, seed: 2 }), 5]]) { const top = y + 4 - 44 + 44 * t0, bot = y + 4 - 44 + 44 * t1; paintSurface(L, shapePoly([x - prof(t0), top, x + prof(t0), top, x + prof(t1), bot, x - prof(t1), bot]), formRound({ of: 'cylinder', box: [x - 13, top, 26, bot - top], bands: 4, light: [-1, -0.2] }), { ramp, body: b, occ: 0, pattern: pat }, { z: 0.46 }); }
    ink(L, 0.452); L.rect(x - 13, y - 9, 26, 1, STONE[2]); L.rect(x - 9, y - 41, 18, 2, WOOD[2]); L.rect(x - 9, y - 41, 18, 1, WOOD[5]);
    paintSurface(L, shapePoly([x - 12, y - 40, x - 8, y - 52, x, y - 58, x + 8, y - 52, x + 12, y - 40]), formRound({ of: 'dome', box: [x - 12, y - 58, 24, 18], bands: 4, light: [-1, -0.6] }), { ramp: ROOF, body: 4, occ: 0, pattern: patternOf('scales', { cell: 3, seed: 5 }) }, { z: 0.45 });
    ink(L, 0.445); L.rect(x - 12, y - 41, 24, 1, ROOF[1]); L.rect(x, y - 62, 1, 4, WOOD[3]); L.rect(x + 1, y - 62, 4, 2, RED[3]);
    L.rect(x - 4, y - 9, 8, 13, STONE[1]); L.rect(x - 3, y - 10, 6, 1, STONE[1]); L.rect(x - 3, y - 8, 6, 12, WOOD[4]); L.rect(x - 1, y - 8, 1, 12, WOOD[2]); L.rect(x + 1, y - 2, 1, 1, PETAL[2]);
    for (const [dx, dy] of [[-6, -22], [3, -22], [-2, -33]]) { L.rect(x + dx - 1, y + dy - 1, 6, 7, WOOD[2]); L.rect(x + dx, y + dy, 4, 5, GLASS[2]); L.rect(x + dx, y + dy, 2, 2, GLASS[3]); L.rect(x + dx - 1, y + dy + 5, 6, 1, WOOD[5]); }
    L.rect(x - 24, y - 3, 12, 8, WOOD[1]); L.rect(x - 23, y - 2, 10, 6, WOOD[5]); L.rect(x - 23, y + 1, 10, 1, WOOD[3]); for (let i = 0; i < 3; i++) { L.rect(x - 22 + i * 3, y - 5, 3, 3, PATH[5]); L.rect(x - 22 + i * 3, y - 5, 2, 1, PATH[6]); } // 짚단 수레
    tree(L, x - 31, y + 2, 9, 4); bush(L, x - 14, y + 8, 4, 2); bush(L, x + 8, y + 9, 4, 3);
    fence(L, [[x + 10, y + 8], [x + 20, y + 7], [x + 30, y + 4], [x + 38, y]]);
  } },
  { name: 'home', paint(ctx) {
    const L = ctx.layers[play], x = 380, y = 130;
    base(L, x, y, 40, 34, 11);
    if (K) {   // 집: 작은 초가 (사막은 흙집), 장독 · 나무
      K.house(L, { x: x - 15, b: y, w: 30, h: 13, rh: 12, humble: true, bays: 2, doors: [1], base: 2, porch: false, z: 0.48 });
      K.jars(L, x + 24, y + 4, true); K.tree(L, x - 27, y + 3, 0.45, 6);
      return;
    }
    paintSurface(L, shapeRect(x - 13, y - 13, 28, 15), formFlat(), { ramp: WALL, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.3, seed: 2 }) }, { z: 0.48 });
    paintSurface(L, shapeEdge(shapePoly([x - 17, y - 11, x - 11, y - 25, x + 13, y - 25, x + 19, y - 11]), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed: 3 }), formPlane({ origin: [x, y - 11], pitch: 40 }), { ramp: ROOF, body: 4, occ: 0, pattern: patternOf('scales', { cell: 4, seed: 4 }) }, { z: 0.47 });
    ink(L, 0.46); L.rect(x - 12, y - 26, 26, 1, ROOF[6]); L.rect(x - 16, y - 11, 34, 1, WOOD[1]); L.rect(x - 13, y + 1, 28, 2, ROCK[3]);
    L.rect(x - 2, y - 8, 7, 10, WOOD[1]); L.rect(x - 1, y - 7, 5, 9, WOOD[4]); L.rect(x + 3, y - 3, 1, 1, PETAL[2]); for (const dx of [-10, 8]) { L.rect(x + dx - 1, y - 8, 6, 6, WOOD[1]); L.rect(x + dx, y - 7, 4, 4, GLASS[2]); L.rect(x + dx, y - 7, 2, 1, GLASS[3]); }
    paintSurface(L, shapeRect(x + 7, y - 32, 5, 9), formFlat(), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 2, seed: 2 }) }, { z: 0.465 }); ink(L, 0.46); L.rect(x + 6, y - 33, 7, 1, ROCK[6]);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { L.rect(x - 14 + i * 10, y + 4 + r * 0, 8, 4, WOOD[2]); L.rect(x - 13 + i * 10, y + 4, 6, 3, WOOD[4]); L.rect(x - 11 + i * 10, y + 3, 2, 2, LEAF[5]); }
    tree(L, x - 27, y + 1, 10, 6); tree(L, x + 28, y + 1, 9, 7); ink(L, 0.43); for (const [ax, ay] of [[-30, -13], [-24, -10], [-27, -6], [26, -11], [31, -8]]) L.rect(x + ax, y + ay, 2, 2, RED[2]);
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
