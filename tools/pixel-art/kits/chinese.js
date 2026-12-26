// @ts-check
// 중국풍 테마 도구: kit.js 의 hanok 과 같은 역할 함수를 돌려준다 (ramps tree conifer fence pen roof wall base porch chimney jars well lamp pavilion gate banner stall totem sheaf house farmTier).
// 붉은 기둥 · 강하게 휜 처마 · 녹색 유리기와 (대갓집은 황색, 평민은 회색 기와) · 흰 회벽 · 격자 창 · 홍등 · 패루 · 버드나무.
import { rampFrom, shapeRect, shapePoly, shapeEllipse, shapeEdge, shapeOp, formFlat, formPlane, formRound, formRidged, patternOf, paintSurface, crownMass, treeTrunk, hash2 } from './engine/pixelcore.js';

/** @param {{ R: Record<string, number[]>, shadow: Function, ink: Function, MASK: boolean, MAG: number[], YEL: number[], paper: (c: number) => number }} ctx */
export function chineseKit(ctx) {
  const { R, shadow, ink, MASK, MAG, YEL, paper } = ctx;
  const { LEAF, PINE, ROCK, WOOD, PATH, WATER, RED, PETAL } = R;

  /* ---------- 색 (새 램프 다섯) ---------- */
  const GREEN_ = rampFrom([0x0e3a2a, 0x1c6040, 0x2e8a52, 0x5cba6a, 0xa8e090], 7);   // 녹색 유리기와
  const GOLDT_ = rampFrom([0x6a3a0a, 0xb06a10, 0xe0a020, 0xf8d050, 0xfff0a0], 6);   // 황색 유리기와 · 금장식
  const CINN = rampFrom([0x4a0c10, 0x8a1a1c, 0xc42c24, 0xec5a3c, 0xffa070], 6);     // 붉은 기둥 · 문 · 홍등
  const PLAST = rampFrom([0x7c7a80, 0xbcbac0, 0xe8e6e8, 0xfcfcfa], 6);             // 흰 회벽
  const GREY_ = rampFrom([0x22242c, 0x3a3e4a, 0x5a606e, 0x868e9c, 0xb8c0cc], 6);    // 회색 기와 · 담 기와
  const GREEN = MASK ? MAG : GREEN_, GOLDT = MASK ? MAG : GOLDT_, GREY = MASK ? MAG : GREY_;

  /* ---------- 지붕: 처마 끝이 높이 치솟고, 용마루 양끝에 치미가 말려 올라간다 ---------- */
  function roof(L, x0, e, w, rh, z, { over = 8, lift = 6, hip = 10, dan = false, humble = false, grand = false } = {}) {
    const ramp = humble ? GREY : grand ? GOLDT : GREEN;
    const lf = humble ? Math.max(2, Math.round(lift * 0.5)) : lift;
    const l = x0 - over, r = x0 + w + over, n = 28, eave = [];
    const ey = (x) => { const d = Math.abs((x - l) / (r - l) - 0.5) * 2; return e + 2 - Math.round(lf * d ** 3); };
    for (let i = 0; i <= n; i++) { const x = l + (r - l) * (i / n); eave.push(x, ey(x)); }
    const xa = l + over + hip, xb = r - over - hip;
    // 처마 쪽이 오목하게: 지붕면을 두 단으로 (위는 가파르고 아래는 완만하게 퍼진다).
    const mid = e - Math.round(rh * 0.45);
    paintSurface(L, shapePoly([...eave, r - over * 0.4, mid, xb, e - rh, xa, e - rh, l + over * 0.4, mid]), formRidged(formPlane({ origin: [x0, e + 2], pitch: 46 }), { along: 'u', period: 3, profile: 'round', jitter: 0.1, seed: x0 }), { ramp, body: 3, occ: 0 }, { z });
    ink(L, z - 0.004);
    // 기와골: 용마루에서 처마로 3칸마다 어두운 줄 (위는 가파른 면, 아래는 퍼진 면을 따라).
    const topY = (x) => (x < xa ? e - rh + (xa - x) * (rh * 0.55) / Math.max(1, xa - l) : x > xb ? e - rh + (x - xb) * (rh * 0.55) / Math.max(1, r - xb) : e - rh);
    for (let x = Math.ceil(l + over * 0.5); x <= Math.floor(r - over * 0.5); x += 3) for (let y = Math.ceil(topY(x)) + 2; y < ey(x) - 1; y++) L.put(x, y, ramp[1]);
    for (let x = Math.ceil(l); x <= Math.floor(r); x++) L.put(x, ey(x), x % 2 ? ramp[5] : ramp[1]);   // 막새 줄
    L.rect(xa - 2, e - rh - 2, xb - xa + 4, 3, ramp[1]); L.rect(xa - 1, e - rh - 2, xb - xa + 2, 1, ramp[4]);   // 용마루
    // 치미: 용마루 끝이 안으로 말린다.
    for (const [cx, dir] of [[xa - 3, -1], [xb + 3, 1]]) { L.rect(cx - 1, e - rh - 6, 3, 5, ramp[1]); L.rect(cx - 1 + dir * 2, e - rh - 8, 2, 3, ramp[2]); L.put(cx, e - rh - 6, ramp[4]); }
    // 처마 끝 들림: 양 끝에 뾰족한 끝돌.
    for (const [x, dir] of [[Math.ceil(l), -1], [Math.floor(r), 1]]) { L.rect(x - (dir > 0 ? 1 : 0), ey(x) - 2, 2, 2, ramp[2]); L.put(x + dir, ey(x) - 3, ramp[3]); }
    if (!humble && w > 30) { const cx = Math.round((xa + xb) / 2); L.rect(cx - 2, e - rh - 5, 5, 3, GOLDT_[3]); L.put(cx, e - rh - 6, GOLDT_[4]); }   // 용마루 가운데 보주
    for (let x = x0 - 3; x <= x0 + w + 3; x += 2) L.put(x, e + 3, CINN[0]);                                   // 서까래 끝
    if (dan) for (let x = x0 - 2; x <= x0 + w + 2; x++) { L.put(x, e + 4, (x >> 1) % 3 === 0 ? GOLDT_[3] : GREEN_[3]); L.put(x, e + 5, (x >> 1) % 2 ? 0x2c4a9a : GREEN_[2]); }   // 채화 (들보 단청)
  }

  /** 벽: 붉은 기둥과 격자 창. bays 칸, doors 격자문 칸, earth 흙벽, open 트인 칸. */
  function wall(L, x0, b, w, h, z, bays, { doors = [], earth = false, open = [] } = {}) {
    paintSurface(L, shapeRect(x0, b - h, w, h), formFlat(), { ramp: earth ? PATH : PLAST, body: earth ? 3 : 4, occ: 0, pattern: patternOf(earth ? 'marks' : 'courses', { cell: 4, amount: 0.2, seed: x0 }) }, { z });
    ink(L, z - 0.002);
    const bw = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = Math.round(x0 + i * bw), xe = Math.round(x0 + (i + 1) * bw);
      if (open.includes(i)) { L.rect(x + 1, b - h + 2, xe - x - 1, h - 3, WOOD[0]); L.rect(x + 1, b - h + 2, xe - x - 1, 2, CINN[0]); }
      else if (doors.includes(i)) {
        // 격자문: 붉은 틀 안에 창호, 가로세로 격자 (위 2/3), 아래 판.
        L.rect(x + 2, b - h + 3, xe - x - 3, h - 4, CINN[1]); L.rect(x + 3, b - h + 4, xe - x - 5, Math.round((h - 6) * 0.62), paper(PLAST[3]));
        for (let lx = x + 5; lx < xe - 3; lx += 3) L.rect(lx, b - h + 4, 1, Math.round((h - 6) * 0.62), CINN[2]);
        for (let ly = b - h + 6; ly < b - h + 4 + Math.round((h - 6) * 0.62); ly += 3) L.rect(x + 3, ly, xe - x - 5, 1, CINN[2]);
        L.rect(x + 3, b - h + 4 + Math.round((h - 6) * 0.62), xe - x - 5, 1, CINN[0]); L.rect(Math.round((x + xe) / 2), b - h + 4, 1, h - 6, CINN[0]);
      } else if (!earth || i % 2 === 0) {
        // 둥근 · 네모 격자 창.
        const ww = Math.min(7, xe - x - 5);
        if (ww > 2) { const wx = x + Math.round((xe - x - ww) / 2); L.rect(wx - 1, b - h + 4, ww + 2, 7, CINN[1]); L.rect(wx, b - h + 5, ww, 5, paper(PLAST[3])); for (let k = 1; k < ww; k += 2) L.rect(wx + k, b - h + 5, 1, 5, CINN[2]); L.rect(wx, b - h + 7, ww, 1, CINN[2]); }
      }
    }
    for (let i = 0; i <= bays; i++) { const x = Math.min(x0 + w - 2, Math.round(x0 + i * bw)); L.rect(x, b - h, 2, h, earth ? WOOD[2] : CINN[2]); L.rect(x, b - h, 1, h, earth ? WOOD[4] : CINN[3]); }
    L.rect(x0, b - h, w, 2, earth ? WOOD[2] : CINN[1]); L.rect(x0, b - 2, w, 2, earth ? WOOD[3] : GREY_[2]);
  }
  /** 기단: 회색 돌 받침과 가운데 계단. */
  function base(L, x0, b, w, h, z) {
    paintSurface(L, shapeRect(x0 - 3, b, w + 6, h), formFlat(), { ramp: GREY_, body: 3, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x0 }) }, { z });
    ink(L, z - 0.002); L.rect(x0 - 3, b, w + 6, 1, GREY_[4]); const sx = Math.round(x0 + w / 2) - 5; L.rect(sx, b + h, 10, 2, GREY_[4]); L.rect(sx, b + h + 1, 10, 1, GREY_[2]);
  }
  /** 회랑 난간: 벽 앞 붉은 난간. */
  function porch(L, x0, b, w, z) { ink(L, z); L.rect(x0, b - 5, w, 1, CINN[2]); L.rect(x0, b - 2, w, 1, CINN[1]); for (let x = x0; x < x0 + w; x += 3) L.rect(x, b - 5, 1, 4, CINN[(x >> 1) % 2 ? 2 : 3]); }
  function chimney(L, x, y, h, z) { paintSurface(L, shapeRect(x - 3, y - h, 6, h), formRound({ of: 'cylinder', box: [x - 3, y - h, 6, h], bands: 3 }), { ramp: GREY_, body: 3, occ: 0, pattern: patternOf('courses', { cell: 3, seed: x }) }, { z }); ink(L, z - 0.003); L.rect(x - 4, y - h - 1, 8, 2, GREY[2]); L.rect(x - 1, y - h - 1, 2, 1, GREY_[0]); }
  /** 청화 · 녹유 항아리 무리. */
  function jars(L, x, y, small = false) {
    shadow(L, x + 2, y + 1, small ? 9 : 16, 3);
    const jar = (cx, by, rows, ramp, band) => {
      ink(L, 0.462);
      rows.forEach((hw, i) => { const yy = by - rows.length + i; L.rect(cx - hw, yy, hw * 2, 1, ramp[2]); L.put(cx - hw, yy, ramp[1]); L.put(cx + hw - 1, yy, ramp[0]); if (hw > 2) { L.put(cx - hw + 1, yy, ramp[3]); } if (i === band) L.rect(cx - hw + 1, yy, hw * 2 - 2, 1, 0x2c4a9a); });
      const top = by - rows.length; L.rect(cx - rows[0], top - 1, rows[0] * 2, 1, ramp[1]);
    };
    const big = [2, 3, 4, 5, 5, 5, 4, 4, 3], mid = [2, 3, 4, 4, 4, 3, 3], sm = [2, 3, 3, 3, 2];
    if (small) { jar(x - 3, y, mid, PLAST, 3); jar(x + 5, y, sm, GREEN_, -1); return; }
    jar(x - 9, y, big, PLAST, 4); jar(x + 1, y, mid, GREEN_, -1); jar(x + 10, y, big, PLAST, 4);
  }
  /** 우물: 돌 테, 작은 녹색 기와 지붕. */
  function well(L, x, b) {
    shadow(L, x + 3, b, 13, 4);
    paintSurface(L, shapeOp(shapeRect(x - 9, b - 8, 19, 6), shapeEllipse(x, b - 3, 9.5, 4), 'or'), formRound({ of: 'cylinder', box: [x - 9, b - 8, 19, 11], bands: 3 }), { ramp: GREY_, body: 3, occ: 0, pattern: patternOf('courses', { cell: 4, seed: 3 }) }, { z: 0.46 });
    paintSurface(L, shapeEllipse(x, b - 8, 7, 2), formFlat(), { ramp: WATER, body: 1, occ: 0 }, { z: 0.456 });
    ink(L, 0.45); L.rect(x - 8, b - 22, 2, 14, CINN[2]); L.rect(x + 7, b - 22, 2, 14, CINN[2]); L.rect(x + 1, b - 21, 1, 6, PLAST[2]); L.rect(x - 1, b - 15, 5, 4, WOOD[4]);
    roof(L, x - 8, b - 24, 17, 6, 0.448, { over: 4, lift: 4, hip: 3 });
  }
  /** 홍등 기둥: 둥근 붉은 등에 금 술. */
  function lamp(L, x, y) {
    shadow(L, x + 1, y + 1, 3, 1); ink(L, 0.45);
    L.rect(x, y - 16, 2, 17, WOOD[1]); L.rect(x - 3, y - 17, 8, 1, WOOD[1]); L.rect(x + 4, y - 17, 1, 2, GOLDT_[2]);
    L.rect(x + 2, y - 15, 5, 6, CINN[2]); L.rect(x + 3, y - 16, 3, 8, CINN[2]); L.rect(x + 3, y - 15, 1, 5, CINN[4]); L.rect(x + 4, y - 14, 2, 3, paper(CINN[3]));   // 등 속 (밤에 켜진다) L.rect(x + 2, y - 15, 5, 1, GOLDT_[2]); L.rect(x + 2, y - 10, 5, 1, GOLDT_[2]); L.rect(x + 4, y - 9, 1, 3, GOLDT_[3]);
  }
  /** 정자: 붉은 기둥 위 날렵한 녹색 지붕, 꼭대기 보주. w 너비. */
  function pavilion(L, x, b, w = 21) {
    const hw = Math.floor(w / 2), ph = Math.round(w * 0.7);
    shadow(L, x + 3, b + 1, hw + 6, 4);
    base(L, x - hw, b - 3, w - 1, 3, 0.462);
    ink(L, 0.458); for (const px of [x - hw + 1, x + hw - 2]) { L.rect(px, b - ph - 3, 2, ph, CINN[2]); L.rect(px, b - ph - 3, 1, ph, CINN[3]); } porch(L, x - hw, b - 3, w, 0.457);
    roof(L, x - hw, b - ph - 4, w, Math.round(w * 0.5), 0.452, { over: Math.round(w / 3.5), lift: 6, hip: Math.round(w / 3), dan: true });
    ink(L, 0.448); L.rect(x - 1, b - ph - 4 - Math.round(w * 0.5) - 7, 3, 4, GOLDT_[3]);
  }
  /** 패루: 붉은 기둥 넷, 위에 지붕 셋, 가운데 현판. half 는 양옆 담 길이 (패루만이면 13). */
  function gate(L, x, b, half = 64) {
    for (const [x0, x1] of [[x - half, x - 16], [x + 16, x + half]]) { if (x1 - x0 < 2) continue; fence(L, [[x0, b], [x1, b]]); }
    ink(L, 0.446); for (const px of [x - 15, x - 6, x + 5, x + 14]) { L.rect(px, b - 24, 2, 24, CINN[2]); L.rect(px, b - 24, 1, 24, CINN[3]); L.rect(px - 1, b - 2, 4, 2, GREY_[2]); }
    L.rect(x - 16, b - 20, 32, 2, CINN[1]); L.rect(x - 7, b - 26, 14, 6, GOLDT_[1]); L.rect(x - 6, b - 25, 12, 4, 0x2c4a9a); L.rect(x - 4, b - 24, 8, 2, GOLDT_[3]);
    roof(L, x - 7, b - 27, 14, 7, 0.44, { over: 4, lift: 5, hip: 2, dan: true });
    roof(L, x - 18, b - 22, 9, 5, 0.442, { over: 3, lift: 4, hip: 1 }); roof(L, x + 9, b - 22, 9, 5, 0.442, { over: 3, lift: 4, hip: 1 });
  }
  /** 붉은 깃발: 장대에 세로 깃발과 금 테. */
  function banner(L, x, y, c = CINN[2]) { ink(L, 0.44); L.rect(x, y, 1, 22, WOOD[1]); L.rect(x - 1, y - 1, 3, 1, GOLDT_[3]); L.rect(x + 1, y + 1, 7, 14, c); L.rect(x + 1, y + 1, 7, 1, GOLDT_[3]); L.rect(x + 1, y + 14, 7, 1, GOLDT_[3]); L.rect(x + 3, y + 4, 3, 7, GOLDT_[3]); L.rect(x + 4, y + 5, 1, 5, c); for (let k = 0; k < 7; k += 2) L.put(x + 1 + k, y + 15, GOLDT_[2]); }
  /** 노점: 붉은 천 차양, 좌판. */
  function stall(L, x, b, w = 26) {
    shadow(L, x + w / 2 + 2, b + 1, w * 0.6, 3);
    ink(L, 0.452); for (const px of [x, x + w - 2]) L.rect(px, b - 18, 2, 18, CINN[1]);
    L.rect(x - 1, b - 7, w + 2, 2, WOOD[4]); L.rect(x, b - 5, w, 5, WOOD[1]); L.rect(x + 1, b - 5, w - 2, 1, WOOD[3]);
    for (let k = 0; k < w - 4; k += 4) L.rect(x + 2 + k, b - 9, 3, 2, [RED[2], PETAL[2], LEAF[4], GOLDT_[3]][(k >> 2) % 4]);
    const cloth = shapePoly([x - 4, b - 17, x + w / 2, b - 22, x + w + 4, b - 17, x + w + 2, b - 14, x - 2, b - 14]);
    paintSurface(L, cloth, formPlane({ origin: [x, b - 16], pitch: 30 }), { ramp: CINN, body: 2, occ: 0, pattern: patternOf('streaks', { along: 'u', cell: [5, 3], amount: 0.2, seed: x }) }, { z: 0.448 });
    ink(L, 0.446); L.rect(x - 2, b - 14, w + 4, 1, GOLDT_[2]);
  }
  /** 작은 돌탑 (솟대 자리). */
  function totem(L, x, y) {
    shadow(L, x + 1, y + 1, 5, 2); ink(L, 0.445);
    for (let k = 0; k < 4; k++) { const hw = 4 - k, yy = y - k * 6; L.rect(x - hw, yy - 4, hw * 2 + 1, 4, GREY_[3 - (k % 2)]); L.rect(x - hw - 1, yy - 5, hw * 2 + 3, 1, GREY_[4]); }
    L.rect(x, y - 28, 1, 4, GOLDT_[3]);
  }
  /** 볏단 더미 (건초 자리). */
  function sheaf(L, x, y, r) {
    shadow(L, x + 2, y + 1, r + 3, 3);
    const h = r * 2.2;
    paintSurface(L, shapeEdge(shapePoly([x - r, y, x - r * 0.85, y - h * 0.5, x - r * 0.3, y - h, x + r * 0.3, y - h, x + r * 0.85, y - h * 0.5, x + r, y]), { kind: 'scallop', amp: 1, cell: 3, sides: 'bottom', seed: x }), formRound({ of: 'cone', box: [x - r, y - h, r * 2, h], bands: 3, light: [-1, -0.4] }), { ramp: PATH, body: 4, occ: 0, pattern: patternOf('streaks', { along: 'v', cell: [2, 5], amount: 0.35, seed: x }) }, { z: 0.46 });
    ink(L, 0.457); L.rect(x - 2, Math.round(y - h) - 2, 4, 3, PATH[1]); L.rect(x - Math.round(r * 0.7), Math.round(y - h * 0.5), Math.round(r * 1.4), 1, CINN[1]);
  }
  /** 버드나무: 굵은 줄기, 늘어진 가지 (활엽수 자리, 가을엔 노랗게 물든다). */
  function willow(L, x, y, k, seed) {
    shadow(L, x + 4, y, 17 * k, 5 * k);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: 20 * k, w: 5 * k, flare: 3, limbs: 3, ramp: WOOD, body: 2, seed });
    const cy = y - 26 * k;
    crownMass(L.brush({ z: 0.45, occ: 0 }), { x, y: cy, rx: 17 * k, ry: 10 * k, ramp: LEAF, body: 4, clumps: 5, gaps: 0.1, marks: 0.15, seed });
    // 늘어진 가지: 관 아래로 실처럼.
    L.brush({ z: 0.447, occ: 0, nx: 0, ny: 0.2 });
    for (let i = 0; i < 12; i++) {
      const sx = Math.round(x - 16 * k + i * (32 * k / 11) + (hash2(i, 1, seed) - 0.5) * 3), len = Math.round((8 + hash2(i, 2, seed) * 10) * k), sy = Math.round(cy + 4 * k + Math.sin((i / 11) * Math.PI) * 4 * k);
      for (let j = 0; j < len; j++) L.put(sx + Math.round(Math.sin(j * 0.4 + i) * 0.6), sy + j, LEAF[j < 2 ? 5 : (i + j) % 3 === 0 ? 3 : 4]);
    }
  }
  /** 소나무: 구름처럼 납작한 솔잎 덩이를 층층이 (중국 산수화 소나무). */
  function pine(L, x, y, h, seed) {
    shadow(L, x + 3, y, h * 0.4, 3);
    treeTrunk(L.brush({ z: 0.47, occ: 0 }), { x, y, h: h * 0.7, w: 4, flare: 2, limbs: 3, ramp: WOOD, body: 2, seed });
    for (const [dx, kk, r] of [[-5, 0.45, 0.3], [5, 0.62, 0.3], [-3, 0.8, 0.24], [3, 0.96, 0.18]]) crownMass(L.brush({ z: 0.45 - kk * 0.004, occ: 0 }), { x: x + dx, y: y - h * kk, rx: h * r, ry: h * 0.09, ramp: PINE, body: 4, clumps: 3, gaps: 0.05, marks: 0.12, seed: seed + dx });
  }
  /** 흰 회벽 낮은 담: 위에 회색 기와. */
  function fence(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.444);
        L.put(x, y, GREY_[1]); for (let dy = 1; dy < 6; dy++) L.put(x, y - dy, dy === 1 ? PLAST[1] : PLAST[(x >> 2) % 5 === 0 && dy === 3 ? 1 : 3]);
        L.put(x, y - 6, GREY[2]); L.put(x, y - 7, x % 2 ? GREY[4] : GREY[1]); } }
  }
  /** 대나무 울: 초록 · 연두 대 마디. */
  function pen(L, pts) {
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n); ink(L, 0.445);
        L.put(x, y - 8, PATH[4]); L.put(x, y - 4, PATH[4]); L.brush({ ny: 0.4 }); L.put(x, y - 7, PATH[2]); L.put(x, y - 3, PATH[2]); } }
    for (const [x, y] of pts) { ink(L, 0.44); L.rect(x - 1, y - 11, 2, 12, LEAF[4]); L.rect(x - 1, y - 11, 1, 12, LEAF[5]); L.rect(x - 1, y - 7, 2, 1, LEAF[2]); L.rect(x - 1, y - 3, 2, 1, LEAF[2]); }
  }

  /** 집 한 채: 기단 + 벽 + 지붕 (+ 난간). humble 흙벽 회색 기와, grand 황색 기와와 채화. */
  function house(L, { x, b, w, h, rh, z = 0.48, bays = 3, doors = [1], humble = false, grand = false, open = [], porch: pr = true, base: bh = 3 }) {
    shadow(L, x + w / 2 + 3, b + bh + 1, w * 0.62, 4);
    if (bh) base(L, x, b, w, bh, z + 0.004);
    wall(L, x, b, w, h, z, bays, { doors, earth: humble, open });
    if (pr && !humble) porch(L, x + 2, b, w - 4, z - 0.006);
    roof(L, x, b - h, w, rh, z - 0.01, { over: Math.max(5, Math.round(w / 8)), lift: grand ? 8 : 6, hip: Math.round(w / 5.5), dan: grand, humble, grand });
  }

  /** 농장 집 단계: 0 흙집 · 1 사합원 한 채 · 2 사합원 · 3 누각 딸린 대저택. 마당 둘레는 한옥 단계와 같은 자리. */
  function farmTier(L, tier, { rock, bush, flower, CX, rim }) {
    if (tier === 0) {
      house(L, { x: 194, b: 78, w: 54, h: 15, rh: 14, humble: true, bays: 3, doors: [1], base: 2, porch: false });
      chimney(L, 255, 79, 12, 0.476);
      jars(L, 166, 88); well(L, 290, 82); totem(L, 318, 90);
    }
    if (tier === 1) {
      house(L, { x: 186, b: 79, w: 74, h: 20, rh: 16, bays: 5, doors: [1, 2, 3], base: 4 });
      chimney(L, 270, 83, 18, 0.478);
      jars(L, 158, 92); well(L, 300, 86); lamp(L, 196, 92); lamp(L, 250, 92);
    }
    if (tier === 2) {
      house(L, { x: 196, b: 74, w: 58, h: 18, rh: 15, bays: 4, doors: [1, 2], base: 4, z: 0.488 });
      chimney(L, 262, 78, 16, 0.486);
      for (const [wx, ww, d] of [[148, 42, [1]], [266, 42, [1]]]) house(L, { x: wx, b: 85, w: ww, h: 15, rh: 12, bays: 3, doors: d, base: 3, z: 0.476 });
      fence(L, [[154, 98], [210, 98]]); fence(L, [[240, 98], [300, 98]]);
      lamp(L, 214, 100); lamp(L, 234, 100);
      chimney(L, 144, 89, 14, 0.478); jars(L, 336, 94); totem(L, 128, 96);
    }
    if (tier === 3) {
      house(L, { x: 186, b: 72, w: 74, h: 22, rh: 18, bays: 5, doors: [1, 2, 3], grand: true, base: 6, z: 0.49 });
      for (const [wx, ww] of [[144, 36], [266, 36]]) house(L, { x: wx, b: 82, w: ww, h: 15, rh: 11, bays: 3, doors: [1], base: 3, z: 0.476 });
      // 누각: 오른쪽 뒤 2층 정자 (아래층 기둥 · 위층 난간 · 녹색 지붕 둘).
      { const tx = 318, tb = 86; shadow(L, tx + 3, tb + 1, 16, 4); base(L, tx - 13, tb - 3, 26, 3, 0.47);
        ink(L, 0.466); for (const px of [tx - 12, tx + 10]) { L.rect(px, tb - 36, 2, 33, CINN[2]); L.rect(px, tb - 36, 1, 33, CINN[3]); }
        roof(L, tx - 12, tb - 18, 24, 7, 0.462, { over: 5, lift: 5, hip: 3 }); porch(L, tx - 12, tb - 18, 24, 0.46);
        wall(L, tx - 10, tb - 19, 20, 12, 0.458, 2, { doors: [] });
        roof(L, tx - 10, tb - 31, 20, 11, 0.454, { over: 6, lift: 7, hip: 4, dan: true, grand: true }); }
      chimney(L, 140, 86, 14, 0.478);
      gate(L, 224, 102);
      lamp(L, 200, 104); lamp(L, 246, 104);
    }
    // 마당 둘레: 소나무 · 버드나무 · 덤불 · 돌 · 회벽 담. 큰 집일수록 집 둘레를 비운다.
    const zone = [null, [150, 330], [120, 352], [118, 380]][tier];
    const keep = (x, y) => !zone || y > 100 || x < zone[0] || x > zone[1];
    for (const [px, py, h, sd] of [[172, 78, 34, 1], [348, 80, 38, 2], [60, 124, 30, 3], [438, 136, 32, 4], [44, 162, 34, 5], [424, 198, 30, 6]]) if (keep(px, py)) pine(L, px, py, h, sd);
    for (const [gx, gy, k, sd] of [[106, 93, 1.05, 12], [384, 92, 1.1, 14], [78, 110, 0.8, 13], [412, 114, 0.85, 15]]) if (keep(gx, gy)) willow(L, gx, gy, k, sd);
    rock(L, 128, 92, 8, 7, 1); rock(L, 428, 122, 8, 7, 3); rock(L, 428, 164, 13, 11, 4); rock(L, 104, 201, 11, 8, 5); rock(L, 372, 201, 11, 8, 6); rock(L, 60, 134, 7, 6, 7);
    for (const [bx, by, r, sd] of [[122, 98, 6, 6], [52, 146, 8, 7], [58, 176, 8, 8], [436, 150, 8, 9], [416, 172, 7, 10], [396, 198, 7, 11], [440, 180, 8, 12], [90, 112, 6, 13], [402, 118, 6, 14]]) if (keep(bx, by)) bush(L, bx, by, r, sd);
    fence(L, [[38, 150], [36, 164], [42, 178], [54, 188], [66, 194]]); fence(L, [[442, 152], [444, 168], [438, 184], [426, 194], [412, 201]]);
    for (let i = 0; i < 26; i++) { const vx = Math.round(48 + i * 15.4 + hash2(i, 5, 1) * 7), u = (vx - CX) / 213, y0 = Math.round(139 + 72 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), 1 / 2.6)), n = 5 + Math.round(hash2(i, 6, 1) * 15); if (vx > 66 && vx < 96) continue; for (let j = 0; j < n; j++) { const dx = Math.round(Math.sin(j * 0.6 + i)); L.brush({ z: 0.54, occ: 0, nx: j % 4 < 2 ? -0.4 : 0.3, ny: -0.1 }); L.rect(vx + dx, y0 + j, j < n - 4 ? 4 : 2, 1, LEAF[3 + ((j >> 1) % 2) + (i % 2)]); } }
    void flower; void rim;
  }

  return {
    ramps: () => ({ lit: [GREEN.slice(0, 6), PLAST.slice(1, 6)], flat: [GOLDT_, CINN, GREY_, ...(MASK ? [MAG, YEL] : [])] }),
    /** 활엽수 (서양 사과나무 자리): 버드나무. */
    tree: willow,
    /** 침엽수 (서양 측백 자리): 산수화 소나무. */
    conifer: (L, x, y, h, seed) => pine(L, x, y, h * 1.05, seed),
    fence, pen,
    roof: (L, x0, e, w, rh, z, o = {}) => roof(L, x0, e, w, rh, z, o),
    wall, base, porch, chimney, jars, well, lamp, pavilion, gate, banner, stall, totem, sheaf, house, farmTier,
  };
}
