// @ts-check
import { createApp, setFrame, bakeScene, buildPalette, registerPalette, layerStack, keyLight, mergeEnv, withUrlEnv, rampFrom, litRamp, mixRamps,
  Plate, skyGradient, cloudField, shapeRect, shapePoly, shapeEllipse, shapeBlob, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRelief, formRidged,
  patternOf, patternSum, paintSurface, crownMass, treeTrunk, bakeOcclusion, rampAt, Z, OCC_CAST, hash2 } from './engine/pixelcore.js';

const W = 320, H = 180;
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


/** 왕좌의 방 (작위 수여식 무대): 돌벽과 높은 아치 창, 걸린 휘장, 기둥, 계단 위 금빛 왕좌, 붉은 융단. 왕과 농부는 게임이 얹는다. */
const STAGES = [
  { name: 'hall', paint(ctx) {
    const L = ctx.layers[play];
    const ink = (z) => L.brush({ z, occ: 0, nx: 0, ny: 0, mat: 0 });
    // 뒷벽
    paintSurface(L, shapeRect(0, 0, W, 118), formFlat(), { ramp: WALL, body: 2, occ: 0, pattern: patternOf('courses', { cell: 6, seed: 3 }) }, { z: 0.7 });
    // 바닥: 체크무늬 돌
    paintSurface(L, shapeRect(0, 112, W, 68), formPlane({ origin: [160, 180], pitch: 55 }), { ramp: ROCK, body: 3, occ: 0, pattern: patternOf('tiles', { cell: 10, seed: 4 }) }, { z: 0.6 });
    // 높은 아치 창 셋 (햇빛)
    for (const wx of [60, 160, 260]) {
      ink(0.68); L.rect(wx - 13, 14, 26, 66, ROCK[1]);
      for (let y = 6; y < 16; y++) { const w = Math.round(13 * Math.sqrt(Math.max(0, 1 - ((16 - y) / 10) ** 2))); L.rect(wx - w, y, w * 2, 1, ROCK[1]); }
      L.rect(wx - 11, 16, 22, 62, GLASS[1]);
      for (let y = 8; y < 16; y++) { const w = Math.round(11 * Math.sqrt(Math.max(0, 1 - ((16 - y) / 8) ** 2))); L.rect(wx - w, y, w * 2, 1, GLASS[1]); }
      L.rect(wx - 1, 8, 2, 70, ROCK[2]); L.rect(wx - 11, 40, 22, 2, ROCK[2]);
      for (const [dx, dy, c] of [[-7, 20, GLASS[2]], [4, 26, GOLD[3]], [-6, 50, BLUE[2]], [5, 56, GLASS[2]], [-4, 64, GOLD[2]]]) L.rect(wx + dx, dy, 4, 5, c);
    }
    // 휘장 (창 사이)
    for (const bx of [104, 208]) { ink(0.66); L.rect(bx, 0, 16, 74, BLUE[1]); L.rect(bx + 1, 0, 3, 74, BLUE[2]); L.rect(bx, 0, 16, 3, GOLD[2]); L.rect(bx + 5, 20, 6, 8, GOLD[3]); L.rect(bx + 7, 18, 2, 12, GOLD[2]); for (let k = 0; k < 8; k++) L.rect(bx + k, 74 + k, 16 - k * 2, 1, BLUE[1]); }
    // 기둥
    for (const px of [18, 294]) {
      paintSurface(L, shapeRect(px, 0, 14, 128), formRound({ of: 'cylinder', box: [px, 0, 14, 128], bands: 4, light: [-1, -0.3] }), { ramp: WALL, body: 5, occ: 0 }, { z: 0.55 });
      ink(0.54); L.rect(px - 2, 124, 18, 6, WALL[3]); L.rect(px - 2, 124, 18, 1, WALL[5]);

    }
    // 벽 횃불 (기둥 안쪽)
    for (const tx of [40, 278]) { ink(0.5); L.rect(tx, 62, 4, 10, WOOD[1]); L.rect(tx - 1, 60, 6, 3, ROCK[1]); L.rect(tx, 54, 4, 6, PETAL[3]); L.rect(tx + 1, 51, 2, 4, PETAL[2]); L.rect(tx + 1, 56, 2, 2, PETAL[0]); }
    // 벽 아래 그늘 띠
    ink(0.62); L.rect(0, 110, W, 3, ROCK[2]); L.rect(0, 113, W, 1, ROCK[1]);
    // 계단 셋과 단
    for (let k = 0; k < 3; k++) { const y = 100 + k * 6, w = 80 + k * 16; paintSurface(L, shapeRect(160 - w / 2, y, w, 6), formFlat(), { ramp: ROCK, body: 5 - k, occ: 0 }, { z: 0.58 - k * 0.004 }); ink(0.57 - k * 0.004); L.rect(160 - w / 2, y, w, 1, ROCK[6]); }
    // 금빛 왕좌
    paintSurface(L, shapePoly([144, 100, 144, 52, 150, 42, 160, 36, 170, 42, 176, 52, 176, 100]), formFlat(), { ramp: GOLD, body: 2, occ: 0 }, { z: 0.56 });
    ink(0.555); L.rect(148, 50, 24, 40, RED[1]); L.rect(150, 52, 20, 36, RED[2]); L.rect(158, 40, 4, 4, RED[3]); L.rect(140, 74, 8, 26, GOLD[1]); L.rect(172, 74, 8, 26, GOLD[1]); L.rect(140, 74, 8, 2, GOLD[3]); L.rect(172, 74, 8, 2, GOLD[3]); L.rect(146, 88, 28, 6, RED[1]);
    // 붉은 융단: 계단 아래에서 화면 앞까지
    paintSurface(L, shapePoly([146, 118, 174, 118, 196, 180, 124, 180]), formPlane({ origin: [160, 180], pitch: 55 }), { ramp: RED, body: 1, occ: 0 }, { z: 0.57 });
    ink(0.565); for (let y = 118; y < 180; y++) { const hw = Math.round(14 + (y - 118) * 22 / 62); L.put(160 - hw, y, GOLD[2]); L.put(160 + hw - 1, y, GOLD[2]); }
    // 바닥에 비친 창빛
    ink(0.59); for (const wx of [60, 260]) for (let y = 126; y < 150; y += 2) L.rect(wx - 8 + (y - 126) / 3, y, 14, 1, WALL[4]);
  } },
];
const scene = (app) => ({ camera: { x: 0, y: 0 }, enter() { const baked = bakeScene({ layers: stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); app.renderer.preloadPalette('farm'); app.setLayers(baked); }, render() {}, inspect: () => ({}), boxes: () => [] });
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
