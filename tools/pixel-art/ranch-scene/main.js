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
registerPalette('farm', buildPalette({ ramps: K
  ? [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ...KR.lit, WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK, WALL, ...KR.flat]
  : [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ROOF.slice(1, 7), WALL.slice(1, 6), WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK] }));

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
function fenceW(L, pts) { fence(L, pts); }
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

/** 테마 목장: 헛간 자리에 외양간, 사일로 자리에 노적가리, 풍차 자리에 솟대 · 장독, 건초는 볏가리. 우리 · 물통 · 팻말 자리는 그대로. */
function themedRanch(L, PENS) {
  const ink = (z = 0.44) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
  const bx = 330, by = 86;
  // 외양간: 초가 네 칸, 앞이 트인 칸에 구유.
  K.house(L, { x: bx - 32, b: by, w: 64, h: 24, rh: 22, humble: true, bays: 4, doors: [], open: [1, 2], porch: false, base: 2, z: 0.48 });
  ink(0.47); L.rect(bx - 14, by - 6, 28, 4, WOOD[1]); L.rect(bx - 13, by - 6, 26, 1, WOOD[4]); for (let k = 0; k < 6; k++) L.rect(bx - 12 + k * 4, by - 9 + (k % 2), 3, 3, PATH[5 + (k % 2)]);
  // 노적가리 (사일로 자리): 크게 쌓은 볏짚 더미 둘.
  K.sheaf(L, 284, by, 10); K.sheaf(L, 270, by + 4, 7);
  // 풍차 자리: 솟대와 작은 장독.
  K.totem(L, 392, 106); K.jars(L, 378, 108, true);
  // 우리마다 물통과 풀포기 (서양과 같은 자리).
  for (const [x0, y0, x1, y1] of PENS) {
    const wx = x0 + 9, wy = y0 + 13; shadow(L, wx + 1, wy + 1, 6, 2); ink(0.447); L.rect(wx - 5, wy - 4, 11, 5, WOOD[2]); L.rect(wx - 5, wy - 4, 11, 1, WOOD[5]); L.rect(wx - 4, wy - 3, 9, 2, WATER[1]); L.put(wx - 3, wy - 3, WATER[3]); L.rect(wx - 5, wy, 11, 1, WOOD[1]);
    for (let i = 0; i < 6; i++) { const x = Math.round(x0 + 6 + hash2(i, x0, 3) * (x1 - x0 - 12)), y = Math.round(y0 + 8 + hash2(i, y0, 4) * (y1 - y0 - 14)); i % 3 ? tuft(L, x, y, 0.536) : flower(L, x, y, PETAL[i % 2 ? 0 : 1], 0.536); }
  }
  // 다리 쪽 팻말과 감나무.
  { const px = 98, py = 132; ink(0.446); L.rect(px, py - 12, 2, 13, WOOD[2]); L.rect(px - 6, py - 16, 14, 8, WALL[6]); L.rect(px - 6, py - 16, 14, 1, WOOD[5]); L.rect(px - 6, py - 9, 14, 1, WOOD[1]); L.rect(px - 4, py - 15, 4, 3, WOOD[0]); L.rect(px + 3, py - 13, 3, 2, WOOD[0]); L.rect(px + 1, py - 15, 2, 1, WOOD[0]); }
  K.tree(L, 94, 154, 0.62, 12);
  for (const [fx, fy, s2] of [[196, 204, 1], [214, 206, 2], [270, 205, 3], [292, 203, 4], [350, 204, 5]]) for (let k = 0; k < 4; k++) flower(L, fx + (k % 2) * 4 - 2, fy - (k >> 1) * 3, PETAL[(k + s2) % 3], 0.43);
  K.sheaf(L, 158, 92, 6); K.sheaf(L, 172, 94, 5); K.sheaf(L, 244, 207, 4);
  // 여물통 (서양 여물통 자리).
  const tx = 236, ty = 98; shadow(L, tx + 2, ty + 1, 18, 3); ink(0.445); L.rect(tx - 16, ty - 7, 32, 8, WOOD[1]); L.rect(tx - 15, ty - 6, 30, 3, PATH[5]); L.rect(tx - 15, ty - 3, 30, 3, WOOD[4]); L.rect(tx - 16, ty - 8, 32, 1, WOOD[6]); L.rect(tx - 15, ty + 1, 2, 2, WOOD[1]); L.rect(tx + 13, ty + 1, 2, 2, WOOD[1]);
  K.jars(L, 266, 98, true);
}

