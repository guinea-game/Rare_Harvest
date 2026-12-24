// @ts-check
import { createApp, setFrame, bakeScene, buildPalette, registerPalette, layerStack, keyLight, mergeEnv, withUrlEnv, rampFrom, litRamp, mixRamps,
  Plate, skyGradient, cloudField, shapeRect, shapePoly, shapeEllipse, shapeBlob, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRelief, formRidged,
  patternOf, patternSum, paintSurface, crownMass, treeTrunk, bakeOcclusion, rampAt, Z, OCC_CAST, hash2 } from './engine/pixelcore.js';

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
const GOLD = rampFrom([0x8a5a18, 0xc8902a, 0xf0c040, 0xffe680], 5);
const BLUE = rampFrom([0x1c3a7a, 0x3a64b8, 0x6c9ae0, 0xb0d0f8], 6);
const RED = rampFrom([0x8a1c2c, 0xe03c3c, 0xff8a70], 5), PETAL = [0xffffff, 0xffd0e4, 0xffe98a, 0xffb82e], GLASS = rampFrom([0x2c5a94, 0x6cb4e8, 0xd4f2fc], 4);

const stack = layerStack({ planes: 1, near: 0, sky: true, haze: { color: 0xbfe2f6, from: 0.3, to: 0.3 } });
const far = stack.planes[0].name, play = stack.layers.find((l) => l.parallax === 1)?.name ?? 'surface';
let ENV = stack.apply({ ambient: { near: [0.34, 0.37, 0.43], far: [0.5, 0.56, 0.64] }, sun: { color: [1, 0.94, 0.8], intensity: 1.15 }, litClamp: 1, bloom: { halo: 0 }, palette: 'farm' });
ENV = withUrlEnv(mergeEnv(ENV, keyLight({ azimuth: 125, elevation: 52 })));
const SUN = ENV.sun.color.map((c) => c * 1.15 * 1.5), mix = { fill: ENV.ambient.near, steps: 7, from: 0, to: 1, litClamp: 1 };
registerPalette('farm', buildPalette({ ramps: [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ROOF.slice(1, 7), WALL.slice(1, 6), WOOD.slice(0, 6), PATH.slice(1, 6), BLUE.slice(0, 5)], [SUN], mix), GOLD, TURF, LEAF, ROCK] }));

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
    for (const [x, y, h, s] of [[400, 110, 30, 7], [410, 134, 30, 8], [398, 186, 28, 9], [90, 108, 30, 4]]) cypress(L, x, y, h, s);
    rock(L, 408, 158, 9, 8, 3); rock(L, 106, 199, 11, 8, 5); rock(L, 366, 203, 10, 7, 6);
    for (const [x, y, r, s] of [[78, 160, 8, 6], [88, 184, 8, 7], [402, 146, 7, 8], [392, 200, 7, 9], [130, 206, 6, 10]]) bush(L, x, y, r, s);
    fence(L, [[70, 156], [72, 172], [80, 186], [94, 196]]); fence(L, [[410, 140], [412, 158], [406, 176], [394, 190], [378, 200]]);
    for (const [x, y] of [[152, 204], [158, 206], [330, 206], [384, 122]]) { L.brush({ z: 0.43, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 3, 3, 4, WALL[5]); L.rect(x - 3, y - 6, 7, 3, RED[2]); L.rect(x - 2, y - 7, 5, 1, RED[3]); L.rect(x - 2, y - 5, 2, 1, PETAL[0]); L.rect(x + 1, y - 6, 2, 1, PETAL[0]); }
    // vines over the lip
    for (let i = 0; i < 26; i++) { const x = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (x - CX) / 179, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (Math.abs(x - CX) > 170) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(x + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'castle', paint(ctx) {
    const L = ctx.layers[play], cx = 240;
    const ink = (z = 0.44) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    // 앞마당: 돌바닥 (게시판 자리), 성문 앞 사열장
    paintSurface(L, shapeEdge(shapeEllipse(cx, 184, 112, 26), { kind: 'wobble', amp: 2, cell: 9, seed: 4 }), formPlane({ origin: [cx, 210], pitch: 45 }), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('tiles', { cell: 6, seed: 3 }) }, { z: 0.537 });
    paintSurface(L, shapeRect(cx - 52, 106, 104, 54), formPlane({ origin: [cx, 160], pitch: 45 }), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('tiles', { cell: 5, seed: 8 }) }, { z: 0.538 });
    // 붉은 융단: 성문에서 게시판 앞까지
    paintSurface(L, shapePoly([cx - 8, 106, cx + 8, 106, cx + 11, 164, cx - 11, 164]), formPlane({ origin: [cx, 164], pitch: 45 }), { ramp: RED, body: 1, occ: 0 }, { z: 0.532 });
    ink(0.53); for (let y = 106; y < 164; y++) { const w = Math.round(8 + (y - 106) * 3 / 58); L.put(cx - w, y, GOLD[2]); L.put(cx + w - 1, y, GOLD[2]); }

    // ---------- 성 ----------
    // 밤에 불이 켜지는 창 (islands.py 의 castle 창 목록과 같다).
    const WINDOWS = [];
    const win = (x, y, w, h, arch = true) => {
      L.rect(x, y, w, h, GLASS[0]); L.rect(x, y, w, Math.max(1, h >> 2), GLASS[1]);
      if (w >= 4) L.rect(x + (w >> 1), y, 1, h, WALL[6]);
      if (arch) for (let k = 0; k < w; k++) L.put(x + k, y - 1 - (k === 0 || k === w - 1 ? 0 : 1), WALL[6]);
      L.rect(x - 1, y + h, w + 2, 1, WALL[6]);
      WINDOWS.push([x, y, w, h]);
    };
    const crenels = (x0, x1, y, c, step = 6) => { for (let x = x0; x < x1; x += step) { L.rect(x, y, 4, 4, c); L.put(x, y, WALL[6]); L.put(x + 1, y, WALL[6]); } };
    /** 총안 밑 돌출부: 작은 받침돌이 늘어선 그늘 띠. */
    const machicolation = (x0, x1, y) => { L.rect(x0, y, x1 - x0, 2, WALL[2]); for (let x = x0; x < x1; x += 3) L.rect(x, y + 2, 2, 1, WALL[1]); };
    const tower = (x, top, w, bot, roof, z, { banner, k = 1.4, slits = true, shield } = {}) => {
      paintSurface(L, shapeRect(x - w / 2, top, w, bot - top), formRound({ of: 'cylinder', box: [x - w / 2, top, w, bot - top], bands: 4, light: [-1, -0.4] }), { ramp: WALL, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x }) }, { z });
      ink(z - 0.016);   // 원기둥은 가운데가 앞으로 볼록해서 무늬는 한참 앞에 그린다
      machicolation(Math.round(x - w / 2) - 1, Math.round(x + w / 2) + 1, top);
      crenels(Math.round(x - w / 2) - 1, Math.round(x + w / 2) + 1, top - 4, WALL[4], 4);
      const h = Math.round(w * k);
      paintSurface(L, shapePoly([x - w / 2 - 3, top - 4, x, top - 4 - h, x + w / 2 + 3, top - 4]), formRound({ of: 'cone', box: [x - w / 2 - 3, top - 4 - h, w + 6, h], bands: 3, light: [-1, -0.4] }), { ramp: roof, body: 3, occ: 0, pattern: patternOf('scales', { cell: 3, seed: x }) }, { z: z - 0.002 });
      ink(z - 0.018);
      L.rect(Math.round(x - w / 2) - 3, top - 5, w + 6, 1, GOLD[2]);   // 지붕 밑 금테
      const apex = top - 4 - h;
      if (apex - 3 >= 0) { L.rect(x, apex - 3, 1, 3, GOLD[3]); L.put(x, apex - 4, GOLD[4]); }   // 꼭대기 장식
      if (apex - 12 >= 0) { L.rect(x, apex - 12, 1, 9, WOOD[1]); L.rect(x + 1, apex - 12, 6, 3, RED[2]); L.rect(x + 1, apex - 10, 4, 1, RED[1]); }
      // 창: 4칸보다 좁으면 마무리 단계에서 지워져서 4칸 폭. 휘장 · 방패와 겹치는 자리는 건너뛴다.
      if (slits) for (let wy = top + 7; wy < bot - 14; wy += 13) {
        if (banner && wy < top + 24) continue
        if (shield && wy + 9 > bot - 28) continue
        win(Math.round(x) - 2, wy, 4, 7, true)
      }
      if (banner) { L.rect(x - 3, top + 5, 7, 16, banner); L.rect(x - 3, top + 5, 7, 1, GOLD[3]); L.rect(x - 1, top + 9, 3, 3, GOLD[3]); L.put(x - 3, top + 21, banner); L.put(x + 3, top + 21, banner); }
      if (shield) { const sy = bot - 26; L.rect(x - 3, sy, 7, 6, BLUE[2]); L.rect(x - 2, sy + 6, 5, 1, BLUE[2]); L.put(x, sy + 7, BLUE[2]); L.rect(x - 3, sy, 7, 1, GOLD[3]); L.rect(x, sy + 1, 1, 5, GOLD[3]); L.rect(x - 2, sy + 3, 5, 1, GOLD[3]); }
      L.rect(Math.round(x - w / 2), bot - 3, w, 3, WALL[1]);   // 밑동 그늘
    };
    /** 담쟁이: 벽 밑동에서 위로 뻗는 덩굴. */
    const ivy = (x, y, n, seed) => { for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.7 + seed) * 2); L.rect(x + dx, y - j, j % 3 ? 2 : 3, 1, LEAF[3 + (j % 2)]); } };

    // 원경 성섬처럼: 가운데 좁고 높은 본성 탑 + 빨간 첨탑, 그 양옆 파란 지붕 탑, 아래는 낮은 성벽과 빨간 지붕 탑.
    const NAVY = rampFrom([0x16285a, 0x2a4a94, 0x4a70c0], 4);
    // 낮은 성벽 (총안 · 돌출부 · 버팀벽)
    paintSurface(L, shapeRect(cx - 110, 82, 220, 26), formFlat(), { ramp: WALL, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 9 }) }, { z: 0.512 });
    ink(0.511); machicolation(cx - 110, cx + 110, 82); crenels(cx - 110, cx + 110, 78, WALL[4]); L.rect(cx - 110, 106, 220, 2, WALL[1]);
    for (const bx of [cx - 84, cx - 66, cx + 64, cx + 82]) L.rect(bx, 88, 2, 18, WALL[2]);
    // 아래 양옆 빨간 지붕 탑 (방패 문장 · 담쟁이)
    tower(cx - 104, 62, 26, 112, ROOF, 0.506, { k: 1.15, shield: true });
    tower(cx + 104, 62, 26, 112, ROOF, 0.506, { k: 1.15, shield: true });
    ink(0.49); ivy(cx - 115, 110, 16, 1); ivy(cx - 94, 110, 10, 2); ivy(cx + 92, 110, 12, 3); ivy(cx + 114, 110, 18, 4);
    // 본성: 좁고 높게 (아래는 성문, 위로 창이 줄지어)
    paintSurface(L, shapeRect(cx - 36, 40, 72, 68), formFlat(), { ramp: WALL, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 11 }) }, { z: 0.508 });
    ink(0.507); machicolation(cx - 36, cx + 36, 40); crenels(cx - 36, cx + 36, 36, WALL[5]);
    for (const px of [cx - 36, cx + 34]) { L.rect(px, 44, 2, 64, WALL[2]); L.rect(px, 44, 1, 64, WALL[6]); }
    L.rect(cx - 36, 63, 72, 1, WALL[6]); L.rect(cx - 36, 64, 72, 1, WALL[1]);
    win(cx - 32, 48, 4, 9); win(cx + 28, 48, 4, 9); win(cx - 32, 70, 4, 9); win(cx + 28, 70, 4, 9);
    // 본성 위 가운데 높은 탑 (장미창 · 창 기둥) 과 빨간 첨탑
    paintSurface(L, shapeRect(cx - 17, 14, 34, 26), formRound({ of: 'cylinder', box: [cx - 17, 14, 34, 26], bands: 4, light: [-1, -0.4] }), { ramp: WALL, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 15 }) }, { z: 0.506 });
    ink(0.49); machicolation(cx - 18, cx + 18, 14); crenels(cx - 18, cx + 18, 10, WALL[5], 4);
    paintSurface(L, shapePoly([cx - 21, 10, cx, -6, cx + 21, 10]), formRound({ of: 'cone', box: [cx - 21, -6, 42, 16], bands: 3, light: [-1, -0.4] }), { ramp: ROOF, body: 3, occ: 0, pattern: patternOf('scales', { cell: 3, seed: 21 }) }, { z: 0.504 });
    ink(0.488); L.rect(cx - 21, 9, 42, 1, GOLD[2]);
    L.rect(cx - 6, 18, 12, 12, GOLD[2]); L.rect(cx - 5, 19, 10, 10, GLASS[0]); L.rect(cx - 3, 20, 6, 8, GLASS[1]); L.rect(cx - 5, 23, 10, 2, GOLD[3]); L.rect(cx - 1, 19, 2, 10, GOLD[3]); L.rect(cx - 1, 23, 2, 2, RED[2]);
    WINDOWS.push([cx - 5, 19, 10, 10]);
    win(cx - 14, 32, 4, 6, false); win(cx + 10, 32, 4, 6, false);
    // 본성 모서리 위 파란 지붕 탑 (원경의 파란 탑)
    for (const sx of [-1, 1]) {
      const x = cx + sx * 30, top = 26, w = 16, bot = 62, h = 20, z = 0.505;
      paintSurface(L, shapeRect(x - w / 2, top, w, bot - top), formRound({ of: 'cylinder', box: [x - w / 2, top, w, bot - top], bands: 4, light: [-1, -0.4] }), { ramp: WALL, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x }) }, { z });
      ink(0.487); machicolation(x - w / 2 - 1, x + w / 2 + 1, top); crenels(x - w / 2 - 1, x + w / 2 + 1, top - 4, WALL[4], 4);
      paintSurface(L, shapePoly([x - w / 2 - 3, top - 4, x, top - 4 - h, x + w / 2 + 3, top - 4]), formRound({ of: 'cone', box: [x - w / 2 - 3, top - 4 - h, w + 6, h], bands: 3, light: [-1, -0.4] }), { ramp: NAVY, body: 2, occ: 0, pattern: patternOf('scales', { cell: 3, seed: x + 3 }) }, { z: z - 0.002 });
      ink(0.486); L.rect(x - w / 2 - 3, top - 5, w + 6, 1, GOLD[2]); L.rect(x, top - 4 - h - 3, 1, 3, GOLD[3]);
      win(x - 2, top + 8, 4, 8); win(x - 2, top + 22, 4, 8);
    }
    // 휘장 (본관 앞)
    for (const bx of [cx - 26, cx + 20]) { L.rect(bx, 46, 7, 28, RED[1]); L.rect(bx, 46, 7, 1, GOLD[3]); L.rect(bx + 2, 52, 3, 5, GOLD[3]); L.rect(bx + 3, 50, 1, 9, GOLD[2]); L.rect(bx, 73, 7, 1, GOLD[2]); L.put(bx, 74, RED[1]); L.put(bx + 6, 74, RED[1]); L.rect(bx + 1, 74, 5, 1, RED[0]); }
    // 성문 위 발코니 (금 난간)
    L.rect(cx - 15, 58, 30, 2, WALL[6]); L.rect(cx - 15, 60, 30, 1, WALL[1]); for (let x = cx - 14; x < cx + 15; x += 3) L.rect(x, 55, 1, 3, GOLD[3]); L.rect(cx - 15, 54, 30, 1, GOLD[2]);
    // 큰 성문
    L.rect(cx - 14, 80, 28, 28, ROCK[1]); for (let y = 70; y < 80; y++) { const w = Math.round(14 * Math.sqrt(1 - ((80 - y) / 11) ** 2)); L.rect(cx - w, y, w * 2, 1, ROCK[1]); }
    L.rect(cx - 11, 80, 22, 28, WOOD[2]); for (let y = 73; y < 80; y++) { const w = Math.round(11 * Math.sqrt(1 - ((80 - y) / 8) ** 2)); L.rect(cx - w, y, w * 2, 1, WOOD[2]); }
    L.rect(cx, 73, 1, 35, WOOD[0]); for (const y of [84, 96]) L.rect(cx - 11, y, 22, 1, WOOD[1]); for (const kx of [cx - 3, cx + 2]) L.rect(kx, 90, 1, 3, GOLD[3]);
    for (let y = 74; y < 106; y += 4) for (const sx of [cx - 9, cx + 8]) L.put(sx, y, GOLD[2]);   // 징
    L.rect(cx - 16, 68, 32, 2, GOLD[2]); L.rect(cx - 4, 63, 8, 6, GOLD[3]); L.rect(cx - 3, 64, 6, 4, RED[2]); L.put(cx, 62, GOLD[4]);
    // 성문 옆 횃불
    for (const tx of [cx - 20, cx + 18]) { L.rect(tx, 86, 2, 6, WOOD[1]); L.rect(tx - 1, 83, 4, 3, PETAL[3]); L.rect(tx, 82, 2, 2, PETAL[2]); }
    globalThis.__WINDOWS = WINDOWS;

    // ---------- 사열하는 기사들 (융단 양옆, 안쪽을 보며 창을 세웠다) ----------
    const knight = (x, y, face) => {
      shadow(L, x + 1, y + 1, 4, 1); ink(0.46);
      L.rect(x - 1, y - 4, 1, 4, ROCK[2]); L.rect(x + 1, y - 4, 1, 4, ROCK[2]);   // 다리
      L.rect(x - 2, y - 10, 5, 6, BLUE[2]); L.rect(x - 2, y - 10, 5, 1, BLUE[3]); L.rect(x, y - 9, 1, 4, GOLD[3]); L.rect(x - 1, y - 8, 3, 1, GOLD[3]);   // 겉옷
      L.rect(x - 2, y - 15, 5, 5, WALL[5]); L.rect(x - 2, y - 15, 5, 1, WALL[6]); L.rect(x + (face > 0 ? 1 : -2), y - 13, 2, 1, ROCK[0]);   // 투구
      L.rect(x, y - 17, 1, 2, RED[2]);   // 깃털
      const sx = x + (face > 0 ? -3 : 3); L.rect(sx, y - 22, 1, 22, WOOD[1]); L.rect(sx, y - 24, 1, 2, WALL[6]);   // 창
      L.rect(x + (face > 0 ? 3 : -4), y - 9, 2, 5, RED[1]);   // 방패
    };
    for (let k = 0; k < 4; k++) { const y = 118 + k * 13; knight(cx - 20 - k, y, 1); knight(cx + 19 + k, y, -1); knight(cx - 32 - k * 2, y, 1); knight(cx + 31 + k * 2, y, -1); }

    // ---------- 정원 (양옆): 산울타리 화단, 꽃, 둥근 정원수, 작은 분수 ----------
    for (const side of [-1, 1]) {
      const gx = cx + side * 106, gy = 140;
      paintSurface(L, shapeEllipse(gx, gy, 42, 22), formPlane({ origin: [gx, gy + 22], pitch: 45 }), { ramp: PATH, body: 3, occ: 0, pattern: patternOf('marks', { amount: 0.2, seed: gx }) }, { z: 0.536 });
      for (const [dx, dy, w, h] of [[-36, -16, 30, 12], [6, -16, 30, 12], [-36, 4, 30, 12], [6, 4, 30, 12]]) {
        const bx = gx + dx, by = gy + dy;
        paintSurface(L, shapeRect(bx, by, w, h), formPlane({ origin: [bx, by + h], pitch: 45 }), { ramp: LEAF, body: 3, occ: 0, pattern: patternOf('clumps', { cell: 3, seed: bx + by }) }, { z: 0.52 });
        ink(0.515); L.rect(bx + 3, by + 3, w - 6, h - 6, TURF[3]);
        for (let k = 0; k < 10; k++) { const fx = bx + 4 + ((k * 7) % (w - 8)), fy = by + 4 + ((k * 3) % (h - 7)); L.rect(fx, fy, 2, 2, k % 3 === 0 ? RED[2] : k % 3 === 1 ? PETAL[1] : PETAL[2]); }
      }
      // 작은 분수
      shadow(L, gx + 1, gy + 2, 7, 2);
      paintSurface(L, shapeEllipse(gx, gy, 7, 3), formFlat(), { ramp: WALL, body: 3, occ: 0 }, { z: 0.47 });
      ink(0.468); L.rect(gx - 5, gy - 1, 10, 2, WATER[1]); L.rect(gx - 1, gy - 8, 2, 7, WALL[5]); L.rect(gx - 3, gy - 9, 6, 1, WALL[5]); L.rect(gx - 1, gy - 11, 2, 2, WATER[2]); L.rect(gx - 3, gy - 8, 1, 2, WATER[2]); L.rect(gx + 2, gy - 8, 1, 2, WATER[2]);
      // 원뿔 정원수
      for (const [tx, ty] of [[gx - 44, gy - 12], [gx + 44, gy - 12], [gx - 44, gy + 14], [gx + 44, gy + 14]]) {
        shadow(L, tx + 1, ty + 1, 5, 2); ink(0.47); L.rect(tx - 1, ty - 3, 2, 4, WOOD[2]);
        paintSurface(L, shapePoly([tx - 6, ty - 3, tx, ty - 22, tx + 6, ty - 3]), formRound({ of: 'cone', box: [tx - 6, ty - 22, 12, 19], bands: 3, light: [-1, -0.4] }), { ramp: PINE, body: 4, occ: 0, pattern: patternOf('clumps', { cell: 3, seed: tx }) }, { z: 0.465 });
      }
    }

    // ---------- 왕실 게시판 (앞마당 가운데): 의뢰 세 장은 게임이 붙인다 (자리 x 219 · 240 · 261, 밑동 y 189) ----------
    { const by = 196; shadow(L, cx + 2, by + 1, 34, 3); ink(0.47);
      for (const px of [cx - 34, cx + 31]) { L.rect(px, by - 34, 3, 35, WOOD[2]); L.rect(px, by - 34, 1, 35, WOOD[4]); L.rect(px - 1, by - 37, 5, 3, GOLD[2]); }
      L.rect(cx - 31, by - 30, 62, 24, WOOD[3]); L.rect(cx - 31, by - 30, 62, 1, WOOD[5]); L.rect(cx - 31, by - 7, 62, 1, WOOD[1]);
      for (let y = by - 27; y < by - 8; y += 4) L.rect(cx - 30, y, 60, 1, WOOD[2]);
      L.rect(cx - 36, by - 40, 72, 6, RED[1]); L.rect(cx - 36, by - 40, 72, 1, RED[2]); L.rect(cx - 36, by - 35, 72, 1, RED[0]); L.rect(cx - 4, by - 41, 8, 8, GOLD[3]); L.rect(cx - 3, by - 40, 6, 6, GOLD[2]); L.rect(cx - 2, by - 39, 1, 1, GOLD[4]); }
    // 등불 기둥
    { ink(0.47); for (const [lx, ly] of [[172, 204], [306, 204], [178, 112], [300, 112]]) { shadow(L, lx + 1, ly + 1, 4, 1); L.rect(lx, ly - 16, 2, 17, ROCK[1]); L.rect(lx - 1, ly - 19, 4, 4, ROCK[0]); L.rect(lx, ly - 18, 2, 2, PETAL[2]); } }
    // 열기구 선착장 (왼쪽): 나무 덱과 매어 둔 열기구
    { const dx = 60, dy = 136;
      paintSurface(L, shapeRect(dx - 40, dy - 6, 64, 12), formPlane({ origin: [dx, dy + 6], pitch: 45 }), { ramp: WOOD, body: 4, occ: 0, pattern: patternOf('boards', { along: 'v', cell: 4, seed: 2 }) }, { z: 0.536 });
      ink(0.53); L.rect(dx - 40, dy + 6, 64, 2, WOOD[1]); for (const px of [dx - 38, dx + 20]) { L.rect(px, dy - 14, 2, 14, WOOD[2]); L.rect(px, dy - 14, 2, 1, WOOD[5]); }
      const bx = dx - 10, top = 62;
      paintSurface(L, shapeEllipse(bx, top + 22, 20, 24), formRound({ of: 'sphere', box: [bx - 20, top - 2, 40, 48], bands: 4, light: [-1, -0.5] }), { ramp: RED, body: 2, occ: 0 }, { z: 0.47 });
      ink(0.44); for (const o of [-12, 0, 12]) for (let y = top + 1; y < top + 44; y++) { const w = 20 * Math.sqrt(Math.max(0, 1 - ((y - top - 22) / 24) ** 2)); L.rect(Math.round(bx + o * w / 20) - 1, y, 2, 1, o === 0 ? GOLD[3] : PETAL[0]); }
      L.rect(bx - 10, top + 24, 20, 3, GOLD[3]);
      for (const [x0, x1] of [[bx - 9, bx - 5], [bx + 9, bx + 5]]) for (let y = top + 44; y < top + 56; y++) L.put(Math.round(x0 + (x1 - x0) * (y - top - 44) / 12), y, WOOD[1]);
      L.rect(bx - 6, top + 56, 12, 8, WOOD[3]); L.rect(bx - 6, top + 56, 12, 1, WOOD[5]); L.rect(bx - 6, top + 60, 12, 1, WOOD[1]);
      for (let k = 0; k < 14; k++) L.put(bx + 6 + k, top + 62 + Math.round(k * 0.6), WALL[3]); }
  } },
  { name: 'near', paint(ctx) { // clouds drifting across the island's foot: they hide the cliff's lower edge
    const L = ctx.layers[play];
    bakeOcclusion(L, { reach: 2, contact: 0.6, crevice: 0.4 });
    const seed = ctx.seed;
    for (let i = 0; i < 170; i++) { const x = Math.round(34 + hash2(i, 1, seed) * 412), y = Math.round(90 + hash2(i, 2, seed) * 112); if (Math.abs(x - CX) > rim(y) - 8 || (x > 92 && x < 392 && y < 210) || (x < 110 && y < 150)) continue; i % 5 ? tuft(L, x, y, 0.53) : flower(L, x, y, PETAL[i % 3], 0.53); }
    for (const [x, y, rx, ry, k] of [[-4, 262, 46, 24, 1], [70, 272, 44, 20, 2], [128, 266, 34, 16, 3], [196, 276, 52, 20, 4], [262, 268, 30, 15, 5], [318, 276, 50, 22, 6], [384, 264, 40, 19, 7], [446, 268, 46, 27, 8], [488, 250, 24, 18, 9]])
      crownMass(L.brush({ z: 0.3 - k * 0.004, occ: 0, mat: 0 }), { surface: true, x, y, rx, ry, ramp: CLOUD, body: 1, clumps: 5, shade: 0.3, lit: 0.35, seed: k });
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
