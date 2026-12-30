// @ts-check
// 버섯섬: 이끼 낀 축축한 섬. 뒤쪽 바위산에 돌로 막힌 동굴 입구 (막는 돌은 앱이 그린다), 마당은 버섯 통나무 자리,
// 둘레에 커다란 버섯 · 고사리 · 쓰러진 통나무, 오른쪽 뒤에 버섯 지붕 오두막. 광산섬 장면 (mine-scene) 을 바탕으로 했다.
import { createApp, setFrame, bakeScene, buildPalette, registerPalette, layerStack, keyLight, mergeEnv, withUrlEnv, rampFrom, mixRamps,
  Plate, skyGradient, cloudField, shapeRect, shapePoly, shapeEllipse, shapeBlob, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRelief, formRidged,
  patternOf, patternSum, paintSurface, crownMass, treeTrunk, bakeOcclusion, hash2 } from './engine/pixelcore.js';

const W = 480, H = 270;
setFrame(W, H);
const SKYT = rampFrom([0x4ba3ea, 0x7cc4f6, 0xb4e2fb, 0xe2f5fc], 9);
const CLOUD = rampFrom([0xa9cdee, 0xd3e8f8, 0xf6fbff, 0xffffff], 4);
const TURF = rampFrom([0x173a34, 0x2e6446, 0x4a8a52, 0x72ac62, 0xa6d282], 9);
const MOSS = rampFrom([0x163a30, 0x2c6440, 0x4c8c48, 0x7cb85a, 0xb0dc7c], 9);
const LEAF = rampFrom([0x123426, 0x24603a, 0x3e8a40, 0x72b850, 0xb0e070], 9);
const ROCK = rampFrom([0x2e2a3a, 0x524a5a, 0x7e7280, 0xa89ca4, 0xd6ccc8], 8);
const WOOD = rampFrom([0x3a2224, 0x6a4030, 0xa06c44, 0xd0a06c], 7);
const BARK = rampFrom([0x2a1c1c, 0x4e3428, 0x7a5638, 0xa88058], 7);
const STEM = rampFrom([0x8a7a68, 0xc8b89c, 0xeee0c4, 0xfffaea], 7);
const CAP = rampFrom([0x6a1424, 0xb02e30, 0xe25a44, 0xff9a70], 8);
const PURP = rampFrom([0x2e1a4a, 0x56348a, 0x8a5cc8, 0xc49af0, 0xf0deff], 8);
const TAN = rampFrom([0x5e3a22, 0x9a6438, 0xcc9458, 0xf0c888], 7);
const PATH = rampFrom([0x4e3c2e, 0x7c6248, 0xa88a64, 0xd0b88c], 7);
const WATER = rampFrom([0x1e5a7a, 0x3c90b0, 0x88cce0, 0xe0f8ff], 6);
const PETAL = [0xffffff, 0xffd0e4, 0xffe98a, 0xffb82e], GLASS = rampFrom([0x2c5a94, 0x6cb4e8, 0xd4f2fc], 4);

const stack = layerStack({ planes: 1, near: 0, sky: true, haze: { color: 0xbfe2f6, from: 0.3, to: 0.3 } });
const play = stack.layers.find((l) => l.parallax === 1)?.name ?? 'surface';
let ENV = stack.apply({ ambient: { near: [0.34, 0.37, 0.43], far: [0.5, 0.56, 0.64] }, sun: { color: [1, 0.94, 0.8], intensity: 1.15 }, litClamp: 1, bloom: { halo: 0 }, palette: 'farm' });
ENV = withUrlEnv(mergeEnv(ENV, keyLight({ azimuth: 125, elevation: 52 })));
const SUN = ENV.sun.color.map((c) => c * 1.15 * 1.5), mix = { fill: ENV.ambient.near, steps: 7, from: 0, to: 1, litClamp: 1 };
registerPalette('farm', buildPalette({ ramps: [SKYT, CLOUD, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), MOSS.slice(1, 8), LEAF.slice(1, 8), ROCK.slice(1, 7), WOOD.slice(0, 6), BARK.slice(0, 6), STEM.slice(1, 6), CAP.slice(1, 7), PURP.slice(1, 7), TAN.slice(1, 6), PATH.slice(1, 6)], [SUN], mix), TURF, ROCK, PURP] }));

