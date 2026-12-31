// @ts-check
import { createApp, setFrame, bakeScene, buildPalette, registerPalette, layerStack, keyLight, mergeEnv, withUrlEnv, rampFrom, litRamp, mixRamps,
  Plate, skyGradient, cloudField, shapeRect, shapePoly, shapeEllipse, shapeBlob, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRelief, formRidged,
  patternOf, patternSum, paintSurface, crownMass, treeTrunk, bakeOcclusion, rampAt, Z, OCC_CAST, hash2 } from './engine/pixelcore.js';
import { makeKit } from './kit.js';

/** 집의 단계 (왕궁 작위): 0 오두막 · 1 2층 큰 집 (남작 · 자작) · 2 정원 딸린 저택 (백작 · 후작) · 3 대저택 (공작). farm.png 는 0, farm_t1~3.png 는 1~3.
 * 주소 ?tier=0~3&theme=west|hanok 로 고른다 (없으면 0 · west). 한옥: 0 초가삼간 · 1 일자 기와집 · 2 안채 · 사랑채 · 행랑채 · 3 팔작지붕 대갓집과 솟을대문. */
const Q = new URLSearchParams(globalThis.location?.search ?? '');
const TIER = Number(Q.get('tier') ?? 0);
const THEME = Q.get('theme') ?? 'west';
const HANOK = THEME === 'hanok';
/** 일본풍 · 중국풍 · 사막: kits/<테마>.js 의 farmTier 가 집 단계와 마당을 그린다. */
const OTHER = THEME !== 'west' && !HANOK;
/** ?lower=118: 섬을 아래로 그만큼 넓혀 찍는다 (두 번째 밭 땅, tools/pixel-art/farm_lower.py). 옆면은 곧게 내려가고 앞쪽 가장자리 · 절벽 · 폭포가 함께 내려간다. */
const LOW = Number(Q.get('lower') ?? 0);
const W = 480, H = 270 + LOW;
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
const SLATE = rampFrom([0x22305a, 0x34508a, 0x4a6cb0, 0x6a88c4], 6);
const PURP = rampFrom([0x3a1c5a, 0x6a3a9a, 0x9a64d0], 4);
const GIWA = rampFrom([0x1e222c, 0x343a48, 0x505868, 0x7a8494, 0xaab4c0], 7);
const HANJI = rampFrom([0x8c8270, 0xcfc4ac, 0xf0e8d4, 0xfffcf2], 6);
const THATCH = rampFrom([0x5a3c1c, 0x8c6630, 0xc49c54, 0xe8c87c, 0xfbe6aa], 7);
const TEAL = rampFrom([0x1c4a44, 0x2e7a68, 0x4fb08e, 0x8ad8b4], 5);
const ONGGI = rampFrom([0x2e1810, 0x54301e, 0x7a4630, 0xa86a48, 0xe0b090], 5);
const RED = rampFrom([0x8a1c2c, 0xe03c3c, 0xff8a70], 5), PETAL = [0xffffff, 0xffd0e4, 0xffe98a, 0xffb82e], GLASS = rampFrom([0x2c5a94, 0x6cb4e8, 0xd4f2fc], 4);

const stack = layerStack({ planes: 1, near: 0, sky: true, haze: { color: 0xbfe2f6, from: 0.3, to: 0.3 } });
const far = stack.planes[0].name, play = stack.layers.find((l) => l.parallax === 1)?.name ?? 'surface';
let ENV = stack.apply({ ambient: { near: [0.34, 0.37, 0.43], far: [0.5, 0.56, 0.64] }, sun: { color: [1, 0.94, 0.8], intensity: 1.15 }, litClamp: 1, bloom: { halo: 0 }, palette: 'farm' });
ENV = withUrlEnv(mergeEnv(ENV, keyLight({ azimuth: 125, elevation: 52 })));
const SUN = ENV.sun.color.map((c) => c * 1.15 * 1.5), mix = { fill: ENV.ambient.near, steps: 7, from: 0, to: 1, litClamp: 1 };
const K = OTHER ? makeKit({ TURF, LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS, WALL }, (L, x, y, rx, ry) => shadow(L, x, y, rx, ry), (x, y) => KEEP(x, y)) : null;
const KR = K?.ramps();
// 한옥 지붕도 kit 의 기와 한 장씩 그리는 지붕으로.
const KH = HANOK ? makeKit({ TURF, LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS, WALL }, (L, x, y, rx, ry) => shadow(L, x, y, rx, ry), (x, y) => KEEP(x, y)) : null;
if (KH) giwa = (L, x0, e, w, rh, z, o = {}) => KH.roof(L, x0, e, w, rh, z, o);
registerPalette('farm', buildPalette({ ramps: K
  ? [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ...KR.lit, WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK, WALL, ...KR.flat]
  : HANOK
  ? [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), GIWA.slice(0, 6), HANJI.slice(1, 6), WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK, THATCH, TEAL, ONGGI, GIWA]
  : [SKYT, CLOUD, RED, PETAL, GLASS, WATER, ...mixRamps([TURF.slice(1, 8), LEAF.slice(1, 8), PINE.slice(1, 7), ROCK.slice(1, 7), ROOF.slice(1, 7), WALL.slice(1, 6), WOOD.slice(0, 6), PATH.slice(1, 6)], [SUN], mix), TURF, LEAF, ROCK, ...(TIER > 0 ? [GOLD, ...mixRamps([SLATE.slice(0, 5)], [SUN], mix), PURP] : [])] }));

const CX = 240, TOP = 62, BOT = 208;
// island outline: a wide superellipse, flat along the front
const rim = (y) => { const v = ((y <= 139 ? y : y <= 139 + LOW ? 139 : y - LOW) - 139) / 72; return Math.abs(v) >= 1 ? 0 : 214 * Math.pow(1 - Math.abs(v) ** 2.6, 1 / 2.6); };
/** 넓어진 옆면 (y 139 ~ 139 + LOW) 은 곧은 줄이 아니라 살짝 들어갔다 나오는 물결: 양 끝에서 0 이라 위 · 아래 곡선과 이어진다. k: 0 왼쪽 · 1 오른쪽. */
const sway = (y, k) => { if (!LOW || y <= 139 || y >= 139 + LOW) return 0; const t = (y - 139) / LOW, env = Math.sin(Math.PI * t) ** 1.6; return env * (k ? 5 * Math.sin(Math.PI * t * 1.3 + 0.4) - 1 : -4 * Math.sin(Math.PI * t * 1.1 + 0.2) - 2); };
const rimSide = (y, k) => rim(y) + sway(y, k);
const turfPts = []; for (let y = 67; y <= 211 + LOW; y += 4) turfPts.push(CX + rimSide(y, 1), y); for (let y = 211 + LOW; y >= 67; y -= 4) turfPts.push(CX - rimSide(y, 0), y);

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

