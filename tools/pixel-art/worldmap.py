"""하늘섬 지도: 양피지 바탕, 섬 표시, 현재 위치 핀, 지도 버튼 아이콘.  python worldmap.py <out dir>

바탕(worldmap.png, 260×140)에는 섬을 그리지 않는다. 섬은 하나씩 따로(map_<id>.png, 36×32) 그려
지도 위에 자리값으로 얹는다 — 섬이 늘어도 바탕은 다시 그리지 않고 섬 그림과 자리만 더하면 된다.
아직 못 가는 섬은 잉크 실루엣(map_<id>_fog.png). 모두 8배로 키워 저장.
"""
import math
import random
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

    def ell(self, cx, cy, rx, ry, c, dark=None, light=None):
        for y in range(self.h):
            for x in range(self.w):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    k = c
                    if dark and u + v > 0.7:
                        k = dark
                    if light and u + v < -0.8:
                        k = light
                    self.g[x, y] = k

    def outline(self, ink=INK):
        edge = {(x + dx, y + dy) for x, y in self.g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(self.g)
        for x, y in edge:
            self.p(x, y, ink)
        return self

    def image(self):
        im = Image.new('RGBA', (self.w, self.h))
        for p, c in self.g.items():
            im.putpixel(p, rgb(c) + (255,))
        return im


def save(im, name, k=8):
    im.resize((im.width * k, im.height * k), Image.NEAREST).save(out / f'{name}.png', optimize=True)


# ---------------------------------------------------------------- 섬

GRASS = ('#8cd05a', '#62a444', '#b6e472')
ROCK = ('#c4ab88', '#9c8268', '#74604f')
W, H = 36, 32
TOP = 18  # 잔디 윗면 한가운데 높이


def isle(seed, grass=GRASS, rock=ROCK):
    """떠 있는 섬 한 덩이: 둥근 잔디 윗면 + 아래로 뾰족해지는 바위."""
    rnd = random.Random(seed)
    pic = Pic(W, H)
    cx = 18
    # 바위: 잔디 밑에서 아래로 좁아진다. 가장자리는 들쭉날쭉.
    bottom = 30
    for y in range(TOP, bottom + 1):
        t = (y - TOP) / (bottom - TOP)
        half = 15.5 * (1 - t) ** 0.75 + rnd.choice((-1, 0, 0, 1)) * (t > 0.15)
        for x in range(W):
            d = x + 0.5 - cx
            if abs(d) <= half:
                k = rock[1]
                if d < -half * 0.35:
                    k = rock[0]
                if d > half * 0.45 or (y - TOP) % 4 == 3:
                    k = rock[2] if d > half * 0.45 else rock[1]
                pic.g[x, y] = k
    # 잔디 윗면
    pic.ell(cx, TOP, 16, 5.5, grass[0], light=grass[2])
    # 앞쪽 잔디 테두리 (절벽 위 가장자리)
    for x in range(3, 33):
        u = (x + 0.5 - cx) / 16
        if abs(u) < 1:
            y = round(TOP + 5.5 * math.sqrt(1 - u * u)) - 1
            pic.p(x, y, grass[1])
            if rnd.random() < 0.28:
                pic.p(x, y + 1, grass[1])
    return pic, rnd


def house(pic, x, y, roof='#d8574a', roof_dark='#a83e36', wall='#f4e2bc'):
    """작은 집: (x, y) 는 벽 왼쪽 아래."""
    pic.r(x, y - 5, 8, 5, wall)
    pic.r(x + 3, y - 3, 2, 3, '#8a5a3a')
    for i in range(5):
        pic.r(x - 1 + i, y - 6 - i, 10 - 2 * i, 1, roof if i < 3 else roof_dark)
    pic.r(x - 1, y - 6, 10, 1, roof_dark)


def tree(pic, x, y, fruit=None):
    pic.r(x, y - 2, 2, 3, '#8a5a3a')
    pic.ell(x + 1, y - 5, 3.6, 3.4, '#5fae48', dark='#3f8a3a', light='#8ad064')
    if fruit:
        for dx, dy in ((-1, -6), (2, -4), (0, -3)):
            pic.p(x + dx, y + dy, fruit)


def farm():
    pic, rnd = isle(1)
    # 밭고랑
    for j in range(3):
        pic.r(16, 17 + j * 2, 13, 1, '#b07a4a')
        pic.r(17, 17 + j * 2, 11, 1, '#c88c56') if j == 1 else None
    for x in (17, 20, 23, 26):
        pic.p(x, 16, '#4f9a36')
        pic.p(x + 1, 18, '#4f9a36')
    house(pic, 6, 18)
    pic.r(12, 9, 1, 3, '#c9b8a0')  # 굴뚝
    return pic


def orchard():
    pic, rnd = isle(2)
    tree(pic, 8, 18, '#e04a3a')
    tree(pic, 17, 15, '#e04a3a')
    tree(pic, 25, 19, '#e04a3a')
    return pic


def plaza():
    pic, rnd = isle(3)
    # 돌바닥
    pic.ell(18, 18, 11, 3.6, '#e0cfae', dark='#c8b48e')
    # 분수
    pic.ell(18, 17, 6, 2.2, '#9aa4b0')
    pic.ell(18, 17, 4.4, 1.4, '#6cc0f0')
    pic.r(17, 11, 2, 6, '#9aa4b0')
    pic.r(16, 11, 4, 1, '#b8c2cc')
    pic.p(17, 9, '#a6dcfa'); pic.p(18, 9, '#a6dcfa'); pic.p(16, 10, '#a6dcfa'); pic.p(19, 10, '#a6dcfa')
    # 깃발 줄
    pic.r(5, 8, 1, 10, '#8a5a3a')
    pic.r(30, 8, 1, 10, '#8a5a3a')
    for i, x in enumerate(range(6, 30, 3)):
        sag = round(2.4 * math.sin(math.pi * (x - 5) / 25))
        pic.p(x, 8 + sag, ('#e05a4a', '#f2c440', '#5aa8e0')[i % 3])
        pic.p(x + 1, 8 + sag, ('#e05a4a', '#f2c440', '#5aa8e0')[i % 3])
        pic.p(x, 9 + sag, ('#e05a4a', '#f2c440', '#5aa8e0')[i % 3])
    return pic


def fishery():
    pic, rnd = isle(4)
    pic.ell(20, 18.5, 11, 3.4, '#4aa8e0', dark='#3a88c8', light='#8ad0f4')
    pic.r(14, 18, 3, 1, '#d8f0fc')
    # 오두막
    pic.r(4, 12, 8, 5, '#b8865a')
    pic.r(5, 14, 2, 2, '#6a4a34')
    for i in range(4):
        pic.r(3 + i, 11 - i, 10 - 2 * i, 1, '#7a8aa0' if i < 3 else '#5a6a80')
    # 작은 배
    pic.r(23, 17, 6, 1, '#a0603a')
    pic.r(24, 18, 4, 1, '#80482a')
    pic.r(26, 12, 1, 5, '#8a5a3a')
    pic.r(27, 13, 2, 3, '#f4ecd8')
    return pic


def mine():
    pic, rnd = isle(5)
    # 바위 언덕
    pic.ell(18, 15, 11, 8, '#a89c98', dark='#7e7072', light='#cfc6bc')
    pic.r(0, 18, W, 6, None) if False else None
    # 잔디 윗면이 언덕 앞으로 다시 보이게
    for x in range(3, 33):
        u = (x + 0.5 - 18) / 16
        if abs(u) < 1:
            for y in range(19, round(TOP + 5.5 * math.sqrt(1 - u * u))):
                pic.p(x, y, GRASS[0])
            pic.p(x, round(TOP + 5.5 * math.sqrt(1 - u * u)) - 1, GRASS[1])
    # 갱도
    pic.r(15, 12, 6, 7, '#2e2228')
    pic.r(14, 11, 8, 1, '#8a5a3a')
    pic.r(14, 11, 1, 8, '#8a5a3a')
    pic.r(21, 11, 1, 8, '#8a5a3a')
    # 레일
    pic.r(16, 19, 1, 3, '#6a5a50')
    pic.r(19, 19, 1, 3, '#6a5a50')
    pic.r(15, 20, 6, 1, '#8a6a4a')
    # 광석 반짝
    pic.p(10, 14, '#ffb070'); pic.p(25, 13, '#f2d040'); pic.p(26, 16, '#c070f0')
    pic.p(13, 18, '#ffd060')  # 등불
    pic.p(22, 18, '#ffd060')
    return pic


def ranch():
    pic, rnd = isle(6)
    # 헛간
    pic.r(5, 11, 11, 8, '#d0503e')
    pic.r(9, 14, 3, 5, '#f4e2bc')
    pic.p(10, 15, '#d0503e'); pic.p(10, 17, '#d0503e')
    for i in range(4):
        pic.r(4 + i, 10 - i, 13 - 2 * i, 1, '#f4e2bc' if i == 0 else '#9a3a30')
    # 울타리
    for x in range(18, 32, 3):
        pic.r(x, 15, 1, 4, '#c8945a')
    pic.r(18, 16, 14, 1, '#e0b070')
    # 양 한 마리
    pic.r(23, 18, 4, 2, '#fffaf0')
    pic.p(27, 18, '#4a3a3a')
    return pic


def castle():
    pic, rnd = isle(7)
    wall = '#ece6dc'
    pic.r(8, 12, 20, 7, wall)
    for x in range(8, 28, 2):
        pic.p(x, 11, wall)
    # 탑
    for tx, ty, h, c in ((5, 8, 11, '#d8574a'), (27, 8, 11, '#d8574a'), (15, 3, 16, '#d8574a')):
        w = 6 if tx != 15 else 6
        pic.r(tx, ty, w, h, wall)
        for i in range(4):
            pic.r(tx - 1 + i, ty - 1 - i, w + 2 - 2 * i, 1, c)
        pic.r(tx + 2, ty + 2, 2, 2, '#7a8aa0')
    pic.r(11, 9, 4, 3, wall)
    for i in range(3):
        pic.r(10 + i, 8 - i, 6 - 2 * i, 1, '#5a86c8')
    pic.r(21, 9, 4, 3, wall)
    for i in range(3):
        pic.r(20 + i, 8 - i, 6 - 2 * i, 1, '#5a86c8')
    pic.r(16, 14, 4, 5, '#8a5a3a')
    pic.r(17, 0, 1, 2, '#6a4a3a')
    pic.r(18, 0, 2, 1, '#e04a3a')
    pic.r(18, 1, 1, 1, '#e04a3a')
    return pic


def mill():
    pic, rnd = isle(8)
    # 풍차 탑
    pic.r(14, 9, 8, 10, '#f0e2c4')
    pic.r(15, 10, 1, 9, '#fff2d8')
    pic.r(17, 15, 2, 4, '#8a5a3a')
    pic.r(17, 11, 2, 2, '#7ab8e8')
    for i in range(3):
        pic.r(13 + i, 8 - i, 10 - 2 * i, 1, '#d8574a')
    # 날개
    hx, hy = 18, 8
    for k in range(1, 8):
        pic.p(hx - k, hy - k, '#8a5a3a'); pic.p(hx + k, hy + k, '#8a5a3a')
        pic.p(hx + k, hy - k, '#8a5a3a'); pic.p(hx - k, hy + k, '#8a5a3a')
        if k > 2:
            pic.p(hx - k + 1, hy - k, '#f4ecd8'); pic.p(hx + k - 1, hy + k, '#f4ecd8')
            pic.p(hx + k, hy - k + 1, '#f4ecd8'); pic.p(hx - k, hy + k - 1, '#f4ecd8')
    pic.p(hx, hy, '#5a3a2a')
    # 건초
    pic.ell(27, 18, 3, 2, '#e8c060', dark='#c89a40')
    pic.ell(8, 18.5, 3, 2, '#e8c060', dark='#c89a40')
    return pic


def village():
    pic, rnd = isle(9)
    house(pic, 5, 18)
    # 보라 둥근 지붕 공방
    pic.r(21, 13, 9, 5, '#f4e2bc')
    pic.ell(25.5, 13, 5.5, 4, '#9a64d0', dark='#6a3a9a', light='#c8a0f0')
    pic.r(25, 15, 2, 3, '#8a5a3a')
    # 가운데 종탑
    pic.r(16, 6, 4, 11, '#f4e2bc')
    for i in range(3):
        pic.r(15 + i, 5 - i, 6 - 2 * i, 1, '#5a86c8')
    pic.r(17, 9, 2, 2, '#f2c440')
    return pic


def market():
    pic, rnd = isle(10)
    for i, (x, c) in enumerate(((4, '#e05a4a'), (14, '#5a86c8'), (24, '#5ab84a'))):
        pic.r(x + 1, 14, 7, 4, '#c8945a')
        pic.r(x + 1, 14, 7, 1, '#e0b070')
        for k in range(9):
            pic.r(x + k, 9, 1, 3, c if (k // 2) % 2 == 0 else '#fff6ea')
        pic.r(x, 12, 1, 6, '#8a5a3a'); pic.r(x + 8, 12, 1, 6, '#8a5a3a')
    pic.r(16, 16, 3, 2, '#f2c440')
    return pic


def mushroom():
    pic, rnd = isle(11)
    # 커다란 빨간 버섯 둘과 보라 버섯 하나
    for x, y, r, h, c in ((10, 16, 6, 6, ('#e25a44', '#b02e30', '#ff9a70')), (24, 15, 5, 5, ('#8a5cc8', '#56348a', '#c49af0')), (17, 11, 4, 7, ('#e25a44', '#b02e30', '#ff9a70'))):
        pic.r(x - 1, y - h, 3, h, '#eee0c4')
        pic.ell(x + 0.5, y - h, r, r * 0.7, c[0], dark=c[1], light=c[2])
        pic.r(x - r + 1, y - h, r * 2 - 1, 1, c[1])
        pic.p(x - 2, y - h - 2, '#fffaea'); pic.p(x + 2, y - h - 3, '#fffaea')
    return pic


ISLES = {'farm': farm, 'orchard': orchard, 'plaza': plaza, 'fishery': fishery, 'mine': mine, 'ranch': ranch, 'castle': castle, 'mill': mill, 'village': village, 'market': market, 'mushroom': mushroom}

FOG = ('#d6bc8e', '#c4a678', '#a8885c')


def fog(pic):
    """아직 못 가는 섬: 지도 위 잉크 스케치 (밝기만 남긴 세 톤)."""
    f = Pic(pic.w, pic.h)
    for (x, y), c in pic.g.items():
        r, g, b = rgb(c)
        v = 0.3 * r + 0.59 * g + 0.11 * b
        f.g[x, y] = FOG[0] if v > 175 else FOG[1] if v > 120 else FOG[2]
    return f.outline('#8a6a48')


# ---------------------------------------------------------------- 바탕

MW, MH = 260, 140
PAPER = ('#f2deb0', '#e8cf9c', '#f8e9c4')
EDGE = '#d4b27c'
LINE = '#9c7650'


def vnoise(rnd, w, h, cell):
    gw, gh = w // cell + 2, h // cell + 2
    grid = [[rnd.random() for _ in range(gw)] for _ in range(gh)]

    def at(x, y):
        gx, gy = x / cell, y / cell
        i, j = int(gx), int(gy)
        fx, fy = gx - i, gy - j
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        a = grid[j][i] * (1 - fx) + grid[j][i + 1] * fx
        b = grid[j + 1][i] * (1 - fx) + grid[j + 1][i + 1] * fx
        return a * (1 - fy) + b * fy
    return at


def cloud(pic, cx, cy, s):
    """구름 낙서: 동그라미 셋을 합친 모양, 안은 밝게, 둘레는 잉크."""
    blobs = ((cx - 4 * s, cy + 1, 4 * s, 3 * s), (cx, cy - 1, 5 * s, 4 * s), (cx + 5 * s, cy + 1, 4 * s, 3 * s))
    inside = set()
    for y in range(int(cy - 6 * s), int(cy + 5 * s)):
        for x in range(int(cx - 9 * s), int(cx + 10 * s)):
            for bx, by, rx, ry in blobs:
                if ((x + 0.5 - bx) / rx) ** 2 + ((y + 0.5 - by) / ry) ** 2 <= 1 and y < cy + 3 * s:
                    inside.add((x, y))
    for x, y in inside:
        pic.p(x, y, '#fbf1d6')
    for x, y in inside:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in inside:
                pic.p(x + dx, y + dy, '#c8a676')


def swirl(pic, cx, cy, r, turns=1.3):
    """바람 소용돌이: 바깥에서 안으로 감기는 선."""
    n = 60
    for i in range(n):
        t = i / n
        a = t * turns * 2 * math.pi
        rr = r * (1 - t * 0.7)
        pic.p(round(cx + math.cos(a) * rr), round(cy + math.sin(a) * rr * 0.6), '#c4a272')
    for k in range(1, 10):
        pic.p(cx + r + k, cy, '#c4a272')


def compass(pic, cx, cy):
    for k in range(-9, 10):
        pic.p(cx + k, cy, '#b89464')
        pic.p(cx, cy + k, '#b89464')
    for k in range(-5, 6):
        pic.p(cx + k, cy + k, '#c8a676')
        pic.p(cx + k, cy - k, '#c8a676')
    # 네 방향 바늘
    for i in range(8):
        w = max(0, 2 - i // 3)
        for d in range(-w, w + 1):
            pic.p(cx + d, cy - 2 - i, '#c0503a')   # 북: 빨강
            pic.p(cx + d, cy + 2 + i, LINE)
            pic.p(cx - 2 - i, cy + d, LINE)
            pic.p(cx + 2 + i, cy + d, LINE)
    pic.r(cx - 1, cy - 1, 3, 3, '#f8e9c4')
    pic.p(cx, cy, LINE)
    # N
    for k in range(5):
        pic.p(cx - 2, cy - 17 + k, '#8a5a3a')
        pic.p(cx + 2, cy - 17 + k, '#8a5a3a')
        pic.p(cx - 2 + k, cy - 17 + k, '#8a5a3a')


def base():
    rnd = random.Random(42)
    pic = Pic(MW, MH)
    big = vnoise(rnd, MW, MH, 22)
    small = vnoise(rnd, MW, MH, 7)
    for y in range(MH):
        for x in range(MW):
            v = big(x, y) * 0.75 + small(x, y) * 0.25
            pic.g[x, y] = PAPER[1] if v < 0.36 else PAPER[2] if v > 0.66 else PAPER[0]
    # 가장자리가 그을린 테두리 (모서리가 살짝 찢긴 듯 들쭉날쭉)
    for y in range(MH):
        for x in range(MW):
            d = min(x, y, MW - 1 - x, MH - 1 - y)
            j = small(x * 3 % MW, y * 3 % MH)
            if d < 2 + round(j * 2):
                pic.g[x, y] = EDGE
    # 안쪽 두 줄 테
    for x in range(7, MW - 7):
        pic.p(x, 7, LINE); pic.p(x, MH - 8, LINE)
        if x % 2:
            pic.p(x, 9, '#c4a272'); pic.p(x, MH - 10, '#c4a272')
    for y in range(7, MH - 7):
        pic.p(7, y, LINE); pic.p(MW - 8, y, LINE)
        if y % 2:
            pic.p(9, y, '#c4a272'); pic.p(MW - 10, y, '#c4a272')
    # 모서리 장식
    for cx, cy in ((7, 7), (MW - 8, 7), (7, MH - 8), (MW - 8, MH - 8)):
        pic.r(cx - 2, cy - 2, 5, 5, LINE)
        pic.r(cx - 1, cy - 1, 3, 3, '#f2deb0')
        pic.p(cx, cy, '#c0503a')
    for cx, cy, s in ((98, 104, 1.0), (196, 112, 0.8), (78, 22, 0.8), (188, 22, 0.9), (124, 70, 0.6)):
        cloud(pic, cx, cy, s)
    swirl(pic, 40, 104, 7)
    swirl(pic, 152, 118, 6)
    swirl(pic, 226, 116, 5)
    compass(pic, 24, 118)
    return pic


# ---------------------------------------------------------------- 핀 · 버튼

def pin():
    pic = Pic(9, 13)
    pic.ell(4.5, 4.5, 4, 4, '#e0503e', dark='#b03a30', light='#ff8a70')
    for y in range(8, 12):
        w = (11 - y) // 2
        pic.r(4 - w, y, 1 + 2 * w, 1, '#b03a30')
    pic.r(3, 3, 3, 3, '#fff6ea')
    pic.p(4, 4, '#e0503e')
    return pic.outline()


def button():
    pic = Pic(24, 24)
    # 접힌 지도 세 쪽
    for i, (c, top) in enumerate(((PAPER[2], 5), (PAPER[0], 3), (PAPER[2], 5))):
        x = 3 + i * 6
        for y in range(top, top + 15):
            pic.r(x, y, 6, 1, c)
        pic.r(x + 5, top, 1, 15, '#c8a676' if i < 2 else c)
    # 섬 두 개와 점선 길
    for x, y in ((6, 9), (16, 14)):
        pic.r(x - 1, y, 4, 1, '#6cb84a')
        pic.r(x, y + 1, 2, 1, '#9c8268')
    for x, y in ((9, 11), (11, 12), (13, 13)):
        pic.p(x, y, '#9c7650')
    for k in range(4):  # 가 볼 곳: 빨간 X
        pic.p(15 + k, 5 + k, '#c0503a'); pic.p(18 - k, 5 + k, '#c0503a')
    return pic.outline()


if __name__ == '__main__':
    out.mkdir(parents=True, exist_ok=True)
    save(base().image(), 'worldmap')
    for name, draw in ISLES.items():
        pic = draw().outline()
        save(pic.image(), f'map_{name}')
        save(fog(draw()).image(), f'map_{name}_fog')
    save(pin().image(), 'map_pin')
    save(button().image(), 'map')
