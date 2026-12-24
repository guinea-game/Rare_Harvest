"""어장섬 연못: 물을 에메랄드빛으로 바꾸고 물가에 돌 · 풀 · 부들을 둔다. islands.py 가 원본 그림(fishery.png)에 덧칠한다.

물빛은 청록(색상 165° 넘게)으로 잡는다. 그보다 초록 쪽이면 seasons.Land 가 잔디로 보고 가을에 갈색으로 칠한다.
"""
import colorsys
import math
from collections import deque
import numpy as np

hexc = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)])

# 원래 파란 물빛 → 에메랄드 (깊은 곳일수록 짙은 청록, 물가는 옅은 옥빛).
WATER = {
    '#2c5a94': '#0b5e6e', '#2a6cb8': '#0d7680', '#4591d7': '#14989e', '#5695cb': '#1fa8a6',
    '#5eafef': '#2bbdb3', '#68b4ef': '#3cc6b9', '#70bcf3': '#45ccbe', '#83c8f7': '#5fd9c8',
    '#90c9ef': '#84e0d6', '#98d3f9': '#8ee8dc', '#addefa': '#c4f7ec',
}
FOAM = '#c4f7ec'
SAND = '#edd994'
SEED = (180, 150)  # 연못 안 한 점

STONE = ('#6e6268', '#8f8486', '#b0a6a4', '#cfc8c2', '#ece8e0')  # 테두리 → 밝은 면
GRASS = ('#367a53', '#48945f', '#66ad4a', '#9bd457')
STALK = ('#367a53', '#48945f')
LEAF = '#66ad4a'
HEAD = ('#5a3420', '#8a5430', '#b07a48')


def _check():
    for c in WATER.values():
        h, s, _ = colorsys.rgb_to_hsv(*(hexc(c) / 255))
        assert h > 165 / 360 or s <= 0.3, c


def water_mask(g):
    """SEED 에서 파란 물빛을 따라 번진 영역 (가운데 부두 · 연잎 · 배는 빠진다)."""
    H, W, _ = g.shape
    code = g[..., 0] << 16 | g[..., 1] << 8 | g[..., 2]
    blue = np.isin(code, [int(c[1:], 16) for c in WATER])
    m = np.zeros((H, W), bool)
    q = deque([SEED])
    while q:
        x, y = q.popleft()
        if 0 <= x < W and 0 <= y < H and blue[y, x] and not m[y, x]:
            m[y, x] = True
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    # 부두 · 연잎에 둘러싸인 물 조각도 넣는다.
    ys, xs = np.nonzero(m)
    box = np.zeros_like(m)
    box[ys.min():ys.max() + 1, xs.min():xs.max() + 1] = True
    return m | (blue & box), blue


def put(g, x, y, c):
    if 0 <= y < g.shape[0] and 0 <= x < g.shape[1]:
        g[y, x] = hexc(c)


def stone(g, x, y, w, h):
    """(x, y) = 바닥 가운데. 위가 밝고 아래 오른쪽이 어두운 둥근 돌."""
    x0 = x - w // 2
    for j in range(h):
        for i in range(w):
            # 모서리를 깎은 둥근 모양
            if (j == 0 or j == h - 1) and (i == 0 or i == w - 1):
                continue
            edge = j == 0 or j == h - 1 or i == 0 or i == w - 1 or ((j == 1 or j == h - 2) and (i == 0 or i == w - 1))
            if edge:
                c = STONE[0]
            else:
                t = (j - 1) / max(1, h - 3) * 0.7 + (i - 1) / max(1, w - 3) * 0.3
                c = STONE[4] if t < 0.15 else STONE[3] if t < 0.45 else STONE[2] if t < 0.8 else STONE[1]
            put(g, x0 + i, y - h + 1 + j, c)
    # 바닥에 드리운 그림자 한 줄
    for i in range(1, w - 1):
        if g[y + 1, x0 + i].tolist() == hexc(SAND).tolist():
            put(g, x0 + i, y + 1, '#d8c27e')


def tuft(g, x, y, k):
    """(x, y) = 뿌리. k: 모양 고르기."""
    blades = (((-3, 3, 1), (-2, 4, 2), (-1, 6, 1), (0, 5, 3), (1, 7, 2), (2, 4, 3), (3, 3, 1)),
              ((-2, 4, 1), (-1, 5, 2), (0, 7, 3), (1, 4, 1), (2, 5, 2)),
              ((-2, 3, 2), (-1, 5, 1), (0, 4, 3), (1, 6, 2), (2, 3, 1)))[k % 3]
    for dx, h, c in blades:
        lean = -1 if dx < 0 else 1 if dx > 0 else 0
        for j in range(h):
            xx = x + dx + (lean if j >= h - 2 and h > 3 else 0)
            put(g, xx, y - j, GRASS[0] if j == 0 else GRASS[c])