const CX = 240;
const rim = (y) => { const v = (y - 139) / 72; return Math.abs(v) >= 1 ? 0 : 180 * Math.pow(1 - Math.abs(v) ** 2.6, 1 / 2.6); };
const turfPts = []; for (let y = 67; y <= 211; y += 4) turfPts.push(CX + rim(y), y); for (let y = 211; y >= 67; y -= 4) turfPts.push(CX - rim(y), y);

const up = (L, z) => L.brush({ z, occ: 0, nx: 0, ny: -0.45, mat: 0 });
let KEEP = (x, y) => {};
const dot = (L, x, y, c) => { L.put(x, y, c); KEEP(x, y); };
function tuft(L, x, y, z) { up(L, z); dot(L, x, y, MOSS[2]); dot(L, x + 2, y, MOSS[2]); dot(L, x + 1, y + 1, MOSS[2]); dot(L, x, y - 1, MOSS[6]); dot(L, x + 2, y - 1, MOSS[6]); }
function tiny(L, x, y, z, c) { up(L, z); dot(L, x, y, STEM[4]); dot(L, x, y + 1, STEM[3]); dot(L, x - 1, y - 1, c); dot(L, x, y - 1, c); dot(L, x + 1, y - 1, c); }
function shadow(L, x, y, rx, ry) { const s = shapeEllipse(x, y, rx, ry); paintSurface(L, s, formFlat(), { ramp: TURF, body: 2, pattern: null }, { z: 0.535 }); }

