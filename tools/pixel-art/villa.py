"""별장섬 배경: 목장섬 원본 그림의 절벽 · 가장자리 꽃 · 다리는 그대로 두고, 윗면을 가구를 놓을 빈 잔디밭으로 깐다.
봄 · 여름 · 가을 · 겨울과 밤은 다른 섬처럼 seasons.Land 로 만든다.  python villa.py <out dir>

출력: villa_front{,_spring,_autumn,_winter}.webp, villa_night{…}.webp (4배, 하늘은 투명).
잔디밭 타원 (섬 그림 기준): 가운데 (240, 133), 가로 반지름 178, 세로 반지름 67. Villa.tsx 의 LAWN 과 같다.
"""
import math
import random
import sys
from pathlib import Path
import numpy as np
from PIL import Image
import seasons
from seasons import Land

out = Path(sys.argv[1])
here = Path(__file__).parent
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
SKY = (75, 163, 234)
GRASS, LIGHT, DARK, RIM = (173, 231, 102), (197, 235, 110), (155, 212, 87), (104, 158, 63)
CX, CY, RX, RY = 240, 133, 178, 67
CLEAR = (104, 24, 380, 197)  # 지울 네모 (x0, y0, x1, y1): 울타리 · 헛간 · 사일로 · 건초 · 나무

src = np.array(Image.open(here / 'ranch-scene/ranch.png').convert('RGB')).astype(int)
g = src.copy()
rnd = random.Random(7)
# 잔디 무늬: 낮은 주파수 얼룩 (밝은 잔디) + 드문드문 짙은 점. 가구가 잘 보이게 은은하게.
blobs = [(rnd.uniform(110, 370), rnd.uniform(80, 190), rnd.uniform(8, 20)) for _ in range(26)]
x0, y0, x1, y1 = CLEAR
for y in range(y0, y1):
    for x in range(x0, x1):
        d = ((x + 0.5 - CX) / RX) ** 2 + ((y + 0.5 - CY) / RY) ** 2
        if d > 1:
            if y < CY:
                g[y, x] = SKY  # 섬 위로 솟았던 건물 자리는 하늘로 (아래쪽은 원래 가장자리 그대로)
            continue
        # 윗 테두리: 짙은 테 한 줄, 그 아래 밝은 잔디 한 줄 (다른 섬 테두리와 비슷하게).
        dy_up = None
        if y < CY:
            yy = CY - RY * math.sqrt(max(0.0, 1 - ((x + 0.5 - CX) / RX) ** 2))
            dy_up = y - yy
        if dy_up is not None and dy_up < 1:
            g[y, x] = RIM
        elif dy_up is not None and dy_up < 3:
            g[y, x] = LIGHT
        else:
            # 깎은 잔디 줄무늬: 칸 (24px) 하나 건너 밝은 띠, 경계는 바둑판 점으로 살짝 흐린다.
            band = ((x - 120) // 24) % 2
            edge = abs(((x - 120) % 24) - 12) / 12
            light = band == 0 and edge < 0.92 or (band == 1 and edge > 0.95 and BAYER[y % 4][x % 4] < 6)
            if light:
                g[y, x] = LIGHT
            elif rnd.random() < 0.015:
                g[y, x] = DARK
            else:
                g[y, x] = GRASS


# ---------- 꾸밈: 뒤쪽 생울타리 · 앞쪽 꽃 줄 · 다리에서 들어오는 징검돌 · 뒤 모서리 나무 ----------
HEDGE, HEDGE_D, HEDGE_L = (78, 150, 64), (52, 112, 50), (120, 190, 86)
INK = (74, 42, 44)
FLOWERS = [(255, 138, 180), (255, 225, 74), (138, 200, 255), (255, 255, 255), (232, 64, 96)]


def rim_y(x):
    return CY - RY * math.sqrt(max(0.0, 1 - ((x + 0.5 - CX) / RX) ** 2))


def blob(cx0, cy0, rx, ry, base, dark, light):
    for yy in range(int(cy0 - ry) - 1, int(cy0 + ry) + 2):
        for xx in range(int(cx0 - rx) - 1, int(cx0 + rx) + 2):
            d = ((xx + 0.5 - cx0) / rx) ** 2 + ((yy + 0.5 - cy0) / ry) ** 2
            if d <= 1:
                g[yy, xx] = light if (yy < cy0 - ry * 0.3 and xx < cx0) else dark if yy > cy0 + ry * 0.35 else base
            elif d <= 1.35 and g[yy, xx].tolist() != list(base):
                g[yy, xx] = INK if d <= 1.2 else g[yy, xx]


# 생울타리: 뒤 테두리를 따라 둥근 덤불을 겹쳐 늘어놓고 꽃을 박는다.
for x in range(124, 360, 9):
    yb = rim_y(x) + 7
    blob(x, yb, 6.5, 5, HEDGE, HEDGE_D, HEDGE_L)
for x in range(128, 356, 7):
    yb = rim_y(x) + 5 + rnd.uniform(-2, 2)
    g[int(yb), x] = FLOWERS[rnd.randrange(len(FLOWERS))]
# 뒤 모서리 나무 둘 (잔디밭 칸 바깥).
for tx in (116, 362):
    ty = int(rim_y(tx) + 22)
    for yy in range(ty - 4, ty + 6):
        for xx in range(tx - 2, tx + 2):
            g[yy, xx] = (138, 90, 48) if xx < tx + 1 else (106, 66, 38)
    blob(tx, ty - 12, 11, 10, (74, 168, 74), (52, 126, 56), (122, 208, 106))
# 앞 테두리 꽃 줄: 잔디 타원 아래쪽 가장자리를 따라.
for x in range(130, 352, 5):
    yb = CY + RY * math.sqrt(max(0.0, 1 - ((x + 0.5 - CX) / RX) ** 2)) - 3
    c = FLOWERS[(x // 5) % len(FLOWERS)]
    g[int(yb), x] = c
    g[int(yb) - 1, x] = c
    g[int(yb), x + 1] = (90, 160, 70)
# 징검돌: 왼쪽 다리 끝에서 잔디밭으로.
for i, (sx, sy) in enumerate(((70, 132), (82, 135), (94, 132), (106, 136))):
    for yy in range(sy - 2, sy + 3):
        for xx in range(sx - 4, sx + 5):
            d = ((xx - sx) / 4.5) ** 2 + ((yy - sy) / 2.6) ** 2
            if d <= 1:
                g[yy, xx] = (232, 224, 208) if yy < sy - 0.5 else (200, 192, 176)
            elif d <= 1.5:
                g[yy, xx] = (120, 112, 100)

seasons.H = 270
land = Land(g, None, pockets=((0, 120, 61, 141),))
alpha = np.where(land.sky, 0, 255)


def save(a, name):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    im.resize((im.width * 4, im.height * 4), Image.NEAREST).save(out / f'{name}.webp', lossless=True, method=6)


for season, s in (('', land.farm), ('_spring', land.spring()), ('_autumn', land.autumn([], [(330, 60, 0)], (100, 380, 96, 204))), ('_winter', land.winter())):
    save(np.dstack([s, alpha]), f'villa_front{season}')
    save(np.dstack([land.night(s, ()), alpha]), f'villa_night{season}')
print('villa →', out)
