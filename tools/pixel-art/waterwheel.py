"""테마 풍차섬의 물레방아 바퀴 (한옥 · 일본풍 · 중국풍 · 사막 공용).  python waterwheel.py <out dir>

60x60 한 장, 여덟 장 가로띠 (4배). 날개가 여덟이라 45도를 여덟 장에 나누면 이어진다.
게임은 바퀴 축을 섬 그림의 (240, 74) 에 맞춘다 (SkyIsles.tsx 의 WHEEL_HUB).
waterwheel_night 는 같은 바퀴를 달빛으로.
"""
import math
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
S, FRAMES, C = 60, 8, 29.5
hexc = lambda s: (int(s[1:3], 16), int(s[3:5], 16), int(s[5:7], 16))
INK, DARK, MID, LIT, HI = map(hexc, ('#3a2024', '#5e3828', '#8e5a36', '#b87c4c', '#dcaa70'))
WATER, FOAM = hexc('#7cc8f0'), hexc('#e8f8ff')


def wheel(turn):
    g = np.zeros((S, S, 4), np.uint8)

    def put(x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < S and 0 <= y < S:
            g[y, x] = (*c, 255)

    yy, xx = np.mgrid[0:S, 0:S]
    d = np.hypot(xx - C, yy - C)
    ang = np.arctan2(yy - C, xx - C)
    light = np.cos(ang + 2.3)                      # 왼쪽 위가 밝다
    # 바깥 테 (r 21~24) 와 안쪽 테 (r 9~10)
    for r0, r1 in ((21, 24.2), (8.6, 10.4)):
        ring = (d >= r0) & (d < r1)
        tone = np.where(light > 0.45, 3, np.where(light > -0.2, 2, 1))
        edge = (d < r0 + 0.9) | (d >= r1 - 0.9)
        for t, c in ((1, DARK), (2, MID), (3, LIT)):
            g[ring & (tone == t)] = (*c, 255)
        g[ring & edge] = (*INK, 255)
    # 바퀴살 여덟
    for k in range(8):
        a = turn + k * math.pi / 4
        for r in np.arange(4, 21, 0.5):
            for w in (-0.6, 0.6):
                put(C + math.cos(a) * r - math.sin(a) * w, C + math.sin(a) * r + math.cos(a) * w, LIT if math.cos(a + 2.3) > 0 else MID)
    # 물받이 날개 열여섯: 테 밖으로 네모나게
    for k in range(16):
        a = turn + k * math.pi / 8 + math.pi / 16
        ca, sa = math.cos(a), math.sin(a)
        for r in np.arange(23.5, 29.5, 0.5):
            for w in np.arange(-2, 2.5, 0.5):
                c = INK if abs(w) >= 2 or r >= 29 else (HI if math.cos(a + 2.3) > 0.3 else LIT if math.cos(a + 2.3) > -0.4 else MID)
                put(C + ca * r - sa * w, C + sa * r + ca * w, c)
        # 아래쪽 날개에서 떨어지는 물
        if sa > 0.55:
            for j in range(3):
                put(C + ca * 30 + (j % 2), C + sa * 30 + j * 2 + 1, FOAM if j == 0 else WATER)
    # 굴대
    g[d < 4] = (*DARK, 255)
    g[d < 2.6] = (*HI, 255)
    g[(d >= 3.3) & (d < 4)] = (*INK, 255)
    return g


strip = np.hstack([wheel(k / FRAMES * math.pi / 4) for k in range(FRAMES)])
Image.fromarray(strip, 'RGBA').resize((S * FRAMES * 4, S * 4), Image.NEAREST).save(out / 'waterwheel.png', optimize=True)
rgb = strip[..., :3].astype(float)
lum = rgb @ np.array([0.3, 0.59, 0.11]) / 255
night = np.dstack([lum * 70 + 8, lum * 92 + 10, lum * 134 + 26, strip[..., 3]]).clip(0, 255).astype(np.uint8)
Image.fromarray(night, 'RGBA').resize((S * FRAMES * 4, S * 4), Image.NEAREST).save(out / 'waterwheel_night.png', optimize=True)
print('waterwheel →', out)
