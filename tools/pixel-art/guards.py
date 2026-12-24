"""성섬 근위병 교대: 행진하는 근위병 16×24, 4프레임 가로띠 (0 섬 · 1 왼발 · 2 섬 · 3 오른발). 8배.  python guards.py <out dir>

성문 앞에 사열한 기사들과 같은 차림: 파란 겉옷에 금 십자, 은 투구에 빨간 깃털, 오른손에 세운 창. 다리를 곧게 뻗어 각 잡고 걷는다.
"""
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
INK = '#3a2430'
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
FW, FH = 16, 24


class Pic:
    def __init__(self):
        self.g = {}

    def r(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                if 0 <= i < FW and 0 <= j < FH:
                    self.g[i, j] = c

    def outline(self, skip=()):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            if 0 <= x < FW and 0 <= y < FH and (x, y) not in skip:
                self.g[x, y] = INK
        return self


STEEL, STEEL_D, STEEL_L = '#c8ccd8', '#8a90a0', '#eef0f6'
BLUE, BLUE_D, GOLD, RED = '#3a64b8', '#243e7a', '#f0c040', '#e03c3c'
SKIN, LEG, BOOT, WOOD = '#ffd2a6', '#6e6a80', '#3c2c30', '#8a5a2a'


def guard(step):
    """step: 0 섬, 1 왼발 앞, 2 섬, 3 오른발 앞. 발을 디딜 때 1px 올라간다."""
    p = Pic()
    lift = 1 if step in (1, 3) else 0
    y = 2 - lift
    # 다리 (곧게)
    if step in (0, 2):
        p.r(5, y + 16, 2, 5, LEG); p.r(8, y + 16, 2, 5, LEG); p.r(5, y + 20, 2, 1, BOOT); p.r(8, y + 20, 2, 1, BOOT)
    elif step == 1:
        p.r(4, y + 16, 2, 5, LEG); p.r(9, y + 16, 2, 4, LEG); p.r(3, y + 20, 3, 1, BOOT); p.r(9, y + 19, 2, 1, BOOT)
    else:
        p.r(5, y + 16, 2, 4, LEG); p.r(9, y + 16, 2, 5, LEG); p.r(5, y + 19, 2, 1, BOOT); p.r(9, y + 20, 3, 1, BOOT)
    # 겉옷 · 금 십자 · 허리띠
    p.r(4, y + 9, 8, 7, BLUE); p.r(4, y + 9, 8, 1, '#6c9ae0'); p.r(10, y + 10, 2, 6, BLUE_D)
    p.r(7, y + 10, 2, 5, GOLD); p.r(6, y + 12, 4, 1, GOLD)
    p.r(4, y + 15, 8, 1, '#5a3a2a')
    # 팔: 왼팔은 옆에 붙이고, 오른팔은 창을 쥔다
    p.r(3, y + 10, 1, 5, BLUE_D); p.r(3, y + 15, 1, 1, SKIN)
    p.r(12, y + 10, 1, 4, BLUE_D); p.r(12, y + 13, 1, 1, SKIN)
    # 투구 · 얼굴 틈 · 깃털
    p.r(5, y + 3, 6, 6, STEEL); p.r(5, y + 3, 6, 1, STEEL_L); p.r(10, y + 4, 1, 5, STEEL_D)
    p.r(6, y + 6, 4, 1, '#2a2430'); p.r(6, y + 7, 4, 1, SKIN)
    p.r(7, y + 0, 2, 3, RED); p.r(8, y - 1, 2, 1, RED)
    # 창 (손 앞에 곧게)
    shaft = 13
    for j in range(3, y + 20):
        p.g[shaft, j] = WOOD
    p.r(shaft, 0, 1, 3, STEEL_L); p.g[shaft, 2] = STEEL   # 창끝
    skip = {(shaft + 1, j) for j in range(FH)} | {(shaft - 1, j) for j in range(0, y + 3)}
    return p.outline(skip)


strip = Image.new('RGBA', (FW * 4, FH))
for f in range(4):
    for (x, yy), c in guard(f).g.items():
        strip.putpixel((f * FW + x, yy), rgb(c) + (255,))
strip.resize((FW * 4 * 8, FH * 8), Image.NEAREST).save(out / 'castle_guard.png', optimize=True)
print('castle guard →', out)
