// @ts-check
// 현대 도시 테마 도구: kit.js 의 hanok 과 같은 역할 함수를 돌려준다 (ramps tree conifer fence pen roof wall base porch chimney jars well lamp pavilion gate banner stall totem sheaf house farmTier).
// 벽돌 · 콘크리트 주택, 큰 유리창 (아래는 커튼 = 밤에 불 켜지는 칸), 슬레이트 경사지붕 (기와 한 장씩: ctx.tileRoof) 이나 평지붕,
// 에어컨 실외기, 굴뚝 자리엔 환기통. 나무는 가로수 · 원뿔 정원수, 담은 철제 펜스, 우리는 흰 목재 울타리.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, formFlat, formPlane, formRound, patternOf, paintSurface, crownMass, treeTrunk, hash2 } from './engine/pixelcore.js';

/** @param {{ R: Record<string, number[]>, shadow: Function, ink: Function, MASK: boolean, MAG: number[], YEL: number[], paper: (c: number) => number, tileRoof: Function, lin: Function }} ctx */
export function modernKit(ctx) {
  const { R, shadow, ink, MASK, MAG, YEL, paper } = ctx;
  const { LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL, GLASS, WALL } = R;

  /* ---------- 색 (새 램프 다섯) ---------- */
  const BRICK = rampFrom([0x4a2420, 0x7a3a2c, 0xa85a40, 0xcc7e5c, 0xe0a07c], 7);   // 벽돌 벽
  const CONC = rampFrom([0x4a4c54, 0x74767e, 0xa0a2a8, 0xc6c8cc, 0xdcdcdc], 7);     // 콘크리트 · 회벽 · 흰 칠 (e8 넘는 흰색은 쓰지 않는다)
  const SLATE_ = rampFrom([0x1c222e, 0x2c3644, 0x424e62, 0x5e6c84, 0x8492aa], 7);   // 슬레이트 지붕
  const STEEL = rampFrom([0x24262e, 0x44484f, 0x6e747e, 0x9aa0aa], 5);              // 쇠: 펜스 · 가로등 · 실외기 · 창틀
  const CONT = rampFrom([0x1a4452, 0x2a6a7e, 0x4294aa, 0x76c0d0], 5);               // 컨테이너 · 푸드트럭 · 차양
  /** 지붕으로 치는 면 (가림판 모드에선 자홍). */
  const ROOF = MASK ? MAG : SLATE_;
  const SLAB = MASK ? MAG : CONC;
  /** 밤에 불 켜지는 칸 (커튼 · 가로등 갓): 원본에선 밝은 크림색. */
  const LIT = 0xf2e4bc;

  /* ---------- 지붕 ---------- */
  /** 슬레이트 경사지붕: 곧은 처마, 기와 (슬레이트) 한 장씩, 용마루 쇠 덮개, 처마 밑 흰 테와 물받이. */
  function slate(L, x0, e, w, rh, z, { over = 4, hip = 8 } = {}) {
    const l = x0 - over, r = x0 + w + over, top = e - rh, eaveY = e + 2;
    const xa = x0 + hip, xb = x0 + w - hip;
    ctx.tileRoof(L, { side: (y) => { const t = (y - top) / (eaveY - top); return [ctx.lin(xa, l, t), ctx.lin(xb, r, t)]; }, ey: () => eaveY, yTop: top, yEave: eaveY, T: ROOF, z, l, r });
    ink(L, z - 0.004);
    L.rect(xa - 1, top - 2, xb - xa + 2, 2, STEEL[1]); L.rect(xa - 1, top - 2, xb - xa + 2, 1, STEEL[3]);   // 용마루 덮개
    L.rect(Math.ceil(l), eaveY + 1, Math.floor(r - l), 1, CONC[4]); L.rect(Math.ceil(l), eaveY + 2, Math.floor(r - l), 1, STEEL[1]);   // 흰 처마 테 · 물받이
  }
  /** 평지붕: 콘크리트 판, 가장자리 턱, 옥상 실외기. */
  function flat(L, x0, e, w, z, { garden = false } = {}) {
    paintSurface(L, shapeRect(x0 - 2, e - 3, w + 4, 4), formFlat(), { ramp: SLAB, body: 4, occ: 0 }, { z });
    ink(L, z - 0.003);
    L.rect(x0 - 2, e - 4, w + 4, 1, SLAB[5]); L.rect(x0 - 2, e + 1, w + 4, 1, CONC[1]);
    if (garden) { for (let x = x0; x < x0 + w - 4; x += 7) crownMass(L.brush({ z: z - 0.006, occ: 0 }), { x: x + 3, y: e - 6, rx: 4, ry: 3, ramp: LEAF, body: 5, clumps: 2, gaps: 0, marks: 0.1, seed: x }); L.rect(x0 - 2, e - 7, w + 4, 1, GLASS[2]); for (let x = x0 - 2; x < x0 + w + 2; x += 6) L.rect(x, e - 7, 1, 3, STEEL[2]); }
    else if (w > 26) { L.rect(x0 + w - 12, e - 8, 8, 5, STEEL[2]); L.rect(x0 + w - 12, e - 8, 8, 1, STEEL[3]); L.rect(x0 + w - 10, e - 7, 3, 3, STEEL[0]); }
  }
  function roof(L, x0, e, w, rh, z, o = {}) {
    if (o.humble) return flat(L, x0, e, w, z);
    if (o.dan) return flat(L, x0, e + 2, w, z, { garden: true });   // 궁궐 · 서고 같은 큰 건물: 옥상 정원 평지붕
    return slate(L, x0, e, w, rh, z, { over: o.over ? Math.min(o.over, 6) : 4, hip: o.hip ?? Math.round(w / 6) });
  }

  /* ---------- 벽 ---------- */
  /** 창 하나: 쇠 창틀, 위는 유리, 아래는 커튼 (밤에 켜진다). */
  function win(L, x, y, w, h) {
    L.rect(x - 1, y - 1, w + 2, h + 2, STEEL[1]);
    L.rect(x, y, w, h, GLASS[1]); L.rect(x, y, Math.max(1, w - 2), 1, GLASS[3]);
    const c = Math.ceil(h / 2);
    L.rect(x, y + h - c, w, c, paper(LIT));
    if (w > 5) L.rect(x + (w >> 1), y, 1, h, STEEL[1]);
    L.rect(x - 1, y + h + 1, w + 2, 1, CONC[4]);
  }
  /** 벽: 벽돌 (earth 면 콘크리트 회벽). bays 칸마다 큰 창, doors 유리문 칸, open 차고 셔터. */
  function wall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [] } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? CONC : BRICK, body: earth ? 4 : 3, occ: 0, pattern: patternOf(earth ? 'marks' : 'courses', { cell: 3, amount: 0.2, seed: x0 }) }, { z });
    ink(L, z - 0.002);
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw), cw = xe - x;
      if (open.includes(i)) { L.rect(x + 2, b - h + 4, cw - 3, h - 4, STEEL[1]); for (let y = b - h + 5; y < b; y += 2) L.rect(x + 2, y, cw - 3, 1, STEEL[2]); }
      else if (doors.includes(i)) { const dw = Math.min(8, cw - 3), dx = x + Math.round((cw - dw) / 2); L.rect(dx - 1, b - 12, dw + 2, 12, STEEL[0]); L.rect(dx, b - 11, dw, 11, GLASS[1]); L.rect(dx, b - 11, dw, 4, paper(LIT)); L.rect(dx + (dw >> 1), b - 11, 1, 11, STEEL[1]); L.rect(dx - 2, b - 13, dw + 4, 1, CONC[4]); }
      else if (cw > 7 && h > 11) { const ww = Math.min(cw - 4, 12), wh = Math.min(h - 8, 9); win(L, x + Math.round((cw - ww) / 2), b - h + 4, ww, wh); }
    }
    L.rect(x0, b - h, w, 1, earth ? CONC[1] : BRICK[1]); L.rect(x0, b - 2, w, 2, CONC[1]);
  }
  function base(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 2, b, w + 4, h), formFlat(), { ramp: CONC, body: 3, occ: 0 }, { z });
    ink(L, z - 0.002); L.rect(x0 - 2, b, w + 4, 1, CONC[5]); const sx = Math.round(x0 + w / 2) - 5; L.rect(sx, b + h, 10, 2, CONC[4]); L.rect(sx, b + h + 1, 10, 1, CONC[2]);
  }
  /** 데크: 나무 마루와 흰 난간. */
  function porch(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 3, w, 3, WOOD[4]); L.rect(x0, b - 3, w, 1, WOOD[5]); for (let x = x0; x < x0 + w; x += 5) L.rect(x, b - 7, 1, 4, CONC[4]); L.rect(x0, b - 7, w, 1, CONC[4]); }
  /** 에어컨 실외기: 쇠 상자에 둥근 팬. */
  function ac(L, x, y, z) { ink(L, z); L.rect(x, y, 8, 6, STEEL[2]); L.rect(x, y, 8, 1, STEEL[3]); L.rect(x + 1, y + 1, 4, 4, STEEL[0]); L.rect(x + 2, y + 2, 2, 2, STEEL[2]); L.rect(x + 6, y + 1, 1, 4, STEEL[1]); }
  function house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch: pc = true, base: bs = 3 }) {
    if (grand && rh) h += rh;   // 지붕 대신 한 층 더 (궁궐 · 서고 · 경매장: 위층과 이어진다)
    shadow(L, x + w / 2 + 3, b + bs + 1, w * 0.62, 4);
    if (bs) base(L, x, b, w, bs, z + 0.004);
    wall(L, x, b, w, h, z, bays, { doors, earth: humble || grand, open });
    if (pc && !humble) porch(L, x + 2, b, Math.min(w - 4, 24), z - 0.006);
    if (grand) { // 큰 유리 벽: 위층 전체 유리, 옥상 정원
      ink(L, z - 0.003); L.rect(x + 2, b - h + 2, w - 4, Math.round(h * 0.45), GLASS[1]); for (let xx = x + 2; xx < x + w - 2; xx += 6) L.rect(xx, b - h + 2, 1, Math.round(h * 0.45), STEEL[1]); L.rect(x + 3, b - h + 3, w - 6, 1, GLASS[3]);
      flat(L, x, b - h, w, z - 0.01, { garden: true });
    } else if (humble) flat(L, x, b - h, w, z - 0.01);
    else slate(L, x, b - h, w, rh, z - 0.01, { over: 4, hip: Math.round(w / 6) });
    if (w > 30 && !humble) ac(L, x + w + 1, b - 7, z - 0.008);
  }
  /** 환기통 (굴뚝 자리): 쇠 관에 갓. 꼭대기 y = y - h - 1. */
  function chimney(L, x, y, h, z) {
    paintSurface(L, shapeRect(x - 2, y - h, 4, h), formRound({ of: 'cylinder', box: [x - 2, y - h, 4, h], bands: 3 }), { ramp: STEEL, body: 3, occ: 0 }, { z });
    ink(L, z - 0.003); L.rect(x - 3, y - h - 1, 6, 1, STEEL[1]); L.rect(x - 3, y - h - 2, 6, 1, STEEL[3]); L.rect(x - 2, y - h + 4, 4, 1, STEEL[1]);
  }
  /** 쓰레기통 · 화분 (장독대 자리). */
  function jars(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 8 : 14, 3);
    const bin = (bx, c) => { ink(L, 0.464); L.rect(bx - 3, y - 9, 7, 9, c[2]); L.rect(bx - 3, y - 9, 7, 1, c[3]); L.rect(bx - 4, y - 10, 9, 2, c[1]); L.rect(bx + 2, y - 8, 1, 7, c[1]); L.rect(bx - 2, y - 6, 4, 1, c[1]); };
    bin(x - 4, CONT); bin(x + 5, [0x2a4a1e, 0x3c6a2a, 0x5a9040, 0x84b860]);
    if (!small) { ink(L, 0.462); L.rect(x + 11, y - 6, 7, 6, BRICK[2]); L.rect(x + 11, y - 6, 7, 1, BRICK[4]); crownMass(L.brush({ z: 0.46, occ: 0 }), { x: x + 14, y: y - 9, rx: 4, ry: 3, ramp: LEAF, body: 5, clumps: 2, gaps: 0, marks: 0.1, seed: x }); }
  }
  /** 음수대 (우물 자리): 돌 수반, 쇠 기둥과 꼭지. */
  function well(L, x, b) {
    shadow(L, x + 3, b, 12, 4);
    paintSurface(L, shapeRect(x - 9, b - 6, 19, 6), formRound({ of: 'cylinder', box: [x - 9, b - 6, 19, 6], bands: 3 }), { ramp: CONC, body: 4, occ: 0 }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 6, 9, 2.5), formFlat(), { ramp: WATER, body: 2, occ: 0 }, { z: 0.456 });
    ink(L, 0.45); L.rect(x - 1, b - 20, 3, 14, STEEL[2]); L.rect(x - 1, b - 20, 1, 14, STEEL[3]); L.rect(x - 1, b - 21, 6, 2, STEEL[1]); L.rect(x + 4, b - 19, 1, 2, STEEL[3]); L.rect(x + 4, b - 16, 1, 3, WATER[3]);
  }
  /** 가로등: 쇠 기둥, 휜 팔, 등갓 (밤에 켜진다). */
  function lamp(L, x, y) {
    shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.45);
    L.rect(x, y - 20, 2, 21, STEEL[1]); L.rect(x, y - 20, 1, 21, STEEL[3]); L.rect(x - 1, y - 1, 4, 2, STEEL[0]);
    L.rect(x + 1, y - 21, 5, 1, STEEL[2]); L.rect(x + 5, y - 21, 2, 2, STEEL[1]); L.rect(x + 4, y - 19, 4, 2, paper(LIT));
  }
  /** 카페 파라솔 (정자 자리): 줄무늬 파라솔, 둥근 탁자, 의자 둘. w 너비. */
  function pavilion(L, x, b, w = 21) {
    const hw = Math.floor(w / 2) + 2, ph = Math.round(w * 0.75);
    shadow(L, x + 3, b + 1, hw + 4, 4);
    ink(L, 0.458); L.rect(x, b - ph, 1, ph, STEEL[2]);
    L.rect(x - 4, b - 7, 9, 2, CONC[4]); L.rect(x - 1, b - 5, 2, 5, STEEL[1]);
    for (const cx of [x - hw + 2, x + hw - 3]) { L.rect(cx, b - 7, 2, 7, WOOD[2]); L.rect(cx - 1, b - 5, 4, 1, WOOD[4]); }
    for (let j = 0; j < 7; j++) { const half = Math.round(2 + (hw + 2) * (j / 6)); for (let i = -half; i <= half; i++) L.put(x + i, b - ph - 7 + j, ((i + 40) >> 2) % 2 ? RED[1] : CONC[4]); }
    L.rect(x - hw - 2, b - ph, hw * 2 + 5, 1, RED[0]);
  }
  /** 철문 (대문 자리): 벽돌 기둥 둘에 등, 쇠창살 문, 양옆 낮은 벽돌담과 펜스. */
  function gate(L, x, b, half = 64) {
    for (const [x0, x1] of [[x - half, x - 14], [x + 14, x + half]]) {
      if (x1 - x0 < 2) continue;
      paintSurface(L, shapeRect(x0, b - 6, x1 - x0, 6), formFlat(), { ramp: BRICK, body: 3, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x0 }) }, { z: 0.452 });
      ink(L, 0.45); L.rect(x0, b - 7, x1 - x0, 1, CONC[4]); for (let k = x0; k < x1; k += 3) L.rect(k, b - 12, 1, 5, STEEL[1]); L.rect(x0, b - 12, x1 - x0, 1, STEEL[2]);
    }
    for (const px of [x - 14, x + 9]) { paintSurface(L, shapeRect(px, b - 20, 5, 20), formFlat(), { ramp: BRICK, body: 4, occ: 0, pattern: patternOf('courses', { cell: 3, seed: px }) }, { z: 0.446 }); ink(L, 0.444); L.rect(px - 1, b - 21, 7, 1, CONC[4]); L.rect(px + 1, b - 24, 3, 3, paper(LIT)); L.rect(px + 1, b - 25, 3, 1, STEEL[1]); }
    ink(L, 0.444); for (let k = x - 9; k < x + 9; k += 2) L.rect(k, b - 15, 1, 15, STEEL[1]); L.rect(x - 9, b - 16, 18, 1, STEEL[3]); L.rect(x - 9, b - 8, 18, 1, STEEL[2]);
  }
  /** 현수막 깃발: 쇠 장대에 세로 천. */
  function banner(L, x, y, c = RED[1]) { ink(L, 0.44); L.rect(x, y, 1, 22, STEEL[2]); L.put(x, y - 1, STEEL[3]); L.rect(x + 1, y + 1, 6, 14, c); L.rect(x + 1, y + 1, 6, 1, CONC[4]); L.rect(x + 2, y + 4, 4, 1, CONC[4]); L.rect(x + 2, y + 6, 4, 1, CONC[4]); L.rect(x + 2, y + 8, 3, 1, CONC[4]); L.rect(x + 1, y + 14, 6, 1, STEEL[1]); }
  /** 푸드트럭 (난전 자리): 차체, 열린 판매창, 차양, 바퀴. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    paintSurface(L, shapeRect(x, b - 16, w, 13), formFlat(), { ramp: CONT, body: 2, occ: 0 }, { z: 0.452 });
    ink(L, 0.45); L.rect(x, b - 16, w, 1, CONT[3]); L.rect(x + 3, b - 13, w - 10, 6, STEEL[0]); for (let k = 0; k < w - 12; k += 4) L.rect(x + 4 + k, b - 9, 3, 2, [RED[2], PETAL[2], LEAF[4], WOOD[4]][(k >> 2) % 4]);
    L.rect(x + w - 6, b - 14, 5, 5, GLASS[2]); L.rect(x + 2, b - 19, w - 8, 3, CONC[4]); for (let k = 0; k < w - 8; k += 3) L.put(x + 2 + k, b - 16, RED[1]);
    for (const wx of [x + 4, x + w - 7]) { L.rect(wx, b - 3, 4, 3, STEEL[0]); L.put(wx + 1, b - 2, STEEL[3]); }
  }
  /** 빨간 우체통 (솟대 자리). */
  function totem(L, x, y) { shadow(L, x + 1, y + 1, 4, 1); ink(L, 0.445); L.rect(x, y - 6, 2, 7, STEEL[1]); L.rect(x - 3, y - 14, 8, 8, RED[1]); L.rect(x - 3, y - 14, 8, 1, RED[3]); L.rect(x - 2, y - 15, 6, 1, RED[2]); L.rect(x - 2, y - 11, 6, 1, STEEL[0]); L.rect(x + 3, y - 13, 1, 6, RED[0]); }
  /** 흰 비닐로 감싼 원통 볏짚 뭉치 (건초 자리). */
  function sheaf(L, x, y, r) {
    shadow(L, x + 2, y + 1, r + 3, 3);
    paintSurface(L, shapeEllipse(x, y - r, r, r), formRound({ of: 'sphere', box: [x - r, y - r * 2, r * 2, r * 2], bands: 3, light: [-1, -0.5] }), { ramp: CONC, body: 4, occ: 0 }, { z: 0.46 });
    ink(L, 0.457); L.rect(x - r + 1, y - r, r * 2 - 2, 1, CONC[2]); L.rect(x - 1, y - r * 2 + 1, 2, 1, CONC[5]);
  }

  /* ---------- 나무 · 담 ---------- */
  /** 가로수: 곧은 줄기, 둥근 잎, 밑동 쇠 덮개. */
  function tree(L, x, y, k, seed) {
    shadow(L, x + 4, y, 15 * k, 5 * k);
    ink(L, 0.471); L.rect(x - Math.round(7 * k), y - 1, Math.round(14 * k), 2, STEEL[1]); for (let i = -Math.round(6 * k); i < 6 * k; i += 2) L.put(x + i, y - 1, STEEL[3]);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 24 * k, w: 4 * k, flare: 1, limbs: 2, ramp: WOOD, body: 2, seed });
    crownMass(L.brush({ z: 0.45, occ: 0 }), { x, y: y - 30 * k, rx: 15 * k, ry: 15 * k, ramp: LEAF, body: 5, clumps: 5, gaps: 0.06, marks: 0.14, seed });
  }
  /** 원뿔 정원수: 다듬은 원뿔 나무와 화분. */
  function conifer(L, x, y, h, seed) {
    shadow(L, x + 2, y, h * 0.25, 3);
    ink(L, 0.47); L.rect(x - 4, y - 4, 9, 5, BRICK[2]); L.rect(x - 4, y - 4, 9, 1, BRICK[4]);
    const w = h * 0.2;
    paintSurface(L, shapeEdge(shapePoly([x, y - h, x + w, y - 4, x - w, y - 4]), { kind: 'wobble', amp: 1, cell: 3, seed }), formRound({ of: 'cone', box: [x - w, y - h, w * 2, h - 4], bands: 3, light: [-1, -0.4] }), { ramp: PINE, body: 4, occ: 0, pattern: patternOf('clumps', { cell: 3, seed }) }, { z: 0.465 });
  }
  /** 철제 펜스: 기둥과 위 · 아래 가로대, 촘촘한 살. */
  function fence(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.444); L.put(x, y - 8, STEEL[3]); L.put(x, y - 2, STEEL[1]); if (x % 2 === 0) for (let d = 3; d < 8; d++) L.put(x, y - d, STEEL[2]); }
    }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, STEEL[1]); L.put(x - 1, y - 10, STEEL[3]); }
  }
  /** 흰 목재 울타리: 끝이 뾰족한 흰 판자. */
  function pen(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445); if (x % 3 !== 2) { L.rect(x, y - 8, 1, 8, x % 3 ? CONC[4] : CONC[3]); L.put(x, y - 9, CONC[5]); } L.put(x, y - 6, CONC[2]); L.put(x, y - 3, CONC[2]); }
    }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 10, 2, 11, CONC[3]); L.put(x, y - 10, CONC[5]); }
  }

  /* ---------- 농장 집 네 단계 ---------- */
  function farmTier(L, tier, { rock, bush, flower, shadow: sh }) {
    const lawn = (cx, y, rx, ry, seed) => paintSurface(L, shapeEdge(shapeEllipse(cx, y, rx, ry), { kind: 'wobble', amp: 1, cell: 7, seed }), formPlane({ origin: [cx, y + ry], pitch: 45 }), { ramp: CONC, body: 3, occ: 0, pattern: patternOf('courses', { cell: 4, seed }) }, { z: 0.538 });
    if (tier === 0) {
      // 컨테이너 하우스: 청록 컨테이너 한 칸 (골진 철판), 유리문 · 창, 평지붕과 실외기, 나무 데크, 옆 환기통.
      const x = 192, b = 78, w = 58;
      lawn(222, 86, 44, 6, 3);
      sh(L, x + 30, b + 2, 36, 4);
      paintSurface(L, shapeRect(x, b - 18, w, 18), formFlat(), { ramp: CONT, body: 2, occ: 0 }, { z: 0.48 });
      ink(L, 0.478); for (let xx = x + 1; xx < x + w; xx += 2) L.rect(xx, b - 17, 1, 16, CONT[1]); L.rect(x, b - 18, w, 1, CONT[3]); L.rect(x, b - 1, w, 1, CONT[0]);
      L.rect(x + 2, b - 18, 1, 18, STEEL[1]); L.rect(x + w - 3, b - 18, 1, 18, STEEL[1]);
      win(L, x + 8, b - 14, 14, 7); win(L, x + 40, b - 14, 10, 7);
      L.rect(x + 27, b - 13, 9, 13, STEEL[0]); L.rect(x + 28, b - 12, 7, 12, GLASS[1]); L.rect(x + 28, b - 12, 7, 4, paper(LIT));
      flat(L, x, b - 18, w, 0.47);
      porch(L, x + 20, b + 3, 24, 0.474);
      chimney(L, x + w + 7, b + 1, 12, 0.476);
      jars(L, 164, 88); well(L, 290, 82); totem(L, 318, 90);
    }
    if (tier === 1) {
      // 2층 주택: 벽돌 두 층, 층마다 큰 창, 슬레이트 경사지붕, 현관 차양과 데크, 실외기, 옆 환기통.
      const x = 186, b = 79, w = 74;
      lawn(223, 90, 54, 7, 4);
      sh(L, x + w / 2 + 4, b + 4, 46, 5);
      base(L, x, b, w, 3, 0.484);
      wall(L, x, b, w, 15, 0.48, 5, { doors: [2] });
      wall(L, x, b - 15, w, 15, 0.482, 5, {});
      ink(L, 0.476); L.rect(x - 1, b - 16, w + 2, 1, CONC[4]);
      L.rect(x + 26, b - 14, 22, 2, STEEL[1]); L.rect(x + 26, b - 14, 22, 1, STEEL[3]);
      slate(L, x, b - 30, w, 17, 0.47, { over: 5, hip: 12 });
      ac(L, x + w + 1, b - 7, 0.474);
      chimney(L, x + w + 11, b + 4, 18, 0.478);
      pen(L, [[168, 92], [180, 92], [196, 92]]); pen(L, [[250, 92], [266, 92], [278, 92]]);
      jars(L, 158, 92); well(L, 300, 86); totem(L, 324, 92);
    }
    if (tier === 2) {
      // 유리 전원주택: 가운데 콘크리트 · 통유리 본채와 옥상 정원, 양옆 슬레이트 지붕 날개채, 수영장과 파라솔.
      const x = 198, b = 74, w = 54;
      lawn(226, 92, 92, 8, 5);
      house(L, { x, b, w, h: 20, rh: 0, bays: 4, doors: [1, 2], grand: true, base: 4, z: 0.488 });
      chimney(L, x + w + 9, b + 4, 16, 0.484);
      for (const [wx, ww, doors] of [[150, 42, [1]], [266, 40, [0, 2]]]) house(L, { x: wx, b: 85, w: ww, h: 14, rh: 12, bays: 3, doors, base: 3, z: 0.474 });
      chimney(L, 144, 89, 14, 0.478);
      paintSurface(L, shapeRect(338, 96, 36, 10), formPlane({ origin: [356, 106], pitch: 50 }), { ramp: CONC, body: 4, occ: 0 }, { z: 0.469 });
      paintSurface(L, shapeRect(340, 97, 32, 8), formPlane({ origin: [356, 105], pitch: 50 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.468 });
      ink(L, 0.467); for (let xx = 342; xx < 370; xx += 6) L.rect(xx, 99, 3, 1, WATER[4]);
      pavilion(L, 128, 98, 18); totem(L, 336, 94);
    }
    if (tier === 3) {
      // 펜트하우스 빌딩: 다섯 층 통유리 탑과 옥상 정원 펜트하우스, 양옆 낮은 건물, 앞마당 철문, 오른쪽 수영장과 파라솔.
      const x = 196, b = 72, w = 56;
      lawn(224, 96, 110, 11, 6);
      sh(L, 224, b + 6, 50, 5);
      base(L, x, b, w, 6, 0.49);
      paintSurface(L, shapeRect(x, b - 60, w, 60), formFlat(), { ramp: CONC, body: 4, occ: 0 }, { z: 0.488 });
      ink(L, 0.486);
      for (let f = 0; f < 5; f++) { const fy = b - 12 - f * 11; L.rect(x, fy + 10, w, 1, CONC[2]); for (let k = 0; k < 4; k++) win(L, x + 4 + k * 13, fy, 10, 8); }
      L.rect(x + 22, b - 11, 12, 11, STEEL[0]); L.rect(x + 23, b - 10, 10, 10, GLASS[1]); L.rect(x + 23, b - 10, 10, 4, paper(LIT)); L.rect(x + 28, b - 10, 1, 10, STEEL[1]);
      L.rect(x - 1, b - 61, w + 2, 1, CONC[5]);
      // 펜트하우스: 옥상에 한 층 들여 지은 유리 집, 위는 평지붕 정원.
      paintSurface(L, shapeRect(x + 8, b - 72, w - 16, 11), formFlat(), { ramp: CONC, body: 5, occ: 0 }, { z: 0.484 });
      ink(L, 0.482); L.rect(x + 9, b - 70, w - 18, 7, GLASS[1]); L.rect(x + 9, b - 66, w - 18, 3, paper(LIT)); for (let xx = x + 9; xx < x + w - 9; xx += 7) L.rect(xx, b - 70, 1, 7, STEEL[1]);
      L.rect(x - 1, b - 62, w + 2, 1, GLASS[2]); for (let xx = x - 1; xx < x + w + 1; xx += 5) L.rect(xx, b - 64, 1, 3, STEEL[2]);
      flat(L, x + 8, b - 72, w - 16, 0.48, { garden: true });
      for (const [wx, ww] of [[144, 36], [270, 36]]) house(L, { x: wx, b: 82, w: ww, h: 15, rh: 11, bays: 3, doors: [1], base: 3, porch: false, z: 0.476 });
      chimney(L, 140, 86, 14, 0.478); chimney(L, 306, 86, 14, 0.478);
      gate(L, 224, 102);
      paintSurface(L, shapeRect(342, 98, 34, 10), formPlane({ origin: [359, 108], pitch: 50 }), { ramp: CONC, body: 4, occ: 0 }, { z: 0.469 });
      paintSurface(L, shapeRect(344, 99, 30, 8), formPlane({ origin: [359, 107], pitch: 50 }), { ramp: WATER, body: 2, occ: 0 }, { z: 0.468 });
      pavilion(L, 358, 98, 22);
    }
    // 마당 둘레: 원뿔 정원수 · 가로수 · 덤불 · 돌 · 철제 펜스. 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][tier];
    const keep = (px, py) => !zone || py > 100 || px < zone[0] || px > zone[1];
    for (const [px, py, h, sd] of [[172, 78, 30, 1], [348, 80, 34, 2], [60, 124, 28, 3], [438, 136, 30, 4], [44, 162, 30, 5], [424, 198, 28, 6]]) if (keep(px, py)) conifer(L, px, py, h, sd);
    for (const [gx, gy, k, sd] of [[106, 93, 1.0, 12], [384, 92, 1.05, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keep(gx, gy)) tree(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(bx, by)) bush(L, bx, by, r, sd);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - 240) / 213, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
    void flower; void ROCK; void PATH; void WALL; void YEL;
  }

  return {
    ramps: () => ({ lit: [BRICK.slice(0, 6), CONC.slice(0, 6)], flat: [SLATE_, STEEL, CONT, ...(MASK ? [MAG, YEL] : [])] }),
    tree, conifer, fence, pen, roof, wall, base, porch, chimney, jars, well, lamp, pavilion, gate, banner, stall, totem, sheaf, house, farmTier,
  };
}
