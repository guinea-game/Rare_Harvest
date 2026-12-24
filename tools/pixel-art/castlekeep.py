"""성섬의 성: 원경 성섬(isle_castle)의 성 부분을 그대로 떠서 가로세로 2배로 키우고 디테일을 더한다.  python castlekeep.py

결과: castle-scene/castle_keep.png (원본 1px = 성섬 1px, 투명 배경). 성섬 장면에 붙이는 일은 castlecompose.py 가 한다.
"""
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).parent
far = Image.open(here / '../../assets/pixel/isle_castle.webp').convert('RGBA').resize((114, 164), Image.NEAREST)
a = np.array(far)[0:100, 15:103].copy()          # 성 부분 (원경 1칸 = 원본 1px), 아래는 풀이라 자른다
a[a[..., 3] < 250] = 0                              # 반투명 찌꺼기 (하늘에 점으로 남는다)
green = (a[..., 3] > 0) & (a[..., 1].astype(int) > a[..., 0].astype(int) + 20) & (a[..., 1].astype(int) > a[..., 2].astype(int))
a[green] = (0xe2, 0xe1, 0xd6, 255)                  # 밑동에 섞인 풀은 벽으로
# 성 밑동: 마지막 줄을 아래로 10줄 이어 붙여 벽 · 문이 땅까지 내려오게
a = np.vstack([a, np.repeat(a[99:100], 10, axis=0)])
g = np.repeat(np.repeat(a, 2, axis=0), 2, axis=1)  # 가로세로 2배
H, W = g.shape[:2]
hexc = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)] + [255], np.uint8)
col = lambda y, x: '#%02x%02x%02x' % tuple(g[y, x, :3]) if g[y, x, 3] else None

WALL = {'#e2e1d6', '#e5e0d1'}
ROOF = {'#e67369', '#e4865e', '#dc7656', '#d76f56', '#ca634f', '#c25d50'}
BLUE = {'#6a92cc', '#5b7fba', '#5678aa'}
GLASS = {'#e4d8a0'}
MORTAR, ROOF_LINE, BLUE_LINE = hexc('#d4d1c4'), hexc('#c0564a'), hexc('#4a6aa0')

def put(x, y, c):
    if 0 <= x < W and 0 <= y < H:
        g[y, x] = hexc(c) if isinstance(c, str) else c

src = g.copy()
srccol = lambda y, x: '#%02x%02x%02x' % tuple(src[y, x, :3]) if src[y, x, 3] else None
for y in range(H):
    for x in range(W):
        c = srccol(y, x)
        if c in WALL:                     # 벽돌: 5줄마다 줄눈, 세로 이음은 줄마다 엇갈리게
            band = y // 6
            if y % 6 == 5 or (x + band * 4) % 8 == 0:
                g[y, x] = MORTAR
        elif c in ROOF:                   # 기와: 4줄마다 물결 줄
            if (y + (2 if (x // 4) % 2 else 0)) % 4 == 0:
                g[y, x] = ROOF_LINE
        elif c in BLUE:
            if (y + (2 if (x // 4) % 2 else 0)) % 4 == 0:
                g[y, x] = BLUE_LINE

# 창: 노란 유리 칸마다 가운데 창살 · 위쪽 밝은 빛 · 아래 창턱
seen = np.zeros((H, W), bool)
for y in range(H):
    for x in range(W):
        if seen[y, x] or srccol(y, x) not in GLASS:
            continue
        x1 = x
        while x1 + 1 < W and srccol(y, x1 + 1) in GLASS: x1 += 1
        y1 = y
        while y1 + 1 < H and srccol(y1 + 1, x) in GLASS: y1 += 1
        seen[y:y1 + 1, x:x1 + 1] = True
        if x1 - x >= 5:                   # 넓은 창만 가운데 창살 (좁은 창에 넣으면 숫자 1처럼 보인다)
            for yy in range(y, y1 + 1):
                put((x + x1) // 2, yy, '#747585')
        for xx in range(x, x1 + 1):
            put(xx, y, '#f4ecc0')
        for xx in range(x - 2, x1 + 3):
            put(xx, y1 + 2, '#f2f0e8'); put(xx, y1 + 3, '#b1adb1')

# 본성 앞 휘장 둘 (성문 양옆, 큰 창 사이)
for bx in (72, 98):
    for yy in range(118, 160):
        for xx in range(bx, bx + 8):
            put(xx, yy, '#b2404b' if xx in (bx, bx + 7) else '#d84e52')
    for xx in range(bx, bx + 8): put(xx, 118, '#e4b850'); put(xx, 119, '#e4b850')
    for yy in range(128, 138): put(bx + 3, yy, '#f0c860'); put(bx + 4, yy, '#f0c860')
    for xx in range(bx + 1, bx + 7): put(xx, 132, '#f0c860')
    for k in range(4): put(bx + k, 160 + k, '#b2404b'); put(bx + 7 - k, 160 + k, '#b2404b')

# 성문: 쇠띠 셋과 징
door = [(y, x) for y in range(H - 50, H) for x in range(W) if srccol(y, x) in ('#aa7b59', '#936a50', '#8e684f')]   # 깃대도 같은 나무색이라 아래쪽만
if door:
    ys, xs = zip(*door)
    y0, y1, x0, x1 = min(ys), max(ys), min(xs), max(xs)
    for yy in (y0 + 6, (y0 + y1) // 2, y1 - 6):
        for xx in range(x0, x1 + 1):
            if srccol(yy, xx) in ('#aa7b59', '#936a50', '#8e684f'): put(xx, yy, '#5a4040')
        for xx in range(x0 + 2, x1, 4): put(xx, yy - 1, '#c8c4bc')

# 밑동 담쟁이
for bx, n in ((4, 30), (20, 18), (W - 8, 34), (W - 24, 20)):
    for j in range(n):
        xx = bx + int(round(np.sin(j * 0.5 + bx) * 2))
        if g[H - 1 - j, xx, 3]: put(xx, H - 1 - j, '#4f9a40' if j % 3 else '#2c6a38'); put(xx + 1, H - 1 - j, '#86c850')

Image.fromarray(g, 'RGBA').save(here / 'castle-scene/castle_keep.png')
print('castle keep', W, 'x', H, '→ castle-scene/castle_keep.png')