def cattails(g, x, y, stalks, mask):
    """(x, y) = 물가 바닥. stalks: (dx, 높이) — 갈색 이삭을 단 줄기."""
    for dx, h in stalks:
        sx = x + dx
        for j in range(h):
            put(g, sx, y - j, STALK[(j + dx) % 2 == 0])
        # 이삭: 2px 너비 4px 높이, 왼쪽이 밝다. 위로 가는 끝 한 칸.
        top = y - h
        for j in range(4):
            put(g, sx, top - j, HEAD[2] if j in (1, 2) else HEAD[1])
            put(g, sx + 1, top - j, HEAD[0] if j == 3 or j == 0 else HEAD[1])
        put(g, sx, top - 4, STALK[0])
        put(g, sx, top - 5, STALK[1])
    # 긴 잎 두 장
    for side in (-1, 1):
        lx = x + (min(d for d, _ in stalks) - 1 if side < 0 else max(d for d, _ in stalks) + 2)
        for j in range(5):
            put(g, lx + side * (j // 2), y - j, LEAF if j else STALK[0])
    # 물에 선 줄기 밑동에 물결
    for i in range(min(d for d, _ in stalks) - 2, max(d for d, _ in stalks) + 4):
        if mask[y + 1, x + i] and (i % 3):
            put(g, x + i, y + 1, FOAM)


def edge(mask, c, ang, inset):
    """중심 c 에서 ang 방향으로 나가며 마지막 물 칸 (inset > 0 이면 물 안쪽, < 0 이면 모래 쪽)."""
    cx, cy = c
    dx, dy = math.cos(ang), math.sin(ang)
    last = None
    for r in range(300):
        x, y = round(cx + dx * r), round(cy + dy * r)
        if not (0 <= y < mask.shape[0] and 0 <= x < mask.shape[1]):
            break
        if mask[y, x]:
            last = r
    r = last - inset
    return round(cx + dx * r), round(cy + dy * r)


# 물 · 모래 · 잔디: 물가를 옮길 때 따라 움직이는 바탕색. 부두 · 배 · 연잎 · 소품은 제자리에 둔다.
GROUND = [*WATER, SAND, '#ade766', '#c5eb6e', '#9bd457']
KEEP = ((236, 96, 272, 172), (266, 140, 290, 176))  # 부두, 배


def wobble(t):
    """물가 출렁임 (타원 반지름에 곱할 몫). 위쪽 가운데 부두 자리는 그대로."""
    n = 0.09 * math.sin(2 * t + 1.0) + 0.06 * math.sin(3 * t + 2.3) + 0.045 * math.sin(5 * t + 0.7) + 0.03 * math.sin(7 * t + 4.1)
    bump = lambda at, wide: math.exp(-(math.atan2(math.sin(t - math.radians(at)), math.cos(t - math.radians(at))) / wide) ** 2)
    n += 0.075 * bump(-42, 0.38) - 0.035 * bump(8, 0.4)  # 오른쪽 위가 꺾여 들어가 찌그러지지 않게
    pier = math.exp(-((math.atan2(math.sin(t + math.pi / 2), math.cos(t + math.pi / 2))) / 0.35) ** 2)
    return n * (1 - pier)


def reshape(g, mask):
    """둥근 타원 연못을 비정형으로: 물가 근처만 지름 방향으로 밀고 당긴다 (가운데와 바깥 잔디는 그대로)."""
    H, W, _ = g.shape
    ys, xs = np.nonzero(mask)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    rx, ry = (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
    code = g[..., 0] << 16 | g[..., 1] << 8 | g[..., 2]
    ground = np.isin(code, [int(c[1:], 16) for c in GROUND])
    yy, xx = np.mgrid[0:H, 0:W]
    u, v = (xx - cx) / rx, (yy - cy) / ry
    rho = np.hypot(u, v)
    t = np.arctan2(v, u)
    n = np.vectorize(wobble)(t)
    w = np.clip((rho - 0.55) / 0.45, 0, 1) * np.clip((1.55 - rho) / 0.35, 0, 1)
    w = w * w * (3 - 2 * w)
    src = np.maximum(rho - n * w, 0)
    k = np.where(rho > 0, src / np.maximum(rho, 1e-9), 1)
    sx = np.clip(np.rint(cx + u * k * rx), 0, W - 1).astype(int)
    sy = np.clip(np.rint(cy + v * k * ry), 0, H - 1).astype(int)
    # 물과 모래띠 안의 것(연잎 · 갈대 · 모래 그늘)은 물가와 함께 옮긴다. 그 밖은 바탕색만.
    ring = mask | (np.all(g == hexc(SAND), axis=-1) & (rho < 1.6))
    for _ in range(2):
        ring = ring | np.roll(ring, 1, 0) | np.roll(ring, -1, 0) | np.roll(ring, 1, 1) | np.roll(ring, -1, 1)
    reed = np.isin(code, [0x48945f, 0x367a53])  # 원래 있던 갈대는 곧게 제자리에
    move = (ground | ring) & ~reed
    out = g.copy()
    take = move & move[sy, sx]
    out[take] = g[sy, sx][take]
    # 지름 방향으로 늘린 자리에 생긴 바둑판 무늬를 3x3 다수결로 고른다 (바탕색끼리만).
    oc = out[..., 0] << 16 | out[..., 1] << 8 | out[..., 2]
    gr = np.isin(oc, [int(c[1:], 16) for c in GROUND]) & (w > 0)
    for _ in range(2):
        nb = np.stack([np.roll(np.roll(oc, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)])
        vals, idx = np.unique(nb, return_inverse=True)
        cnt = np.stack([(idx.reshape(nb.shape) == i).sum(0) for i in range(len(vals))])
        best = vals[cnt.argmax(0)]
        flip = gr & (cnt.max(0) >= 5) & (best != oc) & np.isin(best, [int(c[1:], 16) for c in GROUND])
        oc = np.where(flip, best, oc)
    out = np.stack([oc >> 16, oc >> 8 & 255, oc & 255], -1)
    for x0, y0, x1, y1 in KEEP:
        out[y0:y1, x0:x1] = g[y0:y1, x0:x1]
    return out


def pond(g):
    _check()
    g = g.copy()
    g = reshape(g, water_mask(g)[0])
    mask, blue = water_mask(g)
    for a, b in WATER.items():
        hit = mask & np.all(g == hexc(a), axis=-1)
        g[hit] = hexc(b)
    ys, xs = np.nonzero(mask)
    c = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
    deg = math.radians
    # 물가 한 줄을 옥빛 거품으로 (점선)
    H, W = mask.shape
    sand = np.all(g == hexc(SAND), axis=-1)
    near = np.zeros_like(mask)
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        near |= np.roll(np.roll(sand, dy, 0), dx, 1)
    yy, xx = np.mgrid[0:H, 0:W]
    g[mask & near & ((xx // 2 + yy) % 5 != 0)] = hexc(FOAM)
    # 각도: 0° 오른쪽, 90° 아래 (화면 기준). 위쪽 가운데(-100°~-70°)는 부두라 비운다.
    for a, inset, w, h in ((-150, -1, 10, 7), (-142, -6, 6, 4), (-157, -7, 5, 3),
                           (-52, -1, 9, 6), (-44, -6, 5, 4),
                           (20, -1, 10, 7), (26, -2, 6, 4), (-4, -7, 5, 3),
                           (94, -1, 11, 7), (101, -2, 6, 5), (88, -5, 5, 3),
                           (163, -1, 8, 6), (170, -5, 5, 3), (-118, -2, 6, 4), (58, -1, 7, 5)):
        x, y = edge(mask, c, deg(a), inset)
        stone(g, x, y, w, h)
    for i, (a, inset) in enumerate(((-168, -4), (-160, -9), (-128, -4), (-122, -8), (-108, -3), (-62, -4), (-56, -9),
                                    (-34, -3), (-12, -5), (22, -4), (28, -9), (46, -5), (70, -4), (76, -8),
                                    (112, -4), (118, -8), (132, -4), (156, -6), (176, -4), (-178, -8))):
        x, y = edge(mask, c, deg(a), inset)
        tuft(g, x, y, i)
    for a, inset, stalks in ((-161, 2, ((0, 9), (3, 12), (5, 8), (8, 10))), (-30, 2, ((0, 10), (3, 13), (6, 9))),
                             (156, 2, ((0, 8), (3, 11), (6, 9), (9, 12))), (34, 2, ((0, 9), (3, 12), (6, 8))),
                             (-136, 1, ((0, 8), (3, 10)))):
        x, y = edge(mask, c, deg(a), inset)
        cattails(g, x, y, stalks, mask)
    return g
