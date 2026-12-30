"""버섯섬: 버섯 5종 (자라는 4단계 가로띠 + 아이콘), 썩은 버섯, 통나무 재배대, 동굴을 막는 돌 (금 3단계).  python mushrooms.py <out dir>

버섯 띠: 24x24px 4장 (0 핀 · 1 어린 것 · 2 다 자람 · 3 너무 핌). 아이콘 mush_<종류>.png 는 2번 장.
테두리는 검정이 아니라 옆 색을 진하게 한 색 (furnsoft 와 같은 방식). 모두 8배로 키워 저장.
"""
import math
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def dark(c, k=0.55):
    r, g, b = rgb(c)
    return '#%02x%02x%02x' % (int(r * k), int(g * k), int(b * k))


class Pic:
    def __init__(self, w, h):
        self.w, self.h, self.g = w, h, {}

    def p(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[x, y] = c

    def r(self, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                self.p(i, j, c)

    def ell(self, cx, cy, rx, ry, c, dk=None, lt=None, top=None, bottom=None):
        """타원: 왼쪽 위 밝게, 오른쪽 아래 어둡게. top/bottom: 그 y 보다 위/아래만."""
        for y in range(self.h):
            for x in range(self.w):
                if top is not None and y > top:
                    continue
                if bottom is not None and y < bottom:
                    continue
                u, v = (x + 0.5 - cx) / max(rx, 0.5), (y + 0.5 - cy) / max(ry, 0.5)
                if u * u + v * v <= 1:
                    k = c
                    if dk and u + v > 0.55:
                        k = dk
                    if lt and u + v < -0.7:
                        k = lt
                    self.g[x, y] = k

    def soft_outline(self):
        """테두리: 바깥 한 칸을 안쪽 이웃 색의 진한 톤으로."""
        add = {}
        for (x, y), c in self.g.items():
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in self.g and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    add.setdefault(q, dark(c))
        self.g.update(add)
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


def strip(frames):
    w, h = frames[0].width, frames[0].height
    im = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        im.paste(f, (i * w, 0))
    return im


BX, BY = 12, 22  # 밑동 가운데
STEM = ('#eee0c4', '#c8b89c', '#fffaea')


def stem(P, x, y, w, h, c=STEM):
    P.r(x - w / 2, y - h, w, h, c[0])
    P.r(x + w / 2 - 1, y - h, 1, h, c[1])
    P.r(x - w / 2, y - h, 1, h, c[2])


def cap(P, x, y, rx, ry, c, spots=None, flat=False):
    """갓: 위쪽 반 타원 (+ 아래 주름 띠)."""
    P.ell(x, y, rx, ry * (0.7 if flat else 1), c[0], c[1], c[2], top=y)
    P.r(x - rx + 1, y, rx * 2 - 1, 1, c[1])
    for sx, sy in spots or ():
        P.p(x + sx, y + sy, c[3] if len(c) > 3 else STEM[2])


def oyster(P, s, over):
    c = ('#b8b0a4', '#857c72', '#e2dbd0', '#f4efe6') if not over else ('#9c9386', '#6c6458', '#c2baac', '#d8d0c2')
    for dx, dy, r in ((-4, -6, 5), (4, -7, 5), (0, -11, 6)):
        stem(P, BX + dx * s, BY, max(2, round(2 * s)), max(2, round((-dy - 2) * s)))
        cap(P, BX + dx * s, BY + dy * s, max(2, r * s * (1.15 if over else 1)), max(2, r * s * 0.55), c, flat=over)


def shiitake(P, s, over):
    c = ('#8a4e2c', '#5e3220', '#b07048') if not over else ('#704028', '#4a2818', '#8e5a3a')
    stem(P, BX, BY, max(2, round(4 * s)), max(2, round(9 * s)))
    rx, ry = 9 * s * (1.15 if over else 1), 7 * s
    cap(P, BX, BY - 8 * s, rx, ry, c, flat=over)
    if s > 0.6:
        for sx, sy in ((-4, -3), (-1, -5), (3, -3), (5, -1), (-6, -1), (1, -2)):
            P.p(BX + sx * s, BY - 8 * s + sy * s, '#f0dcc0')


def reishi(P, s, over):
    c = ('#9a2a1c', '#6a1a14', '#d0503a') if not over else ('#7a2418', '#521410', '#a84030')
    stem(P, BX - 1, BY, max(2, round(3 * s)), max(2, round(7 * s)), ('#6a1a14', '#4a1210', '#8a2a1c'))
    rx, ry = 10 * s * (1.1 if over else 1), 5 * s
    cy = BY - 8 * s
    P.ell(BX, cy, rx, ry, c[0], c[1], c[2])
    P.ell(BX, cy, rx, ry, '#f0c040', top=None, bottom=int(cy + ry * 0.5))
    if s > 0.6:
        P.ell(BX - 2 * s, cy - 1 * s, rx * 0.45, ry * 0.35, '#e8786a')
        P.p(BX - 4 * s, cy - 2 * s, '#ffd0c0')


def matsutake(P, s, over):
    c = ('#6a4024', '#4a2a18', '#946038') if not over else ('#563420', '#3a2014', '#7a5030')
    stem(P, BX, BY, max(2, round(5 * s)), max(3, round(14 * s)), ('#f0e4cc', '#c8b498', '#fff8e8'))
    if s > 0.6:
        for k in range(3):
            P.r(BX - 2 * s, BY - (4 + k * 3) * s, 4 * s, 1, '#c8a878')
    rx, ry = (6.5 if not over else 9) * s, (5 if not over else 4) * s
    cap(P, BX, BY - 14 * s, rx, ry, c, flat=over)


def truffle(P, s, over):
    c = ('#2e262a', '#18141a', '#544650') if not over else ('#3a302a', '#221a16', '#5a4a3e')
    P.ell(BX, BY, 10 * s, 2.5 * s, '#5a3e2a', '#3e2a1c')  # 흙
    r = 7 * s
    P.ell(BX, BY - r * 0.75, r, r * 0.85, c[0], c[1], c[2])
    if s > 0.5:
        for k in range(9):
            a = k * 2.3
            P.p(BX + math.cos(a) * r * 0.6, BY - r * 0.75 + math.sin(a) * r * 0.55, c[2] if k % 2 else c[1])
        if not over:
            P.p(BX - r * 0.4, BY - r * 1.2, '#ffffff')
    if over:
        for dx in (-3, 2):
            P.r(BX + dx * s, BY - r * 1.5, 1, 2, '#a8a8a0')


KINDS = {'oyster': oyster, 'shiitake': shiitake, 'reishi': reishi, 'matsutake': matsutake, 'truffle': truffle}
for name, fn in KINDS.items():
    frames = []
    for s, over in ((0.38, False), (0.68, False), (1.0, False), (1.0, True)):
        P = Pic(24, 24)
        fn(P, s, over)
        frames.append(P.soft_outline().image())
    save(strip(frames), f'mush_{name}_grow')
    save(frames[2], f'mush_{name}')

# 썩은 버섯: 무른 회갈색 덩어리 + 곰팡이 점.
P = Pic(24, 24)
P.ell(BX, BY - 3, 8, 4, '#6e6658', '#4e483e', '#8a8272')
P.ell(BX - 3, BY - 6, 4, 3, '#7a7262', '#565046')
for x, y in ((8, 17), (13, 15), (15, 18), (10, 19)):
    P.p(x, y, '#b8c8a0')
save(P.soft_outline().image(), 'mush_rotten')

# 통나무 재배대: 짧은 받침 위에 누운 참나무 통나무, 이끼, 종균 구멍.
P = Pic(36, 16)
P.r(4, 12, 3, 4, '#5a3a24'); P.r(29, 12, 3, 4, '#5a3a24')
P.r(2, 4, 30, 9, '#7a5638')
P.r(2, 4, 30, 2, '#a88058'); P.r(2, 11, 30, 2, '#4e3428')
for x in range(4, 31, 5):
    P.p(x, 7, '#3a2620'); P.p(x + 2, 9, '#3a2620')
P.ell(32, 8.5, 3, 4.5, '#cc9458', '#9a6438', '#f0c888')
P.ell(32, 8.5, 1.5, 2.2, '#9a6438')
for x in range(5, 28, 3):
    P.p(x, 3, '#4c8c48'); P.p(x + 1, 3, '#7cb85a')
save(P.soft_outline().image(), 'mush_bed')

# 동굴을 막는 돌무더기: 40x32, 3장 (0 멀쩡 · 1 금 · 2 크게 갈라짐).
frames = []
for stage in range(3):
    P = Pic(40, 32)
    for cx, cy, rx, ry, c in ((12, 22, 10, 9, ('#7e7280', '#524a5a', '#a89ca4')), (28, 22, 10, 9, ('#7e7280', '#524a5a', '#a89ca4')), (20, 12, 11, 9, ('#8a7e8a', '#5e5664', '#b8acb2')), (20, 25, 9, 6, ('#6e6272', '#4a4252', '#9a8e98'))):
        P.ell(cx, cy, rx, ry, c[0], c[1], c[2])
    for x in range(6, 34, 4):
        P.p(x, 30, '#4c8c48')
    P.ell(16, 6, 4, 2, '#4c8c48', '#2c6440', '#7cb85a', top=6)
    if stage >= 1:
        for x, y in ((18, 8), (19, 9), (19, 10), (20, 11), (21, 12), (21, 13), (10, 18), (11, 19), (12, 20), (29, 19), (28, 20)):
            P.p(x, y, '#2e2a3a')
    if stage >= 2:
        for x, y in ((22, 14), (23, 15), (23, 16), (24, 17), (24, 18), (20, 12), (17, 14), (16, 15), (15, 16), (13, 21), (13, 22), (14, 23), (27, 21), (26, 22), (26, 23), (31, 17), (32, 16)):
            P.p(x, y, '#2e2a3a')
    frames.append(P.soft_outline().image())
save(strip(frames), 'mush_boulder')

# 지도 아이콘에 쓰는 섬 아이콘 (24px): 빨간 버섯 하나.
P = Pic(24, 24)
shiitake(P, 1.0, False)
save(P.soft_outline().image(), 'mush_isle')
print('mushrooms →', out)