/* ---------- 한옥 ---------- */
const inkAt = (L, z) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
/** 기와지붕: 처마 끝이 버선코처럼 들린다. 벽 x0..x0+w 위, 처마 높이 e, 지붕 높이 rh, over 처마 내밈, lift 처마 들림, hip 용마루 들여쓰기. */
function giwa(L, x0, e, w, rh, z, { over = 7, lift = 3, hip = 10, dan = false } = {}) {
  const l = x0 - over, r = x0 + w + over, n = 24, eave = [];
  const ey = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - Math.round(lift * d ** 4); };
  for (let i = 0; i <= n; i++) { const x = l + (r - l) * (i / n); eave.push(x, ey(x)); }
  const xa = l + over + hip, xb = r - over - hip;
  paintSurface(L, shapePoly([...eave, xb, e - rh, xa, e - rh]), formRidged(formPlane({ origin: [x0, e + 2], pitch: 42 }), { along: 'u', period: 3, profile: 'round', jitter: 0.15, seed: x0 }), { ramp: GIWA, body: 3, occ: 0 }, { z });
  inkAt(L, z - 0.004);
  for (let x = Math.ceil(l); x <= Math.floor(r); x++) { L.put(x, ey(x), x % 2 ? GIWA[5] : GIWA[2]); }     // 막새 줄
  L.rect(xa - 2, e - rh - 2, xb - xa + 4, 3, GIWA[1]); L.rect(xa - 1, e - rh + 1, xb - xa + 2, 1, HANJI[4]);  // 용마루 · 양성
  L.rect(xa - 5, e - rh - 4, 3, 3, GIWA[1]); L.rect(xb + 2, e - rh - 4, 3, 3, GIWA[1]);                    // 치미 (들린 끝)
  for (let x = x0 - 3; x <= x0 + w + 3; x += 2) L.put(x, e + 3, WOOD[1]);                                    // 서까래 끝
  if (dan) for (let x = x0 - 2; x <= x0 + w + 2; x++) { L.put(x, e + 4, (x >> 1) % 3 === 0 ? RED[1] : TEAL[2]); L.put(x, e + 5, (x >> 1) % 2 ? TEAL[1] : TEAL[3]); }  // 단청
}
/** 초가지붕: 볏짚을 둥글게 덮고 새끼줄로 엮었다. */
function thatch(L, x0, e, w, rh, z) {
  const l = x0 - 7, r = x0 + w + 7, arc = [];
  const ay = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - rh * Math.pow(Math.max(0, 1 - d ** 2.4), 0.55); };
  for (let i = 0; i <= 24; i++) { const x = l + (r - l) * (i / 24); arc.push(x, ay(x)); }
  paintSurface(L, shapeEdge(shapePoly([...arc, r, e + 4, l, e + 4]), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed: x0 }), formRound({ of: 'cylinder', box: [l, e + 2 - rh, r - l, rh + 3], bands: 3, light: [-1, -0.5] }), { ramp: THATCH, body: 3, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [3, 6], amount: 0.35, seed: x0 }) }, { z });
  inkAt(L, z - 0.004);
  for (let x = Math.ceil(l) + 2; x < r - 1; x++) for (let y = Math.ceil(ay(x)) + 1; y <= e + 2; y++) if ((x + y) % 9 === 0 || (x - y + 90) % 9 === 0) L.put(x, y, THATCH[1]);   // 새끼줄
  L.rect(Math.round((l + r) / 2) - 6, Math.round(e + 2 - rh) - 1, 13, 2, THATCH[2]);
  L.rect(Math.ceil(l) + 1, e + 2, Math.floor(r - l) - 2, 2, THATCH[1]); L.rect(Math.ceil(l) + 2, e + 4, Math.floor(r - l) - 4, 1, THATCH[0]);   // 처마 끝 그늘
}
/** 벽: 기둥과 창호. bays 칸, doors 창호문 칸, earth 흙벽 (초가). */
function hwall(L, x0, b, w, h, z, bays, { doors = [], earth = false } = {}) {
  paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? PATH : HANJI, body: earth ? 3 : 4, occ: 0, pattern: patternOf('marks', { amount: 0.25, seed: x0 }) }, { z });
  inkAt(L, z - 0.002);
  const bw = w / bays;
  for (let i = 0; i < bays; i++) {
    const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw);
    if (doors.includes(i)) { L.rect(x + 2, b - h + 3, xe - x - 3, h - 4, WOOD[1]); L.rect(x + 3, b - h + 4, xe - x - 5, h - 6, HANJI[4]); for (let lx = x + 5; lx < xe - 3; lx += 4) L.rect(lx, b - h + 4, 1, h - 6, WOOD[4]); for (let ly = b - h + 7; ly < b - 2; ly += 4) L.rect(x + 3, ly, xe - x - 5, 1, WOOD[4]); L.rect(Math.round((x + xe) / 2), b - h + 4, 1, h - 6, WOOD[2]); }
    else if (!earth || i % 2 === 0) { const ww = Math.min(6, xe - x - 6); L.rect(x + Math.round((xe - x - ww) / 2) - 1, b - h + 5, ww + 2, 6, WOOD[1]); L.rect(x + Math.round((xe - x - ww) / 2), b - h + 6, ww, 4, HANJI[4]); L.rect(x + Math.round((xe - x) / 2), b - h + 6, 1, 4, WOOD[3]); }
  }
  for (let i = 0; i <= bays; i++) { const x = Math.min(x0 + w - 2, Math.round(x0 + i * bw)); L.rect(x, b - h, 2, h, WOOD[2]); L.rect(x, b - h, 1, h, WOOD[4]); }
  L.rect(x0, b - h, w, 2, WOOD[2]); L.rect(x0, b - 2, w, 2, WOOD[3]);
}
/** 기단: 돌을 쌓은 받침과 가운데 디딤 계단. */
function giban(L, x0, b, w, h, z) {
  paintSurface(L, shapeRect(x0 - 3, b, w + 6, h), formFlat(), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x0 }) }, { z });
  inkAt(L, z - 0.002); L.rect(x0 - 3, b, w + 6, 1, ROCK[6]); const sx = Math.round(x0 + w / 2) - 5; L.rect(sx, b + h, 10, 2, ROCK[5]); L.rect(sx, b + h + 1, 10, 1, ROCK[3]);
}
/** 툇마루: 벽 앞 나무 마루. */
function maru(L, x0, b, w, z) { inkAt(L, z); L.rect(x0, b - 4, w, 3, WOOD[4]); L.rect(x0, b - 4, w, 1, WOOD[5]); for (let x = x0; x < x0 + w; x += 4) L.rect(x, b - 3, 1, 2, WOOD[2]); }
/** 굴뚝 (흙 · 돌): 밑 x, y, 높이 h. 연기는 게임이 꼭대기에 얹는다. */
function chimney(L, x, y, h, z) { paintSurface(L, shapeRect(x - 3, y - h, 6, h), formRound({ of: 'cylinder', box: [x - 3, y - h, 6, h], bands: 3 }), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z }); inkAt(L, z - 0.003); L.rect(x - 4, y - h - 1, 8, 2, GIWA[2]); L.rect(x - 1, y - h - 1, 2, 1, GIWA[0]); }
/** 장독대: 돌 단 위 옹기. */
function jangdok(L, x, y) {
  shadow(L, x + 2, y + 1, 16, 3);
  paintSurface(L, shapeRect(x - 15, y - 3, 30, 4), formFlat(), { ramp: ROCK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z: 0.47 });
  // 옹기: 배가 불룩한 항아리를 줄마다 손으로 찍는다 (위 뚜껑 · 왼쪽 빛 · 오른쪽 그늘).
  const jar = (cx, by, rows, z) => {
    inkAt(L, z);
    rows.forEach((hw, i) => { const y = by - rows.length + i; L.rect(cx - hw, y, hw * 2, 1, ONGGI[2]); L.put(cx - hw, y, ONGGI[1]); L.put(cx + hw - 1, y, ONGGI[0]); if (hw > 2) { L.put(cx - hw + 1, y, ONGGI[3]); L.put(cx + hw - 2, y, ONGGI[1]); } });
    const top = by - rows.length;
    L.rect(cx - rows[0] - 1, top - 1, rows[0] * 2 + 2, 1, ONGGI[1]); L.rect(cx - rows[0], top - 2, rows[0] * 2, 1, ONGGI[3]);   // 뚜껑
    L.put(cx - Math.max(...rows) + 2, top + 2, ONGGI[4]); L.put(cx - Math.max(...rows) + 2, top + 3, ONGGI[4]);           // 반짝
  };
  const big = [3, 4, 5, 5, 6, 6, 6, 5, 5, 4], mid = [2, 3, 4, 4, 5, 5, 4, 4, 3], small = [2, 3, 3, 4, 4, 3, 3];
  jar(x - 8, y - 3, mid, 0.468); jar(x + 3, y - 3, small, 0.468); jar(x + 11, y - 3, small, 0.468);
  jar(x - 10, y, big, 0.464); jar(x + 1, y, big, 0.462); jar(x + 11, y, mid, 0.464);
}
/** 소나무: 굽은 붉은 줄기에 납작한 솔잎 층. */
function pine(L, x, y, h, seed) {
  shadow(L, x + 3, y, h * 0.42, 3);
  treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: h * 0.62, w: 4, flare: 2, limbs: 2, ramp: ONGGI, body: 3, seed });
  for (const [dx, k, r] of [[-3, 0.5, 0.36], [4, 0.7, 0.32], [-1, 0.9, 0.26]]) crownMass(L.brush({ z: 0.45 - k * 0.004, occ: 0 }), { x: x + dx, y: y - h * k, rx: h * r, ry: h * 0.11, ramp: PINE, body: 4, clumps: 3, gaps: 0.05, marks: 0.15, seed: seed + dx });
}
/** 감나무: 둥근 잎 (감은 가을 · 겨울 그림에 따로 얹는다). */
function gam(L, x, y, k, seed) {
  shadow(L, x + 4, y, 16 * k, 5 * k);
  treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 22 * k, w: 5 * k, flare: 3, limbs: 3, ramp: WOOD, body: 2, seed });
  crownMass(L.brush({ z: 0.45, occ: 0 }), { x, y: y - 27 * k, rx: 18 * k, ry: 14 * k, ramp: LEAF, body: 4, clumps: 6, gaps: 0.12, marks: 0.18, seed });
}
/** 돌담: 돌을 쌓고 기와를 얹은 낮은 담. */
function doldam(L, pts) {
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); inkAt(L, 0.444);
      for (let dy = 0; dy < 6; dy++) L.put(x, y - dy, ROCK[(hash2(x >> 1, (y - dy) >> 1, 3) * 3 | 0) + 3]);
      L.put(x, y - 6, GIWA[2]); L.put(x, y - 7, x % 2 ? GIWA[4] : GIWA[1]); } }
}
/** 솟대: 장대 끝에 나무 새. */
function sotdae(L, x, y) { shadow(L, x + 1, y + 1, 3, 1); inkAt(L, 0.445); L.rect(x, y - 24, 1, 25, WOOD[2]); L.rect(x - 2, y - 26, 5, 2, HANJI[3]); L.rect(x + 3, y - 26, 1, 1, PETAL[3]); L.rect(x - 3, y - 27, 2, 1, HANJI[2]); }
/** 우물: 돌 테에 나무 뚜껑과 두레박 틀. */
function umul(L, x, b) {
  shadow(L, x + 3, b, 13, 4);
  paintSurface(L, shapeOp(shapeRect(x - 9, b - 8, 19, 6), shapeEllipse(x, b - 3, 9.5, 4), 'or'), formRound({ of: 'cylinder', box: [x - 9, b - 8, 19, 11], bands: 3 }), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.46 });
  paintSurface(L, shapeEllipse(x, b - 8, 9.5, 3), formPlane({ origin: [x, b - 8], pitch: 50 }), { ramp: WOOD, body: 4, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [2, 8], amount: 0.3, seed: 2 }) }, { z: 0.456 });
  inkAt(L, 0.45); L.rect(x - 8, b - 22, 2, 14, WOOD[2]); L.rect(x + 7, b - 22, 2, 14, WOOD[2]); L.rect(x - 9, b - 23, 19, 2, WOOD[3]); L.rect(x + 1, b - 21, 1, 6, HANJI[2]); L.rect(x - 1, b - 15, 5, 4, WOOD[4]); L.rect(x - 1, b - 15, 5, 1, WOOD[5]);
}
/** 정자: 네 기둥 위 작은 기와지붕. */
function jeongja(L, x, b) {
  shadow(L, x + 3, b + 1, 16, 4);
  giban(L, x - 10, b - 3, 20, 3, 0.462);
  inkAt(L, 0.458); for (const px of [x - 9, x + 8]) { L.rect(px, b - 17, 2, 14, ONGGI[2]); L.rect(px, b - 17, 1, 14, ONGGI[3]); } L.rect(x - 10, b - 8, 21, 1, WOOD[3]);
  giwa(L, x - 10, b - 18, 21, 9, 0.452, { over: 5, lift: 3, hip: 3, dan: true });
}
/** 솟을대문: 가운데가 솟은 대문채, 양쪽으로 담. */
function soseul(L, x, b) {
  for (const [x0, x1] of [[x - 64, x - 13], [x + 13, x + 64]]) { paintSurface(L, shapeRect(x0, b - 10, x1 - x0, 10), formFlat(), { ramp: HANJI, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x0 }) }, { z: 0.452 }); inkAt(L, 0.45); L.rect(x0, b - 4, x1 - x0, 4, ROCK[4]); for (let k = x0; k < x1; k += 5) L.rect(k, b - 4, 1, 4, ROCK[3]); L.rect(x0 - 1, b - 12, x1 - x0 + 2, 2, GIWA[2]); for (let k = x0; k < x1; k += 2) L.put(k, b - 12, GIWA[4]); }
  hwall(L, x - 13, b, 26, 16, 0.446, 2, { doors: [] });
  inkAt(L, 0.444); L.rect(x - 9, b - 13, 18, 13, ONGGI[1]); L.rect(x - 8, b - 12, 7, 12, ONGGI[3]); L.rect(x + 1, b - 12, 7, 12, ONGGI[3]); L.rect(x - 2, b - 7, 1, 2, PETAL[3]); L.rect(x + 1, b - 7, 1, 2, PETAL[3]);
  giwa(L, x - 13, b - 16, 26, 12, 0.44, { over: 5, lift: 4, hip: 4, dan: true });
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
    for (let x = CX - 212; x <= CX + 212; x += 6) { const u = (x - CX) / 213, y = LOW + 139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6); pts.push(x, y - 3); }
    const low = []; for (let x = CX + 212; x >= CX - 212; x -= 6) { const u = (x - CX) / 213, y = LOW + 139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6); low.push(x, y + 14 + (1 - u * u) * 24 + hash2(x, 1, seed) * 12); }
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
    paintSurface(L, shapePoly([219, 74, 229, 74, 231, 88, 217, 88]), formPlane({ origin: [224, 88], pitch: 45 }), { ramp: PATH, body: 4, occ: 0 }, { z: 0.539 });
  } },
  { name: 'fall', paint(ctx) {
    const L = ctx.layers[play];
    const bed = shapePoly([84, 178, 96, 182, 94, 192, 92, 202, 72, 198, 74, 190].map((v, i) => (i % 2 ? v + LOW : v)));
    paintSurface(L, shapeEdge(bed, { kind: 'wobble', amp: 1, cell: 5, seed: 3 }), formPlane({ origin: [80, 200 + LOW], pitch: 45 }), { ramp: WATER, body: 2, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [8, 2], amount: 0.3, seed: 2 }) }, { z: 0.536 });
    for (let y = 196; y < 258; y++) for (let x = 72; x < 93; x++) { const e = Math.round(Math.sin(y * 0.35)); if (x < 73 + e || x > 91 + e || y < 197 + ((x - 72) >> 2)) continue; const c = (x - 72) >> 1, n = hash2(c, (y + c * 7) >> 4, 4), lipY = y < 200 + ((x - 72) >> 2); L.brush({ z: 0.535, occ: 0, nx: 0, ny: -0.1 }); L.put(x, y + LOW, WATER[lipY ? 5 : n > 0.72 ? 5 : n > 0.35 ? 3 : 2]); }
    const foam = shapeBlob(81, 258 + LOW, 22, 8, { amp: 0.2, seed: 2 }); paintSurface(L, foam, formFlat(), { ramp: CLOUD, body: 3, occ: 0, light: { unlit: true } }, { z: 0.53 });
  } },
  { name: 'cottage', paint(ctx) {
    if (TIER > 0 || HANOK || OTHER) return;
    const L = ctx.layers[play], x = 192, b = 78; // wall box 56 x 20, roof above
    shadow(L, x + 32, b + 1, 36, 4);
    paintSurface(L, shapeRect(x, b - 21, 58, 22), formFlat(), { ramp: WALL, body: 4, occ: 0, pattern: patternOf('marks', { amount: 0.3, seed: 2 }) }, { z: 0.48 });
    L.brush({ z: 0.476, occ: 0, nx: 0, ny: 0 }); L.rect(x, b - 2, 58, 3, ROCK[3]); for (let i = 0; i < 58; i += 6) L.rect(x + i + (i % 4), b - 2, 4, 1, ROCK[5]);
    for (const px of [x, x + 55]) { L.rect(px, b - 21, 3, 20, WOOD[3]); }
    const roof = shapeEdge(shapePoly([x - 5, b - 18, x + 4, b - 41, x + 54, b - 41, x + 63, b - 18]), { kind: 'scallop', amp: 1, cell: 4, sides: 'bottom', seed: 3 });
    paintSurface(L, roof, formPlane({ origin: [x, b - 18], pitch: 40 }), { ramp: ROOF, body: 4, occ: 0, pattern: patternOf('scales', { cell: 5, seed: 4 }) }, { z: 0.47 });
    L.brush({ z: 0.466, occ: 0, nx: -0.2, ny: -0.6 }).rect(x + 3, b - 42, 52, 2, ROOF[6]);
    L.brush({ z: 0.466, occ: 0, nx: 0, ny: 0.6 }).rect(x - 4, b - 18, 66, 1, WOOD[1]);
    // gable over the door
    paintSurface(L, shapePoly([x + 20, b - 19, x + 32, b - 34, x + 44, b - 19, x + 44, b, x + 20, b]), formFlat(), { ramp: WALL, body: 5, occ: 0 }, { z: 0.46 });
    for (const [p, yaw] of [[[x + 32, b - 39, x + 32, b - 33, x + 19, b - 16, x + 14, b - 17], 35], [[x + 32, b - 39, x + 50, b - 17, x + 45, b - 16, x + 32, b - 33], -50]]) paintSurface(L, shapePoly(p), formPlane({ origin: [x + 32, b - 36], yaw, pitch: 25 }), { ramp: ROOF, body: 5, occ: 0, pattern: patternOf('tiles', { cell: 4, seed: 1 }) }, { z: 0.452 });
    L.brush({ z: 0.448, occ: 0, nx: 0, ny: 0 });
    L.rect(x + 27, b - 13, 11, 14, WOOD[1]); L.rect(x + 28, b - 14, 9, 1, WOOD[1]); L.rect(x + 28, b - 12, 9, 13, WOOD[4]); L.rect(x + 31, b - 12, 1, 13, WOOD[2]); L.rect(x + 34, b - 12, 1, 13, WOOD[2]); L.rect(x + 35, b - 6, 1, 2, PETAL[2]);
    L.rect(x + 29, b - 25, 7, 6, WOOD[1]); L.rect(x + 30, b - 24, 5, 4, GLASS[2]); L.rect(x + 32, b - 24, 1, 4, WOOD[3]);
    for (const wx of [x + 6, x + 47]) { L.rect(wx - 1, b - 14, 8, 9, WOOD[1]); L.rect(wx, b - 13, 6, 7, GLASS[2]); L.rect(wx, b - 13, 3, 2, GLASS[3]); L.rect(wx + 3, b - 13, 1, 7, WOOD[4]); L.rect(wx - 2, b - 5, 10, 2, WOOD[3]); for (let i = 0; i < 5; i++) L.rect(wx - 2 + i * 2, b - 6, 2, 1, i % 2 ? RED[3] : LEAF[5]); }
    paintSurface(L, shapeRect(x + 46, b - 50, 8, 14), formFlat(), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 3, seed: 2 }) }, { z: 0.465 });
    L.brush({ z: 0.46, occ: 0, ny: -0.5 }).rect(x + 45, b - 52, 10, 2, ROCK[6]);
  } },
  { name: 'well', paint(ctx) {
    if (TIER >= 2 || HANOK || OTHER) return;
    const L = ctx.layers[play], x = 283, b = 79;
    shadow(L, x + 3, b, 14, 4);
    paintSurface(L, shapeOp(shapeRect(x - 10, b - 9, 21, 7), shapeEllipse(x, b - 3, 10.5, 4), 'or'), formRound({ of: 'cylinder', box: [x - 10, b - 9, 21, 12], bands: 3 }), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 9, 10.5, 3.5), formPlane({ origin: [x, b - 9], pitch: 50 }), { ramp: ROCK, body: 6, occ: 0 }, { z: 0.456 });
    paintSurface(L, shapeEllipse(x, b - 9, 7, 2), formFlat(), { ramp: WATER, body: 1, occ: 0 }, { z: 0.453 });
    L.brush({ z: 0.45, occ: 0, nx: 0, ny: 0 }); L.rect(x - 9, b - 24, 2, 16, WOOD[3]); L.rect(x + 8, b - 24, 2, 16, WOOD[3]); L.rect(x - 8, b - 19, 17, 2, WOOD[4]); L.rect(x, b - 17, 1, 5, WALL[5]); L.rect(x - 2, b - 13, 5, 4, WOOD[5]);
    paintSurface(L, shapePoly([x - 14, b - 22, x - 7, b - 33, x + 8, b - 33, x + 15, b - 22]), formPlane({ origin: [x, b - 22], pitch: 40 }), { ramp: ROOF, body: 4, occ: 0, pattern: patternOf('scales', { cell: 4, seed: 6 }) }, { z: 0.445 });
  } },
  { name: 'estate', paint(ctx) {
    if (TIER === 0 || HANOK || OTHER) return;
    const L = ctx.layers[play];
    const ink = (z) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    /** 벽 한 덩어리 (x0..x0+w, 밑 b, 높이 h). */
    const wall = (x0, b, w, h, z, ramp = WALL) => {
      paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp, body: 4, occ: 0, pattern: patternOf('courses', { cell: 4, seed: x0 }) }, { z });
      ink(z - 0.002); L.rect(x0, b - 2, w, 3, ROCK[3]); for (let i = 0; i < w; i += 6) L.rect(x0 + i + (i % 4), b - 2, 4, 1, ROCK[5]);
    };
    /** 박공 · 모임 지붕: 벽 위 (x0..x0+w), 처마 높이 e, 높이 rh. */
    const roof = (x0, e, w, rh, z, ramp = ROOF, hip = 0) => {
      paintSurface(L, shapeEdge(shapePoly([x0 - 5, e + 3, x0 + hip, e - rh, x0 + w - hip, e - rh, x0 + w + 5, e + 3]), { kind: 'scallop', amp: 1, cell: 4, sides: 'bottom', seed: x0 }), formPlane({ origin: [x0, e + 3], pitch: 40 }), { ramp, body: 4, occ: 0, pattern: patternOf('scales', { cell: 5, seed: x0 + 1 }) }, { z });
      ink(z - 0.004); L.rect(x0 - 4, e + 3, w + 8, 1, WOOD[1]); L.rect(x0 + hip, e - rh, w - hip * 2, 1, ramp[6] ?? ramp[ramp.length - 1]);
    };
    const win = (x, y, z, tall = 9) => { ink(z); L.rect(x - 1, y - 1, 8, tall + 2, WOOD[1]); L.rect(x, y, 6, tall, GLASS[2]); L.rect(x, y, 3, 2, GLASS[3]); L.rect(x + 3, y, 1, tall, WOOD[4]); L.rect(x - 2, y + tall, 10, 2, WOOD[3]); };
    const box = (x, y, z) => { ink(z); for (let i = 0; i < 5; i++) L.rect(x - 1 + i * 2, y, 2, 1, i % 2 ? RED[3] : LEAF[5]); };
    const door = (x, b, z, w = 11, h = 14, ramp = WOOD) => { ink(z); L.rect(x - 1, b - h - 1, w + 2, h + 1, ramp[1]); L.rect(x, b - h, w, h, ramp[4]); L.rect(x + Math.floor(w / 2), b - h, 1, h, ramp[2]); L.rect(x + w - 3, b - h / 2, 1, 2, GOLD[3] ?? PETAL[2]); };
    const lamp = (x, y) => { shadow(L, x + 1, y + 1, 3, 1); ink(0.45); L.rect(x, y - 15, 2, 16, WOOD[1]); L.rect(x - 1, y - 18, 4, 4, WOOD[0]); L.rect(x, y - 17, 2, 2, PETAL[2]); };
    const pennant = (x, y, c) => { ink(0.44); L.rect(x, y, 1, 12, WOOD[1]); for (let k = 0; k < 6; k++) L.rect(x + 1, y + k, 7 - k, 1, c); L.rect(x + 2, y + 1, 2, 2, GOLD[3]); };
    const hedge = (x0, y, w) => { crownMass(L.brush({ z: 0.47, occ: 0 }), { x: x0 + w / 2, y: y - 3, rx: w / 2, ry: 4, ramp: LEAF, body: 4, clumps: Math.max(2, Math.round(w / 8)), gaps: 0, marks: 0.12, seed: x0 }); };
    const cone = (x, y, h) => { shadow(L, x + 1, y + 1, 4, 1); ink(0.47); L.rect(x - 1, y - 3, 2, 4, WOOD[2]); paintSurface(L, shapePoly([x - 5, y - 3, x, y - 3 - h, x + 5, y - 3]), formRound({ of: 'cone', box: [x - 5, y - 3 - h, 10, h], bands: 3, light: [-1, -0.4] }), { ramp: PINE, body: 4, occ: 0, pattern: patternOf('clumps', { cell: 3, seed: x }) }, { z: 0.465 }); };
    const fountain = (x, y) => { shadow(L, x + 2, y + 1, 12, 3); paintSurface(L, shapeEllipse(x, y - 3, 11, 4), formRound({ of: 'cylinder', box: [x - 11, y - 7, 22, 8], bands: 3 }), { ramp: ROCK, body: 5, occ: 0 }, { z: 0.46 }); paintSurface(L, shapeEllipse(x, y - 5, 8, 2.5), formFlat(), { ramp: WATER, body: 2, occ: 0 }, { z: 0.456 }); ink(0.45); L.rect(x - 1, y - 16, 3, 11, ROCK[4]); L.rect(x - 4, y - 17, 9, 2, ROCK[5]); L.rect(x - 1, y - 21, 3, 3, WATER[3]); L.rect(x - 4, y - 15, 1, 3, WATER[3]); L.rect(x + 4, y - 15, 1, 3, WATER[3]); };

    if (TIER === 1) {
      // 2층 큰 집: 넓은 벽, 2층 창 셋, 지붕창 둘, 기둥 현관, 작위 깃발, 앞에 낮은 울타리와 등불.
      const x = 186, b = 80, w = 74;
      shadow(L, x + w / 2 + 4, b + 1, 44, 5);
      wall(x, b, w, 36, 0.48);
      for (const px of [x, x + w - 3]) { ink(0.476); L.rect(px, b - 36, 3, 35, WOOD[3]); }
      ink(0.476); L.rect(x, b - 19, w, 2, WOOD[3]);
      roof(x, b - 36, w, 22, 0.47);
      for (const dx of [16, 50]) { paintSurface(L, shapePoly([x + dx - 6, b - 40, x + dx + 4, b - 50, x + dx + 14, b - 40]), formFlat(), { ramp: WALL, body: 5, occ: 0 }, { z: 0.462 }); ink(0.458); L.rect(x + dx - 7, b - 41, 22, 1, ROOF[1]); L.rect(x + dx + 1, b - 46, 6, 5, GLASS[2]); L.rect(x + dx + 4, b - 46, 1, 5, WOOD[3]); }
      for (const wx of [x + 8, x + 33, x + 60]) { win(wx, b - 32, 0.466, 8); box(wx, b - 22, 0.465); }
      for (const wx of [x + 8, x + 60]) { win(wx, b - 14, 0.466, 8); box(wx, b - 4, 0.465); }
      // 현관
      ink(0.46); L.rect(x + 26, b - 18, 22, 2, WALL[5]); for (const cx of [x + 27, x + 45]) { L.rect(cx, b - 16, 2, 16, WALL[6]); L.rect(cx, b - 16, 1, 16, WALL[4]); }
      door(x + 31, b, 0.458);
      paintSurface(L, shapeRect(x + 52, b - 66, 8, 16), formFlat(), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 3, seed: 2 }) }, { z: 0.468 });
      pennant(x + w / 2, b - 70, PURP[2]);
      fence(L, [[168, 92], [178, 90], [190, 88]]); fence(L, [[256, 88], [268, 90], [278, 92]]);
      lamp(198, 92); lamp(250, 92);
      for (const [fx, fy] of [[204, 90], [212, 90], [236, 90], [244, 90]]) flower(L, fx, fy, PETAL[fx % 3], 0.452);
    }
    if (TIER === 2) {
      // 저택: 2층 본채와 낮은 양 날개, 청색 슬레이트 지붕, 흰 기둥 현관, 앞 정원 산울타리 · 원뿔 정원수 · 분수.
      const x = 190, b = 80, w = 66;
      shadow(L, 224, b + 1, 70, 5);
      wall(160, b, 30, 26, 0.482); wall(x + w, b, 30, 26, 0.482);
      roof(160, b - 26, 30, 14, 0.474, SLATE, 4); roof(x + w, b - 26, 30, 14, 0.474, SLATE, 4);
      wall(x, b, w, 40, 0.48);
      roof(x, b - 40, w, 22, 0.47, SLATE, 8);
      for (const wx of [166, 178, x + w + 6, x + w + 18]) { win(wx, b - 20, 0.466, 9); box(wx, b - 10, 0.465); }
      for (const wx of [x + 6, x + 20, x + 40, x + 54]) win(wx, b - 35, 0.466, 9);
      for (const wx of [x + 6, x + 54]) { win(wx, b - 18, 0.466, 9); box(wx, b - 8, 0.465); }
      // 박공 현관과 기둥 넷
      paintSurface(L, shapePoly([x + 16, b - 24, x + 33, b - 34, x + 50, b - 24]), formFlat(), { ramp: WALL, body: 5, occ: 0 }, { z: 0.458 });
      ink(0.455); L.rect(x + 15, b - 24, 36, 2, WALL[6]); for (const cx of [x + 17, x + 25, x + 40, x + 48]) { L.rect(cx, b - 22, 2, 22, WALL[6]); L.rect(cx, b - 22, 1, 22, WALL[4]); }
      door(x + 28, b, 0.452, 11, 16);
      L.rect(x + 31, b - 31, 5, 4, GLASS[2]);
      for (const px of [x + 10, x + 52]) { paintSurface(L, shapeRect(px, b - 70, 7, 14), formFlat(), { ramp: ROCK, body: 5, occ: 0, pattern: patternOf('courses', { cell: 3, seed: px }) }, { z: 0.468 }); }
      pennant(x + w / 2, b - 74, PURP[2]);
      hedge(150, 94, 46); hedge(250, 94, 46);
      cone(146, 94, 16); cone(342, 94, 16);
      lamp(204, 92); lamp(244, 92);
    }
    if (TIER === 3) {
      // 대저택: 가운데 탑과 금빛 돔, 넓은 본채, 양 날개 탑, 붉은 지붕, 걸린 휘장, 금빛 대문과 레드카펫, 분수 둘.
      const x = 184, b = 82, w = 78;
      shadow(L, 223, b + 1, 86, 6);
      wall(152, b, 32, 30, 0.484); wall(x + w, b, 32, 30, 0.484);
      roof(152, b - 30, 32, 14, 0.476, ROOF, 4); roof(x + w, b - 30, 32, 14, 0.476, ROOF, 4);
      for (const tx of [148, x + w + 22]) { paintSurface(L, shapeRect(tx, b - 56, 12, 40), formRound({ of: 'cylinder', box: [tx, b - 56, 12, 40], bands: 3, light: [-1, -0.4] }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.478 }); paintSurface(L, shapePoly([tx - 2, b - 55, tx + 6, b - 72, tx + 14, b - 55]), formRound({ of: 'cone', box: [tx - 2, b - 72, 16, 17], bands: 3, light: [-1, -0.4] }), { ramp: ROOF, body: 3, occ: 0 }, { z: 0.476 }); ink(0.474); L.rect(tx + 5, b - 50, 2, 5, GLASS[1]); pennant(tx + 6, b - 84, PURP[2]); }
      wall(x, b, w, 44, 0.48);
      roof(x, b - 44, w, 18, 0.47, ROOF, 10);
      // 가운데 탑과 돔
      paintSurface(L, shapeRect(x + w / 2 - 12, b - 72, 24, 30), formRound({ of: 'cylinder', box: [x + w / 2 - 12, b - 72, 24, 30], bands: 3, light: [-1, -0.4] }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.463 });
      paintSurface(L, shapeEllipse(x + w / 2, b - 72, 14, 12), formRound({ of: 'sphere', box: [x + w / 2 - 14, b - 84, 28, 24], bands: 4, light: [-1, -0.5] }), { ramp: GOLD, body: 2, occ: 0 }, { z: 0.462 });
      ink(0.44); L.rect(x + w / 2 - 15, b - 73, 30, 2, GOLD[1]); L.rect(x + w / 2, b - 92, 1, 8, WOOD[1]); L.rect(x + w / 2 + 1, b - 92, 6, 4, PURP[2]); L.rect(x + w / 2 + 2, b - 91, 2, 2, GOLD[3]);
      ink(0.44); L.rect(x + w / 2 - 4, b - 66, 8, 11, WOOD[1]); L.rect(x + w / 2 - 3, b - 65, 6, 10, GLASS[1]); L.rect(x + w / 2 - 3, b - 65, 3, 3, GLASS[2]); L.rect(x + w / 2, b - 65, 1, 10, WOOD[3]);
      for (const wx of [160, 172, x + w + 4, x + w + 16]) { win(wx, b - 24, 0.468, 9); box(wx, b - 14, 0.467); }
      for (const wx of [x + 5, x + 16, x + 56, x + 67]) { win(wx, b - 38, 0.466, 9); win(wx, b - 20, 0.466, 9); box(wx, b - 10, 0.465); }
      // 휘장 둘
      for (const bx of [x + 26, x + 46]) { ink(0.458); L.rect(bx, b - 42, 6, 20, PURP[1]); L.rect(bx, b - 42, 6, 1, GOLD[3]); L.rect(bx + 2, b - 36, 2, 4, GOLD[3]); L.rect(bx, b - 22, 1, 1, PURP[1]); L.rect(bx + 5, b - 22, 1, 1, PURP[1]); }
      // 아치 대문 · 기둥 · 레드카펫
      ink(0.455); for (const cx of [x + 30, x + 46]) { L.rect(cx, b - 22, 3, 22, WALL[6]); L.rect(cx, b - 22, 1, 22, WALL[4]); L.rect(cx - 1, b - 24, 5, 2, GOLD[2]); }
      door(x + 33, b, 0.452, 13, 18, WOOD);
      ink(0.45); for (let y = 82; y < 94; y++) { const hw = 6 + Math.round((y - 82) * 0.4); L.rect(x + w / 2 - hw, y, hw * 2, 1, RED[1]); L.put(x + w / 2 - hw, y, GOLD[2]); L.put(x + w / 2 + hw - 1, y, GOLD[2]); }
      hedge(118, 98, 28); hedge(330, 98, 28); cone(150, 96, 18); cone(296, 98, 14);
      fountain(110, 104); fountain(346, 104);
      lamp(206, 94); lamp(242, 94);
      for (const [fx, fy] of [[160, 94], [170, 95], [180, 94], [268, 94], [278, 95], [288, 94]]) flower(L, fx, fy, [PETAL[1], PETAL[2], RED[3]][fx % 3], 0.452);
    }
  } },
  { name: 'growth', paint(ctx) {
    if (HANOK || OTHER) return;
    const L = ctx.layers[play];
    // 큰 집일수록 집 둘레의 나무 · 덤불을 비운다.
    const zone = [null, [168, 300], [146, 336], [118, 352]][TIER];
    const keep = (x, y) => !zone || y > 100 || x < zone[0] || x > zone[1];
    for (const [x, y, h, s] of [[172, 76, 38, 1], [184, 73, 28, 2], [262, 72, 26, 3], [330, 76, 30, 4], [346, 79, 42, 5], [60, 122, 32, 6], [44, 160, 36, 7], [438, 134, 36, 8], [424, 196 + LOW, 32, 9]]) if (keep(x, y)) cypress(L, x, y, h, s);
    if (keep(146, 82)) appleTree(L, 146, 82, 0.95, 11); appleTree(L, 106, 93, 1.05, 12); appleTree(L, 78, 108, 0.8, 13); appleTree(L, 384, 92, 1.1, 14); appleTree(L, 412, 112, 0.85, 15);
    rock(L, 128, 92, 8, 7, 1); rock(L, 362, 86, 9, 8, 2); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201 + LOW, 11, 8, 5); rock(L, 372, 201 + LOW, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [x, y, r, s] of [[188, 80, 7, 1], [256, 80, 6, 2], [300, 80, 6, 3], [270, 80, 5, 4], [352, 88, 7, 5], [122, 98, 6, 6], [52, 146, 8, 7], [58, 176 + LOW, 8, 8], [436, 150, 8, 9], [416, 172 + LOW, 7, 10], [396, 198 + LOW, 7, 11], [440, 180 + LOW, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(x, y)) bush(L, x, y, r, s);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]].map(([x, y]) => [x, y + LOW])); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]].map(([x, y]) => [x, y + LOW]));
    if (LOW) {
      // 넓어진 옆면: 원래 옆처럼 측백 · 사과나무 · 꽃덤불 · 돌 · 버섯을 손으로 놓는다. 장식 자리 (x 96~122, 366~404) 와 두 번째 밭 (x 156~324) 은 비운다.
      for (const [x, y, h, sd] of [[40, 204, 34, 21], [64, 280, 30, 22], [446, 250, 34, 23], [30, 300, 28, 24]]) cypress(L, x, y, h, sd);
      appleTree(L, 70, 236, 0.85, 25); appleTree(L, 424, 268, 0.8, 26);
      rock(L, 46, 244, 8, 6, 27); rock(L, 440, 214, 10, 8, 28); rock(L, 84, 296, 7, 5, 29);
      for (const [x, y, r, sd] of [[58, 208, 8, 30], [38, 266, 7, 31], [82, 262, 6, 32], [424, 224, 7, 33], [400, 212, 6, 34], [442, 290, 8, 35], [412, 300, 6, 36]]) bush(L, x, y, r, sd);
      for (const [x, y] of [[52, 254], [432, 276], [90, 222]]) { L.brush({ z: 0.43, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 3, 3, 4, WALL[5]); L.rect(x - 3, y - 6, 7, 3, RED[2]); L.rect(x - 2, y - 7, 5, 1, RED[3]); L.rect(x - 2, y - 5, 2, 1, PETAL[0]); L.rect(x + 1, y - 6, 2, 1, PETAL[0]); }
    }
    for (const [x, y] of [[150, 203 + LOW], [156, 205 + LOW], [322, 204 + LOW], [64, 150], [410, 138]]) { L.brush({ z: 0.43, occ: 0, nx: 0, ny: 0 }); L.rect(x - 1, y - 3, 3, 4, WALL[5]); L.rect(x - 3, y - 6, 7, 3, RED[2]); L.rect(x - 2, y - 7, 5, 1, RED[3]); L.rect(x - 2, y - 5, 2, 1, PETAL[0]); L.rect(x + 1, y - 6, 2, 1, PETAL[0]); }
    // vines over the lip
    for (let i = 0; i < 26; i++) { const x = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (x - CX) / 213, y0 = Math.round(LOW + 139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (x > 66 && x < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(x + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'hanok', paint(ctx) {
    if (!HANOK) return;
    const L = ctx.layers[play];
    if (TIER === 0) {
      // 초가삼간: 흙벽 세 칸, 둥근 초가지붕, 툇마루, 옆 굴뚝 · 장독대 · 우물 · 솟대.
      const x = 192, b = 78, w = 58;
      shadow(L, x + 30, b + 2, 36, 4);
      giban(L, x, b, w, 2, 0.482);
      hwall(L, x, b, w, 15, 0.48, 3, { doors: [1], earth: true });
      maru(L, x + 2, b, w - 4, 0.474);
      thatch(L, x, b - 15, w, 18, 0.47);
      chimney(L, x + w + 7, b + 1, 12, 0.476);
      jangdok(L, 164, 88); umul(L, 290, 82); sotdae(L, 318, 90);
    }
    if (TIER === 1) {
      // 일자 기와집: 돌 기단, 다섯 칸 (가운데 셋은 창호 분합문), 들린 처마, 굴뚝, 장독대 · 우물 · 솟대.
      const x = 186, b = 79, w = 74;
      shadow(L, x + w / 2 + 4, b + 4, 46, 5);
      giban(L, x, b, w, 4, 0.484);
      hwall(L, x, b, w, 20, 0.48, 5, { doors: [1, 2, 3] });
      maru(L, x + 4, b, w - 8, 0.474);
      giwa(L, x, b - 20, w, 17, 0.47, { over: 8, lift: 3, hip: 14 });
      chimney(L, x + w + 11, b + 4, 18, 0.478);
      jangdok(L, 158, 92); umul(L, 300, 86); sotdae(L, 324, 92);
    }
    if (TIER === 2) {
      // 안채 (뒤) · 사랑채 (왼쪽 앞) · 행랑채 (오른쪽 앞), 굴뚝 둘, 장독대.
      const x = 198, b = 74, w = 54;
      shadow(L, 226, b + 4, 40, 4);
      giban(L, x, b, w, 4, 0.488);
      hwall(L, x, b, w, 18, 0.486, 4, { doors: [1, 2] });
      giwa(L, x, b - 18, w, 15, 0.482, { over: 7, lift: 3, hip: 10 });
      chimney(L, x + w + 9, b + 4, 16, 0.484);
      for (const [wx, ww, doors] of [[150, 42, [1]], [266, 40, [0, 2]]]) {
        shadow(L, wx + ww / 2 + 3, 89, ww * 0.6, 3);
        giban(L, wx, 85, ww, 3, 0.476);
        hwall(L, wx, 85, ww, 15, 0.474, 3, { doors });
        maru(L, wx + 2, 85, ww - 4, 0.47);
        giwa(L, wx, 70, ww, 12, 0.466, { over: 6, lift: 3, hip: 8 });
      }
      chimney(L, 144, 89, 14, 0.478);
      jangdok(L, 336, 94); sotdae(L, 128, 96);
    }
    if (TIER === 3) {
      // 대갓집: 높은 기단 위 팔작지붕 본채 (단청), 양 날개채, 앞마당 담장과 솟을대문, 오른쪽 연못 정자.
      const x = 184, b = 72, w = 78;
      shadow(L, 223, b + 6, 54, 5);
      giban(L, x, b, w, 6, 0.49);
      hwall(L, x, b, w, 22, 0.488, 5, { doors: [1, 2, 3] });
      maru(L, x + 4, b, w - 8, 0.482);
      giwa(L, x, b - 22, w, 20, 0.478, { over: 10, lift: 5, hip: 16, dan: true });
      for (const [wx, ww] of [[144, 36], [266, 36]]) {
        giban(L, wx, 82, ww, 3, 0.476);
        hwall(L, wx, 82, ww, 15, 0.474, 3, { doors: [1] });
        giwa(L, wx, 67, ww, 11, 0.468, { over: 6, lift: 3, hip: 7, dan: true });
      }
      chimney(L, 140, 86, 14, 0.478); chimney(L, 306, 86, 14, 0.478);
      soseul(L, 224, 102);
      paintSurface(L, shapeEdge(shapeEllipse(358, 104, 15, 5), { kind: 'wobble', amp: 1, cell: 4, seed: 4 }), formPlane({ origin: [358, 104], pitch: 50 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.468 });
      jeongja(L, 358, 100);
    }
    // 마당 둘레: 소나무 · 감나무 · 진달래 덤불 · 돌 · 돌담. 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][TIER];
    const keep = (x, y) => !zone || y > 100 || x < zone[0] || x > zone[1];
    for (const [px, py, h, sd] of [[172, 78, 34, 1], [348, 80, 38, 2], [60, 124, 30, 3], [438, 136, 32, 4], [44, 162, 34, 5], [424, 198, 30, 6]]) if (keep(px, py)) pine(L, px, py, h, sd);
    for (const [gx, gy, k, sd] of [[106, 93, 1.05, 12], [384, 92, 1.1, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keep(gx, gy)) gam(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(bx, by)) bush(L, bx, by, r, sd);
    doldam(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); doldam(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - CX) / 213, y0 = Math.round(LOW + 139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
  } },
  { name: 'themed', paint(ctx) {
    // 일본풍 · 중국풍 · 사막: 집 단계 (0 평민 ~ 3 공작) 와 마당 둘레. 집은 x 150~330, 밑 y 70~82 안, 마당 둘레 나무 · 돌 · 담은 한옥 단계와 같은 자리.
    if (OTHER) K.farmTier(ctx.layers[play], TIER, { rock, bush, flower, shadow, CX, rim });
    // 테마 상징물 둘: 밭 양옆 풀밭.
    const KL = K ?? KH;
    if (KL) { KL.landmark(ctx.layers[play], 96, 132, 0); KL.landmark(ctx.layers[play], 386, 132, 1); }
  } },
  { name: 'near', paint(ctx) { // clouds drifting across the island's foot: they hide the cliff's lower edge
    const L = ctx.layers[play];
    bakeOcclusion(L, { reach: 2, contact: 0.6, crevice: 0.4 });
    const seed = ctx.seed;
    for (let i = 0; i < 170; i++) { const x = Math.round(34 + hash2(i, 1, seed) * 412), y = Math.round(90 + hash2(i, 2, seed) * 112); if (Math.abs(x - CX) > rim(y) - 8 || (x > 120 && x < 360 && y > 92 && y < 178)) continue; i % 5 ? tuft(L, x, y, 0.53) : flower(L, x, y, PETAL[i % 3], 0.53); }
    if (LOW) for (let i = 0; i < 150; i++) { const x = Math.round(34 + hash2(i, 11, seed) * 412), y = Math.round(178 + hash2(i, 12, seed) * (LOW + 26)); if (Math.abs(x - CX) > rimSide(y, x > CX ? 1 : 0) - 8 || (x > 120 && x < 360 && y > 92 + LOW && y < 178 + LOW) || (y > 182 + LOW && Math.abs(x - CX) < 190)) continue; i % 5 ? tuft(L, x, y, 0.53) : flower(L, x, y, PETAL[i % 3], 0.53); }
    for (const [x, y, rx, ry, k] of [[-4, 262, 46, 24, 1], [70, 272, 44, 20, 2], [128, 266, 34, 16, 3], [196, 276, 52, 20, 4], [262, 268, 30, 15, 5], [318, 276, 50, 22, 6], [384, 264, 40, 19, 7], [446, 268, 46, 27, 8], [488, 250, 24, 18, 9]])
      crownMass(L.brush({ z: 0.3 - k * 0.004, occ: 0, mat: 0 }), { surface: true, x, y: y + LOW, rx, ry, ramp: CLOUD, body: 1, clumps: 5, shade: 0.3, lit: 0.35, seed: k });
  } },
];

const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [{ name: 'cottage', x: 186, y: 26, w: 70, h: 56 }, { name: 'well', x: 268, y: 44, w: 30, h: 38 }, { name: 'apple tree', x: 84, y: 44, w: 46, h: 54 }] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
