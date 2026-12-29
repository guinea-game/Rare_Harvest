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
            v = max((1 - math.hypot(x - bx, (y - by) * 1.6) / br) for bx, by, br in blobs)
            if v > 0 and v * 1.4 > (BAYER[y % 4][x % 4] + 0.5) / 16:
                g[y, x] = LIGHT
            elif rnd.random() < 0.02:
                g[y, x] = DARK
            else:
                g[y, x] = GRASS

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