/** 커다란 버섯: 기둥 + 둥근 갓 (아래 주름은 어둡게), 갓에 흰 점. */
function shroom(L, x, y, h, r, ramp, seed, spots = true, z = 0.46) {
  shadow(L, x + 3, y, r * 0.9, Math.max(3, r * 0.22));
  const sw = Math.max(4, Math.round(r * 0.38));
  paintSurface(L, shapeRect(x - sw / 2, y - h, sw, h), formRound({ of: 'cylinder', box: [x - sw / 2, y - h, sw, h], bands: 3 }), { ramp: STEM, body: 4, occ: 0 }, { z });
  const cy = y - h;
  paintSurface(L, shapeEllipse(x, cy + 1, r * 0.92, r * 0.22), formFlat(), { ramp: STEM, body: 1, occ: 0 }, { z: z - 0.002 });
  const cap = shapeOp(shapeEdge(shapeEllipse(x, cy, r, r * 0.72), { kind: 'wobble', amp: 1, cell: 5, seed }), shapeRect(x - r - 2, cy - r - 2, r * 2 + 4, r + 2 + Math.round(r * 0.12)), 'and');
  paintSurface(L, cap, formRound({ of: 'sphere', box: [x - r, cy - r * 0.8, r * 2, r * 1.3], bands: 4, tilt: [0.6, -0.5] }), { ramp, body: 5, occ: 0 }, { z: z - 0.004 });
  if (spots) { L.brush({ z: z - 0.006, occ: 0, nx: -0.3, ny: -0.6 }); for (let i = 0; i < Math.round(r / 2.2); i++) { const a = -Math.PI * (0.15 + 0.7 * hash2(i, 3, seed)), d = r * (0.3 + 0.5 * hash2(i, 4, seed)), sx = Math.round(x + Math.cos(a) * d), sy = Math.round(cy + Math.sin(a) * d * 0.62); const s = i % 2 ? 2 : 3; L.rect(sx, sy, s, s - 1, STEM[6]); KEEP(sx, sy); } }
}
function fern(L, x, y, r, seed) {
  crownMass(L.brush({ z: 0.44, occ: 0 }), { x, y: y - r * 0.55, rx: r, ry: r * 0.6, ramp: LEAF, body: 4, clumps: 5, gaps: 0.12, marks: 0.25, seed });
}
function boulder(L, x, y, rx, ry, seed) {
  const s = shapeOp(shapeBlob(x, y - ry * 0.55, rx, ry, { amp: 0.16, seed }), shapeRect(x - rx - 3, y - ry * 2 - 3, rx * 2 + 6, ry * 2 + 4), 'and');
  shadow(L, x + 2, y, rx + 1, 3);
  paintSurface(L, s, formRound({ of: 'sphere', box: [x - rx, y - ry * 1.6, rx * 2, ry * 2], bands: 3, tilt: [0.6, -0.4] }), { ramp: ROCK, body: 5, pattern: patternOf('cells', { cell: 6, cracks: 0.2, seed }), occ: 0 }, { z: 0.45 });
  paintSurface(L, shapeEdge(shapeOp(shapeEllipse(x - 1, y - ry * 1.4, rx * 0.8, ry * 0.5), s, 'and'), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed }), formFlat(), { ramp: MOSS, body: 4, occ: 0 }, { z: 0.445 });
}
/** 쓰러진 통나무: 이끼가 덮이고 작은 버섯이 돋았다. */
function log(L, x, y, len, seed) {
  shadow(L, x + len / 2, y + 1, len / 2 + 2, 3);
  paintSurface(L, shapeRect(x, y - 8, len, 8), formRound({ of: 'cylinder', box: [x, y - 8, len, 8], bands: 3, axis: 'x' }), { ramp: BARK, body: 4, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [8, 2], amount: 0.3, seed }) }, { z: 0.46 });
  paintSurface(L, shapeEllipse(x + len, y - 4, 3, 4), formFlat(), { ramp: TAN, body: 3, occ: 0 }, { z: 0.458 });
  paintSurface(L, shapeEdge(shapeRect(x + 2, y - 9, len - 6, 3), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed }), formFlat(), { ramp: MOSS, body: 4, occ: 0 }, { z: 0.457 });
  for (let i = 0; i < 3; i++) tiny(L, Math.round(x + 5 + i * (len - 10) / 2), y - 10, 0.455, i % 2 ? CAP[3] : TAN[3]);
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
    const drift = (F) => { const n = Math.sin(F.u * 0.021 + 1.3) + Math.sin(F.v * 0.07 + F.u * 0.013) + Math.sin(F.u * 0.05 - F.v * 0.11); return n > 1.3 ? 1 : n < -1.6 ? -1 : 0; };
    paintSurface(L, s, formPlane({ origin: [CX, 211], pitch: 45 }), { ramp: TURF, body: 4, occ: 0, pattern: drift }, { z: 0.545 });
    // 다리에서 마당으로 들어오는 흙길
    paintSurface(L, shapeEdge(shapePoly([60, 132, 84, 128, 104, 124, 124, 126, 128, 134, 104, 136, 84, 140, 60, 142]), { kind: 'wobble', amp: 2, cell: 9, seed: seed + 3 }), formPlane({ origin: [224, 88], pitch: 45 }), { ramp: PATH, body: 4, occ: 0 }, { z: 0.539 });
  } },
  { name: 'yard', paint(ctx) {
    const L = ctx.layers[play], cx = 240;
    const ink = (z = 0.44) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    // 부엽토 마당: 버섯 통나무를 놓을 자리. 낙엽 부스러기와 이끼가 섞여 있다.
    paintSurface(L, shapeEdge(shapeEllipse(cx, 156, 150, 46), { kind: 'wobble', amp: 3, cell: 9, seed: 4 }), formPlane({ origin: [cx, 202], pitch: 45 }), { ramp: PATH, body: 3, occ: 0, pattern: patternOf('marks', { amount: 0.4, seed: 3 }) }, { z: 0.537 });
    ink(0.533); for (let i = 0; i < 90; i++) { const a = hash2(i, 1, 6) * Math.PI * 2, r = 0.15 + hash2(i, 2, 6) * 0.8, x = Math.round(cx + Math.cos(a) * 142 * r), y = Math.round(156 + Math.sin(a) * 40 * r); L.rect(x, y, 2, 1, i % 3 ? TAN[1 + (i % 2)] : MOSS[3]); }
    // 바위산과 동굴 입구 (막는 돌은 앱이 그린다: 여기엔 어두운 입구만)
    const hill = shapeEdge(shapePoly([148, 106, 166, 72, 194, 52, 224, 40, 258, 42, 288, 54, 314, 74, 334, 106]), { kind: 'wobble', amp: 3, cell: 8, seed: 11 });
    paintSurface(L, hill, formRelief({ shape: hill, round: 8, bumps: [[0.06, 3], [0.15, 1.2]], facets: 5, seed: 11 }), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('cells', { cell: 9, cracks: 0.35, seed: 11 }) }, { z: 0.5 });
    // 이끼가 흘러내린 자국
    for (let i = 0; i < 14; i++) { const x = Math.round(160 + i * 12 + hash2(i, 7, 2) * 6), top = Math.round(48 + Math.abs(x - 240) * 0.45), n = 6 + Math.round(hash2(i, 8, 2) * 14); for (let j = 0; j < n; j++) { L.brush({ z: 0.497, occ: 0, nx: -0.2, ny: -0.3 }); L.rect(x + Math.round(Math.sin(j * 0.7 + i)), top + j, j < n - 3 ? 3 : 1, 1, MOSS[3 + ((j >> 1) % 2)]); } }
    for (const [x, y, r, s] of [[184, 62, 6, 1], [208, 48, 5, 2], [276, 52, 6, 3], [302, 70, 5, 4], [166, 86, 5, 5]]) crownMass(L.brush({ z: 0.495, occ: 0 }), { x, y, rx: r, ry: r * 0.6, ramp: MOSS, body: 4, clumps: 3, gaps: 0.05, marks: 0.15, seed: s });
    ink(0.49); L.rect(cx - 14, 84, 28, 22, ROCK[0]); for (let y = 74; y < 84; y++) { const w = Math.round(14 * Math.sqrt(1 - ((84 - y) / 11) ** 2)); L.rect(cx - w, y, w * 2, 1, ROCK[0]); }
    L.rect(cx - 10, 86, 20, 20, 0x1a1420);
    // 입구 둘레의 돌 아치
    for (let k = 0; k < 13; k++) { const a = Math.PI * (k / 12), sx = Math.round(cx - Math.cos(a) * 17), sy = Math.round(90 - Math.sin(a) * 17); ink(0.486); L.rect(sx - 2, sy - 2, 5, 4, ROCK[3 + (k % 2)]); L.rect(sx - 2, sy - 2, 5, 1, ROCK[5]); L.rect(sx - 2, sy + 1, 5, 1, ROCK[1]); }
    for (const px of [cx - 19, cx + 15]) { ink(0.486); L.rect(px, 90, 4, 16, ROCK[3]); L.rect(px, 90, 1, 16, ROCK[5]); L.rect(px + 3, 90, 1, 16, ROCK[1]); }
    // 입구 옆 빛나는 보라 버섯 (밤에 켜진다)
    for (const [x, y, s] of [[cx - 26, 106, 0], [cx - 30, 104, 1], [cx + 25, 106, 2], [cx + 29, 105, 3]]) { ink(0.48); L.rect(x, y - 3, 1, 3, STEM[4]); L.rect(x - 1 - (s % 2), y - 5, 3 + (s % 2) * 2, 2, PURP[4]); L.rect(x - (s % 2), y - 5, 1, 1, PURP[6]); KEEP(x, y - 5); }
    // 버섯 지붕 오두막 (오른쪽 뒤)
    { const hx = 370, hy = 112; shadow(L, hx + 2, hy + 1, 18, 3);
      paintSurface(L, shapeRect(hx - 11, hy - 14, 22, 15), formRound({ of: 'cylinder', box: [hx - 11, hy - 14, 22, 15], bands: 3 }), { ramp: STEM, body: 4, occ: 0 }, { z: 0.48 });
      const cap = shapeOp(shapeEllipse(hx, hy - 14, 20, 14), shapeRect(hx - 22, hy - 30, 44, 17), 'and');
      paintSurface(L, cap, formRound({ of: 'sphere', box: [hx - 20, hy - 28, 40, 18], bands: 4, tilt: [0.6, -0.5] }), { ramp: CAP, body: 5, occ: 0 }, { z: 0.475 });
      ink(0.47); for (const [sx, sy, s] of [[hx - 12, hy - 20, 3], [hx - 2, hy - 25, 4], [hx + 8, hy - 19, 3], [hx + 13, hy - 23, 2], [hx - 7, hy - 26, 2]]) { L.rect(sx, sy, s, s - 1, STEM[6]); KEEP(sx, sy); }
      L.rect(hx - 3, hy - 9, 6, 10, WOOD[1]); L.rect(hx - 2, hy - 8, 4, 9, WOOD[3]); L.rect(hx - 9, hy - 10, 4, 4, WOOD[1]); L.rect(hx - 8, hy - 9, 2, 2, GLASS[1]); L.rect(hx + 5, hy - 10, 4, 4, WOOD[1]); L.rect(hx + 6, hy - 9, 2, 2, GLASS[1]); }
    // 물통과 분무 물뿌리개 (왼쪽 뒤)
    { const bx = 108, by = 106; shadow(L, bx + 2, by + 1, 12, 2); ink(0.47);
      L.rect(bx - 9, by - 12, 12, 13, WOOD[2]); L.rect(bx - 9, by - 12, 12, 1, WOOD[4]); for (const yy of [by - 9, by - 3]) L.rect(bx - 9, yy, 12, 1, ROCK[2]); L.rect(bx - 8, by - 12, 10, 2, WATER[2]); L.rect(bx - 7, by - 12, 3, 1, WATER[3]);
      L.rect(bx + 5, by - 7, 7, 8, ROCK[3]); L.rect(bx + 5, by - 7, 7, 1, ROCK[5]); L.rect(bx + 11, by - 9, 4, 2, ROCK[3]); L.rect(bx + 7, by - 10, 3, 3, ROCK[2]); }
    // 등불 기둥 (앞)
    for (const [lx, ly] of [[210, 202], [272, 202]]) { ink(0.47); shadow(L, lx + 1, ly + 1, 4, 1); L.rect(lx, ly - 16, 2, 17, WOOD[1]); L.rect(lx - 1, ly - 19, 4, 4, WOOD[0]); L.rect(lx, ly - 18, 2, 2, PETAL[2]); }
  } },
  { name: 'growth', paint(ctx) {
    const L = ctx.layers[play];
    // 섬 둘레의 커다란 버섯들 (빨강 · 보라 · 갈색)
    shroom(L, 150, 80, 22, 13, CAP, 1); shroom(L, 136, 90, 12, 8, TAN, 2, false);
    shroom(L, 406, 124, 26, 15, PURP, 3); shroom(L, 410, 140, 13, 8, CAP, 4);
    shroom(L, 400, 190, 20, 12, TAN, 5, false); shroom(L, 92, 192, 18, 11, PURP, 6); shroom(L, 76, 168, 11, 7, CAP, 7);
    shroom(L, 342, 86, 10, 7, CAP, 8); shroom(L, 196, 78, 8, 6, PURP, 9);
    boulder(L, 356, 204, 10, 7, 2); boulder(L, 120, 206, 9, 6, 5);
    log(L, 300, 82, 26, 3); log(L, 380, 162, 22, 4);
    for (const [x, y, r, s] of [[176, 82, 7, 1], [280, 82, 6, 2], [80, 150, 8, 6], [104, 200, 7, 7], [404, 168, 7, 8], [380, 202, 7, 9], [150, 208, 6, 10], [330, 208, 6, 11]]) fern(L, x, y, r, s);
    for (const [x, y, c] of [[160, 204, CAP[3]], [166, 206, TAN[3]], [318, 206, PURP[4]], [326, 205, CAP[3]], [384, 124, TAN[3]], [96, 120, CAP[3]], [416, 176, PURP[4]]]) tiny(L, x, y, 0.43, c);
    // 넝쿨이 섬 가장자리로 늘어진다
    for (let i = 0; i < 26; i++) { const x = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (x - CX) / 179, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (Math.abs(x - CX) > 170) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(x + dx, y0 + j, j < n - 4 ? 4 : 2, 1, MOSS[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'bridge', paint(ctx) { // 광산에서 건너오는 줄다리
    const L = ctx.layers[play], sag = (x) => Math.round(7 * Math.sin(Math.PI * Math.min(1, (x + 30) / 96)));
    for (let x = 0; x < 67; x++) { const y = 130 + sag(x); L.brush({ z: 0.5, occ: 0, nx: 0, ny: -0.5 }); if (x % 5 !== 4) { L.rect(x, y, 1, 8, WOOD[4 + ((x / 5 | 0) % 2)]); L.put(x, y, WOOD[6]); L.brush({ ny: 0.4 }).rect(x, y + 8, 1, 2, WOOD[1]); }
      const r = 118 + Math.round(9 * Math.sin(Math.PI * ((x + 16) % 33) / 33)); L.brush({ z: 0.49, occ: 0, nx: 0, ny: -0.3 }); L.rect(x, r, 1, 2, STEM[4]); L.rect(x, r + 15, 1, 2, STEM[4]); if (x % 8 === 0) { L.rect(x, r, 1, y - r, STEM[3]); } }
    for (const px of [16, 49, 65]) for (const dy of [0, 12]) { L.brush({ z: 0.485, occ: 0, nx: 0, ny: 0 }); L.rect(px, 115 + dy, 4, 20, WOOD[3]); L.rect(px, 115 + dy, 4, 2, WOOD[6]); L.rect(px + 3, 117 + dy, 1, 18, WOOD[1]); }
  } },
  { name: 'near', paint(ctx) {
    const L = ctx.layers[play];
    bakeOcclusion(L, { reach: 2, contact: 0.6, crevice: 0.4 });
    const seed = ctx.seed;
    for (let i = 0; i < 170; i++) { const x = Math.round(34 + hash2(i, 1, seed) * 412), y = Math.round(90 + hash2(i, 2, seed) * 112); if (Math.abs(x - CX) > rim(y) - 8 || Math.hypot(x - 240, (y - 156) * 3.2) < 150) continue; i % 6 ? tuft(L, x, y, 0.53) : tiny(L, x, y, 0.53, [CAP[3], PURP[4], TAN[3]][i % 3]); }
    for (const [x, y, rx, ry, k] of [[-4, 262, 46, 24, 1], [70, 272, 44, 20, 2], [128, 266, 34, 16, 3], [196, 276, 52, 20, 4], [262, 268, 30, 15, 5], [318, 276, 50, 22, 6], [384, 264, 40, 19, 7], [446, 268, 46, 27, 8], [488, 250, 24, 18, 9]])
      crownMass(L.brush({ z: 0.3 - k * 0.004, occ: 0, mat: 0 }), { surface: true, x, y, rx, ry, ramp: CLOUD, body: 1, clumps: 5, shade: 0.3, lit: 0.35, seed: k });
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
