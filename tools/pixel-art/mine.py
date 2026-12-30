"""광산섬: 광석 아이콘 넷, 섬 아이콘, 깨지는 바위 (종류마다 3단계 금).  python mine.py <out dir>

광석 · 섬 아이콘은 24px, 바위는 32×28px 세 장 가로띠 (0 멀쩡 · 1 금 · 2 크게 갈라짐). 모두 8배로 키워 저장.
"""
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

    def p(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[x, y] = c

    def r(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.p(i, j, c)

    def blob(self, cx, cy, rx, ry, c, dark=None, light=None):
        """둥근 덩어리: 왼쪽 위는 밝게, 오른쪽 아래는 어둡게."""
        for y in range(self.h):
            for x in range(self.w):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    k = c
                    if dark and u + v > 0.75:
                        k = dark
                    if light and u + v < -0.85:
                        k = light
                    self.g[x, y] = k

    def outline(self):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, INK)
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


STONE = ('#a89c98', '#7e7072', '#cfc6bc')
VEIN = {
    'copper': ('#e8823a', '#b8582a', '#ffb070'),
    'iron': ('#b0604a', '#743a30', '#e0907a'),
    'gold': ('#ffd84a', '#d8a020', '#fff2a8'),
    'gem': ('#b06ae8', '#7a3ac0', '#e8c4ff'),
}

# ---------- 광석 아이콘 ----------
for ore, (c, dk, lt) in VEIN.items():
    a = Pic(24, 24)
    if ore == 'gem':
        a.blob(12, 17, 8, 4, STONE[0], STONE[1], STONE[2])
        for x0, h, cc in ((6, 9, ('#e8c4ff', '#b06ae8', '#7a3ac0')), (10, 13, ('#c4f0ff', '#5ac8e8', '#2a8ab8')), (15, 10, ('#e8c4ff', '#b06ae8', '#7a3ac0'))):
            w = 4
            for y in range(h):
                for x in range(w):
                    if y == 0 and x in (0, w - 1):
                        continue
                    a.p(x0 + x, 17 - y, cc[0] if x == 0 else cc[2] if x == w - 1 else cc[1])
        a.p(11, 7, '#ffffff')
    else:
        # 깎인 돌덩이: 윗면은 밝고 오른쪽 면은 그늘, 아래 띠는 짙게. 광석 결정이 돌 밖으로 비죽 튀어나온다.
        rock = {'copper': ('#a89a90', '#76686a', '#d6ccc2', '#544a50'), 'iron': ('#8c8c98', '#5e5e6c', '#c0c0cc', '#3e3e4a'), 'gold': ('#b0a294', '#7e7070', '#ddd2c4', '#584e50')}[ore]
        pts = [(4, 14), (7, 8), (13, 6), (19, 8), (21, 14), (19, 19), (12, 21), (5, 19)]
        def inside(x, y):
            n = len(pts); c = False
            for i in range(n):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
                if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                    c = not c
            return c
        for y in range(24):
            for x in range(24):
                if not inside(x + 0.5, y + 0.5):
                    continue
                k = rock[0]
                if y < 11 and x < 17:
                    k = rock[2]
                if x >= 14 and y >= 10:
                    k = rock[1]
                if not inside(x + 0.5, y + 2.5):
                    k = rock[3]
                a.p(x, y, k)
        for x, y in ((8, 11), (9, 12), (16, 9), (6, 16)):
            a.p(x, y, rock[1])
        # 결정: 마름모꼴 조각 (왼쪽 위 빛, 오른쪽 아래 그늘).
        def crystal(cx, cy, r):
            for y in range(cy - r, cy + r + 1):
                for x in range(cx - r, cx + r + 1):
                    d = abs(x - cx) + abs(y - cy)
                    if d <= r:
                        a.p(x, y, lt if (x - cx) + (y - cy) < -r // 2 else dk if (x - cx) + (y - cy) > r // 2 else c)
        if ore == 'copper':
            for cx, cy, r in ((9, 9, 3), (15, 13, 2), (7, 16, 2)):
                crystal(cx, cy, r)
            for x, y in ((13, 17), (14, 17), (18, 16), (11, 8)):
                a.p(x, y, '#5ab89a')  # 녹청
        elif ore == 'iron':
            for cx, cy, r in ((9, 10, 3), (15, 14, 3), (6, 16, 1)):
                crystal(cx, cy, r)
            for x, y in ((8, 9), (14, 13)):
                a.p(x, y, '#f0f0f8')  # 쇠 광택
        else:
            for cx, cy, r in ((10, 10, 4), (16, 15, 3), (6, 17, 2)):
                crystal(cx, cy, r)
            for x, y in ((8, 7), (19, 5), (3, 10)):
                a.p(x, y, '#ffffff')
            a.p(19, 4, '#fff2a8'); a.p(19, 6, '#fff2a8'); a.p(18, 5, '#fff2a8'); a.p(20, 5, '#fff2a8')
    save(a.outline().image(), f'ore_{ore}')

# ---------- 섬 아이콘: 바위산의 갱도 입구 ----------
m = Pic(24, 24)
m.blob(12, 15, 11, 9, STONE[0], STONE[1], STONE[2])
m.r(1, 15, 22, 7, STONE[0])
m.r(14, 15, 9, 7, STONE[1])
m.r(8, 11, 8, 11, '#2c1e22')
m.r(9, 10, 6, 1, '#2c1e22')
m.r(7, 10, 2, 12, '#ae7444')
m.r(15, 10, 2, 12, '#ae7444')
m.r(6, 9, 12, 2, '#deaa6c')
m.r(10, 18, 4, 1, '#7e7072')
m.r(10, 20, 4, 1, '#7e7072')
m.r(11, 13, 2, 3, '#ffd84a')
m.p(11, 12, '#744430')
m.r(3, 19, 3, 2, VEIN['copper'][0])
m.r(18, 18, 2, 2, VEIN['gold'][0])
save(m.outline().image(), 'mine')

# ---------- 깨지는 바위 (32×28, 3장) ----------
# 덩어리 셋을 겹친 울퉁불퉁한 돌: 윗면은 밝고, 오른쪽 · 아래는 어둡고, 바닥엔 짙은 띠. 광석은 돌 밖으로 비죽 튀어나온다.
import random as _r
RW, RH = 32, 28
ROCK = ('#b8aca4', '#7e7274', '#eee6dc', '#584e56')  # 몸 · 그늘 · 빛 · 바닥


def boulder(a, seed, big):
    """둥근 봉우리 하나에 어깨 둘: 윗면 4px 은 밝고, 왼쪽은 보통, 오른쪽 아래는 그늘, 바닥 2줄은 짙다."""
    rnd = _r.Random(seed)
    s = 1.12 if big else 1.0
    lumps = [(15 + rnd.randint(-1, 1), 15, 8.5 * s, 9.5 * s), (8, 20, 6.5 * s, 5.5 * s), (23, 20 + rnd.randint(-1, 1), 6.5 * s, 5.5 * s), (16, 21, 11 * s, 5 * s)]
    inside = lambda x, y: any(((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 for cx, cy, rx, ry in lumps)
    top = {}
    for x in range(RW):
        for y in range(RH):
            if inside(x, y):
                top.setdefault(x, y)
    for x in range(RW):
        for y in range(RH):
            if not inside(x, y):
                continue
            depth = y - top[x]
            right = x > 17 + (y - 12) * 0.3
            c = ROCK[2] if depth <= 3 and not (right and depth > 1) else ROCK[1] if right else ROCK[0]
            if not inside(x, y + 2):
                c = ROCK[3]
            a.p(x, y, c)
    # 면을 나누는 결
    for y in range(13, 24):
        x = round(17 + (y - 12) * 0.3)
        if inside(x, y) and inside(x, y + 2):
            a.p(x, y, ROCK[1])
    for _ in range(4):
        x, y = rnd.randint(6, 26), rnd.randint(14, 22)
        if inside(x, y) and inside(x + 1, y) and inside(x, y + 2):
            a.p(x, y, ROCK[3] if x > 18 else ROCK[1])
    return inside


def nugget(a, x, y, c, dk, lt, w=3, h=3):
    for j in range(h):
        for i in range(w):
            a.p(x + i, y + j, dk if (i == w - 1 or j == h - 1) else c)
    a.p(x, y, lt)


CRACKS = [
    [],
    [(15, 9), (16, 10), (16, 11), (17, 12), (16, 13), (16, 14)],
    [(15, 9), (16, 10), (16, 11), (17, 12), (16, 13), (16, 14), (15, 15), (15, 16), (16, 17), (14, 18), (18, 12), (19, 13), (20, 13), (21, 14), (13, 15), (12, 16), (11, 16), (10, 17)],
]
SEEDS = {'stone': 3, 'copper': 5, 'iron': 7, 'gold': 11, 'gem': 13}
NUGS = [(9, 13), (20, 17), (12, 19), (17, 8), (25, 20)]
for kind in ('stone', *VEIN):
    strip = Image.new('RGBA', (RW * 3, RH))
    for f in range(3):
        a = Pic(RW, RH)
        big = kind in ('gold', 'gem')
        inside = boulder(a, SEEDS[kind], big)
        if kind == 'gem':
            # 돌 위로 수정 송이가 솟는다.
            for x0, h, cc in ((9, 9, ('#e8c4ff', '#b06ae8', '#7a3ac0')), (14, 13, ('#c4f0ff', '#5ac8e8', '#2a8ab8')), (19, 8, ('#e8c4ff', '#b06ae8', '#7a3ac0')), (23, 5, ('#c4f0ff', '#5ac8e8', '#2a8ab8'))):
                base = 15
                for y in range(h):
                    for x in range(4):
                        if y == h - 1 and x in (0, 3):
                            continue
                        a.p(x0 + x, base - y, cc[0] if x == 0 else cc[2] if x == 3 else cc[1])
                a.p(x0 + 1, base - h + 1, '#ffffff')
        elif kind != 'stone':
            c, dk, lt = VEIN[kind]
            for i, (x, y) in enumerate(NUGS):
                if inside(x, y) or i < 3:
                    nugget(a, x, y, c, dk, lt, 4 if i == 0 else 3, 3 if i < 3 else 2)
            if kind == 'gold':
                for x, y in ((7, 8), (25, 12), (16, 6)):
                    a.p(x, y, '#ffffff')
        for x, y in CRACKS[f]:
            if (x, y) in a.g:
                a.p(x, y, '#3e3244')
        if f == 2:
            for x, y in ((5, 20), (27, 17), (24, 23), (7, 24)):
                a.p(x, y, '#cfc6bc')
        strip.paste(a.outline().image(), (f * RW, 0))
    save(strip, f'rock_{kind}')
print('mine →', out)
