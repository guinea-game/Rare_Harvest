"""특별한 날씨: 달력 아이콘 넷(16px)과 하늘에 거는 무지개(240×72).  python weather.py <out dir>"""
import math
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
INK = '#4a2a2c'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


class Pic:
    def __init__(self, w, h):
        self.w, self.h, self.g = w, h, {}

    def r(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                if 0 <= i < self.w and 0 <= j < self.h:
                    self.g[i, j] = c

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            if 0 <= x < self.w and 0 <= y < self.h:
                self.g[x, y] = INK
        return self

    def save(self, name, k=8):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        im.resize((self.w * k, self.h * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def cloud(a, dark):
    body, top = ('#6a7494', '#8a94b4') if dark else ('#e8eef8', '#ffffff')
    a.r(3, 5, 6, 3, body)
    a.r(6, 3, 6, 5, body)
    a.r(2, 7, 12, 3, body)
    a.r(7, 3, 4, 1, top)
    a.r(4, 5, 2, 1, top)


storm = Pic(16, 16)
cloud(storm, True)
for x, y in ((8, 10), (7, 11), (6, 12), (7, 12), (8, 12), (7, 13), (6, 14)):
    storm.r(x, y, 2 if y != 12 else 1, 1, '#ffd84a')
storm.outline().save('icon_storm')

rainbow = Pic(16, 16)
for i, c in enumerate(('#e03c3c', '#f08030', '#ffd84a', '#5fbf4a', '#4a8ad8', '#8a5ad0')):
    rad = 7 - i
    for x in range(16):
        for y in range(16):
            d = math.hypot(x + 0.5 - 8, y + 0.5 - 13)
            if rad - 1 <= d < rad and y < 13:
                rainbow.g[x, y] = c
rainbow.r(0, 12, 4, 3, '#ffffff')
rainbow.r(12, 12, 4, 3, '#ffffff')
rainbow.outline().save('icon_rainbow')

heat = Pic(16, 16)
for x in range(16):
    for y in range(16):
        d = math.hypot(x + 0.5 - 8, y + 0.5 - 8)
        if d < 4.6:
            heat.g[x, y] = '#fff2a8' if d < 1.6 else '#ffd84a' if d < 3 else '#f08030'
for x, y, w, h in ((7, 0, 2, 2), (7, 14, 2, 2), (0, 7, 2, 2), (14, 7, 2, 2), (2, 2, 2, 2), (12, 2, 2, 2), (2, 12, 2, 2), (12, 12, 2, 2)):
    heat.r(x, y, w, h, '#e03c3c')
heat.outline().save('icon_heat')

fog = Pic(16, 16)
fog.r(10, 1, 4, 4, '#ffe98a')
fog.r(2, 5, 11, 2, '#dde4ee')
fog.r(4, 9, 11, 2, '#eef2f8')
fog.r(1, 13, 11, 2, '#c8d0dc')
fog.outline().save('icon_fog')

# ---------- 무지개 (하늘에 반투명하게 건다) ----------
W, H = 240, 72
bow = Image.new('RGBA', (W, H))
for x in range(W):
    for y in range(H):
        d = math.hypot((x + 0.5 - W / 2) / 1.5, y + 0.5 - H - 9)  # 위 끝도, 좌우 끝도 바깥 빨강이 잘리지 않게
        k = int((78 - d) // 3)
        if 0 <= k < 7:
            bow.putpixel((x, y), rgb(('#e03c3c', '#f08030', '#ffd84a', '#5fbf4a', '#4ab4d8', '#4a6ad8', '#8a5ad0')[k]) + (255,))
bow.resize((W * 4, H * 4), Image.NEAREST).save(out / 'rainbow.png', optimize=True)
print('weather →', out)