if (K) { cypress = K.conifer; appleTree = K.tree; }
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
    for (const [x, y, h, s] of [[150, 77, 34, 1], [163, 74, 26, 2], [96, 104, 30, 6], [404, 130, 30, 8], [398, 186, 28, 9]]) cypress(L, x, y, h, s);
    rock(L, 356, 86, 10, 8, 2); rock(L, 408, 158, 9, 8, 3); rock(L, 106, 199, 11, 8, 5); rock(L, 366, 203, 10, 7, 6);
    for (const [x, y, r, s] of [[276, 80, 6, 2], [108, 110, 7, 4], [372, 94, 7, 5], [78, 160, 8, 6], [88, 184, 8, 7], [402, 146, 7, 8], [392, 200, 7, 9], [130, 206, 6, 10]]) bush(L, x, y, r, s);
    const edge = K ? K.fence : fence; edge(L, [[70, 156], [72, 172], [80, 186], [94, 196]]); edge(L, [[410, 140], [412, 158], [406, 176], [394, 190], [378, 200]]);
    for (const [x, y] of [[152, 204], [158, 206], [330, 206], [384, 122]]) { L.brush({ z: 0.43, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 3, 3, 4, WALL[5]); L.rect(x - 3, y - 6, 7, 3, RED[2]); L.rect(x - 2, y - 7, 5, 1, RED[3]); L.rect(x - 2, y - 5, 2, 1, PETAL[0]); L.rect(x + 1, y - 6, 2, 1, PETAL[0]); }
    // vines over the lip
    for (let i = 0; i < 26; i++) { const x = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (x - CX) / 179, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (Math.abs(x - CX) > 170) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(x + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'ranch', paint(ctx) { // 이 그림은 게임에서 좌우로 뒤집힌다: 헛간이 왼쪽, 다리가 오른쪽에 온다.
    const L = ctx.layers[play];
    const ink = (z = 0.44) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    const flat = (pts, ramp, body, z, pat) => paintSurface(L, shapePoly(pts), formFlat(), { ramp, body, occ: 0, pattern: pat ?? null }, { z });
    // 우리 여섯 칸: 바닥은 밟혀서 살짝 드러난 흙, 둘레는 울타리.
    const PENS = [[292, 102, 368, 142], [202, 102, 278, 142], [112, 102, 188, 142], [292, 154, 368, 196], [202, 154, 278, 196], [112, 154, 188, 196]];
    for (const [x0, y0, x1, y1] of PENS) {
      paintSurface(L, shapeEdge(shapeEllipse((x0 + x1) / 2, y1 - 8, (x1 - x0) / 2 - 10, 6), { kind: 'wobble', amp: 1, cell: 5, seed: x0 }), formPlane({ origin: [x0, y1], pitch: 45 }), { ramp: PATH, body: 3, occ: 0, pattern: patternOf('marks', { amount: 0.3, seed: y0 }) }, { z: 0.538 });
    }
    const fence = K ? K.pen : fenceW;
    for (const [x0, y0, x1, y1] of PENS) { const back = [], step = (x1 - x0) / 4; for (let k = 0; k <= 4; k++) back.push([Math.round(x0 + k * step), y0]); fence(L, back); fence(L, [[x0, y0], [x0, Math.round((y0 + y1) / 2)], [x0, y1]]); fence(L, [[x1, y0], [x1, Math.round((y0 + y1) / 2)], [x1, y1]]); fence(L, [[x0, y1], [Math.round(x0 + step), y1]]); fence(L, [[Math.round(x1 - step), y1], [x1, y1]]); }
    if (K) { themedRanch(L, PENS); return; }
    // 빨간 헛간과 사일로 (원본에서 오른쪽 위)
    const bx = 330, by = 86;
    shadow(L, bx + 4, by + 1, 34, 4);
    paintSurface(L, shapeRect(bx - 28, by - 26, 56, 27), formRidged(formFlat(), { along: 'u', period: 5, profile: 'step' }), { ramp: ROOF, body: 3, occ: 0, pattern: patternOf('boards', { along: 'v', cell: 5, seed: 4 }) }, { z: 0.48 });
    paintSurface(L, shapePoly([bx - 28, by - 26, bx, by - 44, bx + 28, by - 26]), formFlat(), { ramp: ROOF, body: 3, occ: 0, pattern: patternOf('boards', { along: 'v', cell: 5, seed: 5 }) }, { z: 0.48 });
    for (const [p, yaw] of [[[bx, by - 52, bx, by - 44, bx - 31, by - 23, bx - 36, by - 26], 35], [[bx, by - 52, bx + 36, by - 26, bx + 31, by - 23, bx, by - 44], -50]]) paintSurface(L, shapePoly(p), formPlane({ origin: [bx, by - 48], yaw, pitch: 25 }), { ramp: ROCK, body: 3, occ: 0, pattern: patternOf('tiles', { cell: 4, seed: 2 }) }, { z: 0.452 });
    ink(0.448); L.rect(bx - 12, by - 20, 24, 21, WALL[6]); L.rect(bx - 11, by - 19, 22, 20, ROOF[2]); for (let k = 0; k < 10; k++) { L.rect(bx - 11 + k * 2, by - 19 + k * 2, 2, 2, WALL[6]); L.rect(bx + 9 - k * 2, by - 19 + k * 2, 2, 2, WALL[6]); } L.rect(bx - 12, by - 21, 24, 2, WALL[6]);
    L.rect(bx - 5, by - 38, 10, 8, WALL[6]); L.rect(bx - 4, by - 37, 8, 6, WOOD[1]); L.rect(bx - 3, by - 36, 6, 4, PATH[5]);
    for (const dx of [-28, 26]) L.rect(bx + dx, by - 26, 2, 27, WALL[6]);
    const sx = 284; paintSurface(L, shapeRect(sx - 9, by - 44, 18, 45), formRound({ of: 'cylinder', box: [sx - 9, by - 44, 18, 45], bands: 4, light: [-1, -0.2] }), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.47 });
    paintSurface(L, shapePoly([sx - 10, by - 44, sx, by - 54, sx + 10, by - 44]), formRound({ of: 'dome', box: [sx - 10, by - 54, 20, 10], bands: 4 }), { ramp: ROOF, body: 4, occ: 0 }, { z: 0.468 });
    ink(0.465); for (const dy of [-34, -20, -6]) L.rect(sx - 9, by + dy, 18, 1, ROCK[2]);
    // 건초 더미, 여물통, 우유통
    // 둥근 건초 뭉치: 옆면에 나선, 위는 밝게. 꽂아 둔 쇠스랑.
    const bale = (hx, hy, r) => { shadow(L, hx + 2, hy + 1, r + 3, 3); paintSurface(L, shapeEllipse(hx, hy - r, r, r), formRound({ of: 'sphere', box: [hx - r, hy - r * 2, r * 2, r * 2], bands: 3 }), { ramp: PATH, body: 4, occ: 0 }, { z: 0.46 });
      ink(0.443); for (let a = 0; a < 90; a++) { const t = a / 90 * Math.PI * 6, k = (a / 90) * (r - 1); dot(L, Math.round(hx + Math.cos(t) * k), Math.round(hy - r + Math.sin(t) * k), PATH[1]); }
      for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; dot(L, Math.round(hx + Math.cos(t) * r), Math.round(hy - r + Math.sin(t) * r), a > 22 && a < 34 ? PATH[6] : PATH[1]); } };
    bale(158, 92, 7); bale(176, 94, 6); bale(167, 82, 6);
    ink(0.455); for (let k = 0; k < 16; k++) L.put(185 + (k >> 3), 94 - k, WOOD[2]); L.rect(183, 77, 5, 1, ROCK[3]); for (const dx of [0, 2, 4]) L.rect(183 + dx, 74, 1, 3, ROCK[3]);
    // 헛간: 수탉 풍향계, 다락 건초, 문 옆 등불
    ink(0.447); L.rect(bx, by - 60, 1, 8, ROCK[2]); L.rect(bx - 3, by - 57, 7, 1, ROCK[2]); L.rect(bx - 3, by - 62, 5, 3, RED[2]); L.rect(bx + 2, by - 63, 2, 2, RED[2]); L.put(bx + 4, by - 62, PETAL[3]); L.rect(bx - 5, by - 63, 2, 3, ROCK[3]);
    for (let k = 0; k < 6; k++) L.rect(bx - 3 + k, by - 32 + (k % 2), 1, 3 + (k % 3), PATH[5 + (k % 2)]);
    L.rect(bx + 15, by - 17, 3, 1, WOOD[0]); L.rect(bx + 16, by - 16, 3, 5, WOOD[0]); L.rect(bx + 17, by - 15, 1, 3, PETAL[2]);
    // 사일로: 사다리와 작은 창
    ink(0.466); for (let y = by - 40; y < by; y += 3) L.rect(sx + 5, y, 3, 1, WOOD[3]); L.rect(sx + 5, by - 40, 1, 40, WOOD[2]); L.rect(sx + 8, by - 40, 1, 40, WOOD[2]); L.rect(sx - 4, by - 30, 4, 5, WOOD[1]); L.rect(sx - 3, by - 29, 2, 3, GLASS[1]);
    // 풍차 (원본 헛간 오른쪽, 게임에서는 왼쪽 끝)
    { const mx = 390, my = 106; shadow(L, mx + 2, my + 1, 10, 3);
      paintSurface(L, shapePoly([mx - 7, my, mx - 4, my - 30, mx + 4, my - 30, mx + 7, my]), formRound({ of: 'cylinder', box: [mx - 7, my - 30, 14, 30], bands: 3, light: [-1, -0.2] }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.47 });
      paintSurface(L, shapePoly([mx - 6, my - 30, mx, my - 38, mx + 6, my - 30]), formFlat(), { ramp: ROOF, body: 3, occ: 0 }, { z: 0.468 });
      ink(0.465); L.rect(mx - 2, my - 8, 4, 8, WOOD[1]); L.rect(mx - 1, my - 20, 3, 3, GLASS[1]);
      ink(0.462); for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let k = 2; k < 17; k++) { const x = mx + dx * k * 0.72, y = my - 31 + dy * k * 0.72; L.put(Math.round(x), Math.round(y), WOOD[1]); if (k > 4) { L.put(Math.round(x + dy * 1.5), Math.round(y - dx * 1.5), (k % 3) ? WALL[5] : WOOD[2]); L.put(Math.round(x + dy * 2.6), Math.round(y - dx * 2.6), (k % 3) ? WALL[4] : WOOD[2]); } }
      L.rect(mx - 1, my - 32, 3, 3, WOOD[0]); }
    // 우리마다: 뒤 모서리 물통, 풀포기와 작은 꽃 몇 송이
    for (const [x0, y0, x1, y1] of PENS) {
      const wx = x0 + 9, wy = y0 + 13; shadow(L, wx + 1, wy + 1, 6, 2); ink(0.447); L.rect(wx - 5, wy - 4, 11, 5, WOOD[2]); L.rect(wx - 5, wy - 4, 11, 1, WOOD[5]); L.rect(wx - 4, wy - 3, 9, 2, WATER[1]); L.put(wx - 3, wy - 3, WATER[3]); L.rect(wx - 5, wy, 11, 1, WOOD[1]);
      for (let i = 0; i < 6; i++) { const x = Math.round(x0 + 6 + hash2(i, x0, 3) * (x1 - x0 - 12)), y = Math.round(y0 + 8 + hash2(i, y0, 4) * (y1 - y0 - 14)); i % 3 ? tuft(L, x, y, 0.536) : flower(L, x, y, PETAL[i % 2 ? 0 : 1], 0.536); }
    }
    // 다리 쪽: 젖소 무늬 팻말과 사과나무
    { const px = 98, py = 132; ink(0.446); L.rect(px, py - 12, 2, 13, WOOD[2]); L.rect(px - 6, py - 16, 14, 8, WALL[6]); L.rect(px - 6, py - 16, 14, 1, WOOD[5]); L.rect(px - 6, py - 9, 14, 1, WOOD[1]); L.rect(px - 4, py - 15, 4, 3, WOOD[0]); L.rect(px + 3, py - 13, 3, 2, WOOD[0]); L.rect(px + 1, py - 15, 2, 1, WOOD[0]); }
    appleTree(L, 94, 154, 0.62, 12);
    // 앞쪽 가장자리: 꽃무리와 작은 건초 뭉치
    for (const [fx, fy, s2] of [[196, 204, 1], [214, 206, 2], [270, 205, 3], [292, 203, 4], [350, 204, 5]]) for (let k = 0; k < 4; k++) flower(L, fx + (k % 2) * 4 - 2, fy - (k >> 1) * 3, PETAL[(k + s2) % 3], 0.43);
    bale(240, 207, 5); bale(250, 208, 4);
    const tx = 236, ty = 98; shadow(L, tx + 2, ty + 1, 18, 3); ink(0.445); L.rect(tx - 16, ty - 7, 32, 8, WOOD[1]); L.rect(tx - 15, ty - 6, 30, 3, PATH[5]); L.rect(tx - 15, ty - 3, 30, 3, WOOD[4]); L.rect(tx - 16, ty - 8, 32, 1, WOOD[6]); L.rect(tx - 15, ty + 1, 2, 2, WOOD[1]); L.rect(tx + 13, ty + 1, 2, 2, WOOD[1]);
    for (const [cx, cy] of [[262, 94], [270, 96]]) { ink(0.445); L.rect(cx - 3, cy - 8, 7, 9, ROCK[5]); L.rect(cx - 2, cy - 10, 5, 2, ROCK[6]); L.rect(cx - 3, cy - 5, 7, 1, ROCK[3]); L.rect(cx - 2, cy - 8, 1, 6, ROCK[7]); }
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
    for (let i = 0; i < 170; i++) { const x = Math.round(34 + hash2(i, 1, seed) * 412), y = Math.round(90 + hash2(i, 2, seed) * 112); if (Math.abs(x - CX) > rim(y) - 8 || (x > 104 && x < 376 && y > 96 && y < 200)) continue; i % 5 ? tuft(L, x, y, 0.53) : flower(L, x, y, PETAL[i % 3], 0.53); }
    for (const [x, y, rx, ry, k] of [[-4, 262, 46, 24, 1], [70, 272, 44, 20, 2], [128, 266, 34, 16, 3], [196, 276, 52, 20, 4], [262, 268, 30, 15, 5], [318, 276, 50, 22, 6], [384, 264, 40, 19, 7], [446, 268, 46, 27, 8], [488, 250, 24, 18, 9]])
      crownMass(L.brush({ z: 0.3 - k * 0.004, occ: 0, mat: 0 }), { surface: true, x, y, rx, ry, ramp: CLOUD, body: 1, clumps: 5, shade: 0.3, lit: 0.35, seed: k });
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
