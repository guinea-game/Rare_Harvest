"""그림일기 그림: 하늘섬 이야기 큰 줄기 다섯 장 (크레파스로 그린 듯한 도트 그림).  python diary.py <out dir>

diary_0 ~ diary_4: 96x60px. 색칠은 두 톤을 섞어 크레파스 결을 내고, 테두리는 옆 색의 진한 톤. 8배로 키워 저장.
0 조용한 섬에 이사 · 1 반짝이는 감자와 놀란 여관 주인 · 2 문 앞에 줄 선 이웃들 · 3 '무엇이든 해결' 벽보 · 4 날아온 금빛 편지.
"""
import math
import random
import sys
from pathlib import Path
from PIL import Image

out = Path(sys.argv[1])
W, H = 96, 60
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def dark(c, k=0.6):
    r, g, b = rgb(c)
    return '#%02x%02x%02x' % (int(r * k), int(g * k), int(b * k))


def light(c, k=0.35):
    r, g, b = rgb(c)
    return '#%02x%02x%02x' % (int(r + (255 - r) * k), int(g + (255 - g) * k), int(b + (255 - b) * k))


class Pic:
    def __init__(self, seed):
        self.g = {}
        self.rnd = random.Random(seed)

    def p(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < H:
            self.g[x, y] = c

    def crayon(self, x, y, c):
        """크레파스 결: 가끔 밝은 톤이 섞인다 (가로 결)."""
        self.p(x, y, light(c, 0.3) if self.rnd.random() < 0.18 or (y % 3 == 0 and self.rnd.random() < 0.3) else c)

    def rect(self, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                self.crayon(i, j, c)

    def ell(self, cx, cy, rx, ry, c, top=None):
        for y in range(H):
            for x in range(W):
                if top is not None and y > top:
                    continue
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    self.crayon(x, y, c)

    def poly(self, pts, c):
        n = len(pts)
        for y in range(H):
            for x in range(W):
                inside = False
                for i in range(n):
                    (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
                    if (y1 > y + 0.5) != (y2 > y + 0.5) and x + 0.5 < (x2 - x1) * (y + 0.5 - y1) / (y2 - y1) + x1:
                        inside = not inside
                if inside:
                    self.crayon(x, y, c)

    def outline(self, keys):
        """테두리: keys 색으로 칠한 덩어리 바깥 한 칸을 진한 톤으로."""
        add = {}
        for (x, y), c in self.g.items():
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if 0 <= q[0] < W and 0 <= q[1] < H and q not in self.g:
                    add.setdefault(q, dark(c))
        self.g.update(add)

    def image(self):
        im = Image.new('RGBA', (W, H))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def sky(P, top='#9ad4f6', bot='#d8f0ff'):
    for y in range(H):
        c = top if y < H * 0.45 else bot
        for x in range(W):
            P.crayon(x, y, c)
    for cx, cy in ((18, 10), (70, 8), (50, 16)):
        for dx in range(-6, 7):
            for dy in range(-2, 3):
                if dx * dx / 36 + dy * dy / 4 <= 1:
                    P.p(cx + dx, cy + dy, '#ffffff')


def island(P, cx, cy, rx):
    P.ell(cx, cy + 6, rx * 0.9, 8, '#a07850')
    P.ell(cx, cy, rx, 5, '#7cc65a')


def farmer(P, x, y, shirt='#e86a5a'):
    P.rect(x - 2, y - 9, 5, 5, '#ffd8b8')           # 얼굴
    P.rect(x - 4, y - 11, 9, 2, '#e8c060')          # 밀짚모자
    P.rect(x - 2, y - 13, 5, 2, '#e8c060')
    P.rect(x - 3, y - 4, 7, 5, shirt)               # 몸
    P.rect(x - 2, y + 1, 2, 3, '#4a6aa8'); P.rect(x + 1, y + 1, 2, 3, '#4a6aa8')
    P.p(x - 1, y - 7, '#3a2a2a'); P.p(x + 1, y - 7, '#3a2a2a')


def person(P, x, y, shirt, hat=None, hair='#5a3a2a'):
    P.rect(x - 2, y - 9, 5, 5, '#ffd8b8')
    P.rect(x - 2, y - 10, 5, 2, hair)
    if hat:
        P.rect(x - 3, y - 12, 7, 2, hat)
    P.rect(x - 3, y - 4, 7, 5, shirt)
    P.rect(x - 2, y + 1, 2, 3, '#5a4a3a'); P.rect(x + 1, y + 1, 2, 3, '#5a4a3a')
    P.p(x - 1, y - 7, '#3a2a2a'); P.p(x + 1, y - 7, '#3a2a2a')


def house(P, x, y, w=22, h=14, roof='#e05a4a'):
    P.rect(x, y - h, w, h, '#f4e0c0')
    P.poly([(x - 3, y - h), (x + w / 2, y - h - 10), (x + w + 3, y - h)], roof)
    P.rect(x + w / 2 - 2, y - 7, 5, 7, '#a06a3a')
    P.rect(x + 3, y - h + 3, 4, 4, '#9ad4f6')


def note(P, x, y, c='#fff6c0'):
    P.rect(x, y, 6, 7, c)
    for k in range(3):
        P.rect(x + 1, y + 2 + k * 2, 4, 1, '#b0a070')


# 0: 조용한 하늘섬에 이사 온 날
P = Pic(1)
sky(P)
island(P, 48, 44, 34)
house(P, 30, 42)
farmer(P, 62, 40)
P.rect(68, 36, 6, 5, '#c89050')  # 이삿짐 상자
P.rect(68, 38, 6, 1, '#a06a3a')
for x, y in ((14, 30), (82, 34)):
    P.p(x, y, '#ffffff')
save_list = [('diary_0', P)]

# 1: 반짝이는 감자, 깜짝 놀란 여관 주인
P = Pic(2)
sky(P, '#ffe0a0', '#fff4d8')
island(P, 48, 48, 40)
P.ell(46, 34, 9, 7, '#d8a860')            # 감자
P.p(43, 32, '#a07040'); P.p(49, 35, '#a07040')
for a in range(10):                       # 반짝 빛살
    ang = a / 10 * math.tau
    for r in range(11, 16):
        P.p(46 + math.cos(ang) * r, 34 + math.sin(ang) * r * 0.8, '#fff080')
farmer(P, 28, 46)
person(P, 72, 46, '#6a8ad8', hair='#3a2a2a')
P.rect(70, 30, 2, 5, '#ff5a5a'); P.p(70, 36, '#ff5a5a')   # 느낌표
P.rect(75, 30, 2, 5, '#ff5a5a'); P.p(75, 36, '#ff5a5a')
save_list.append(('diary_1', P))

# 2: 문 앞에 줄 선 이웃들 (부탁 쪽지)
P = Pic(3)
sky(P)
island(P, 48, 46, 44)
house(P, 6, 44, 20, 13)
farmer(P, 30, 44)
for i, (shirt, hat) in enumerate((('#8a6ad8', '#5a3aa8'), ('#c8c8d8', '#8a8a9a'), ('#e8a040', None), ('#5aa85a', None), ('#d85a8a', '#ff8ab0'))):
    x = 42 + i * 11
    person(P, x, 44 - (i % 2), shirt, hat)
    note(P, x + 2, 26 - (i % 2) * 2)
save_list.append(('diary_2', P))

# 3: 광장 게시판의 '무엇이든 해결' 벽보, 머쓱한 농부
P = Pic(4)
sky(P, '#b8e0ff', '#e8f6ff')
island(P, 48, 48, 44)
P.rect(30, 14, 36, 24, '#c08a50')         # 게시판
P.rect(33, 17, 30, 18, '#fff8e0')         # 벽보
P.rect(36, 20, 24, 2, '#e05a4a')
for k in range(3):
    P.rect(36, 25 + k * 3, 24, 1, '#a09070')
P.rect(34, 38, 3, 10, '#8a5a30'); P.rect(59, 38, 3, 10, '#8a5a30')
farmer(P, 20, 46)
P.rect(16, 30, 3, 2, '#7ab0e8'); P.p(17, 32, '#7ab0e8')  # 식은땀
person(P, 76, 46, '#7a5ad8', '#5a3aa8', '#d8d8e8')       # 마법사
save_list.append(('diary_3', P))

# 4: 날아온 금빛 편지 (왕실 봉인)
P = Pic(5)
sky(P, '#c8b8ff', '#f0e8ff')
island(P, 48, 50, 40)
farmer(P, 40, 48)
P.rect(52, 14, 24, 16, '#ffe080')         # 편지
P.poly([(52, 14), (64, 23), (76, 14)], '#f0c040')
P.ell(64, 24, 3, 3, '#d83a3a')            # 봉인
for k, (x, y) in enumerate(((48, 12), (80, 18), (50, 32), (78, 30))):
    P.p(x, y, '#ffffff'); P.p(x + 1, y, '#fff080')
P.rect(14, 8, 12, 12, '#fff4f8')          # 멀리 성
P.poly([(12, 8), (20, 1), (28, 8)], '#e87aa8')
save_list.append(('diary_4', P))

for name, P in save_list:
    P.image().resize((W * 8, H * 8), Image.NEAREST).save(out / f'{name}.png', optimize=True)
print('diary →', out)

# ---------- 헤더 일기장 아이콘 (18x18): 다른 헤더 아이콘처럼 몸 12x12 + 진한 갈색 외곽선 두 칸 (모서리는 둥글게) ----------
ic = {}
def ip(x, y, c):
    if 0 <= x < 18 and 0 <= y < 18:
        ic[x, y] = c
for y in range(3, 15):
    for x in range(3, 15):
        ip(x, y, '#f08cbc' if x < 13 else '#d468a0')
for y in range(3, 15):
    ip(5, y, '#ffd0e4')                      # 책등 쪽 밝은 줄
for y in (4, 7, 10, 13):
    ip(3, y, '#fff6f0'); ip(4, y, '#c8b090')  # 스프링 고리
for x in range(7, 12):
    ip(x, 5, '#fff6f0')                      # 이름표
for dx, dy in ((8, 8), (10, 8), (7, 9), (8, 9), (9, 9), (10, 9), (11, 9), (8, 10), (9, 10), (10, 10), (9, 11)):
    ip(dx, dy, '#e8406e')                    # 하트
ip(8, 8, '#ff9ab8')
# 외곽선 두 칸: 몸 둘레 한 칸, 그 둘레 한 칸 (대각선은 안 채워서 모서리가 둥글다).
for _ in range(2):
    ring = {}
    for (x, y) in list(ic):
        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + ddx, y + ddy)
            if q not in ic and 0 <= q[0] < 18 and 0 <= q[1] < 18:
                ring[q] = '#4a2a2c'
    ic.update(ring)
im = Image.new('RGBA', (18, 18))
for p, c in ic.items():
    im.putpixel(p, rgb(c) + (255,))
im.resize((144, 144), Image.NEAREST).save(out / 'icon_diary.png', optimize=True)
