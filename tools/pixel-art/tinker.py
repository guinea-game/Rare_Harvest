"""공방 주인: 고글 소녀 기술자 얼굴 초상 (32×32, 일본 애니메이션풍, 3장: 평소 · 성공 · 실패).  python tinker.py <assets/pixel> [work dir]

큰 눈 (하이라이트 두 점), 뾰족뾰족한 앞머리 · 천사 고리 광택, 이마 위로 올린 고글, 양옆으로 내려오는 양갈래, 멜빵 작업복 깃.
성공은 눈웃음 (^ ^) · 크게 웃는 입 · 반짝, 실패는 > < 눈 · 그을음 · 땀방울.
"""
import math
import sys
from pathlib import Path
from PIL import Image

SCALE = 8
N = 32
PAL = {
    '#': '4a2a2c',
    'H': 'd06a32', 'L': 'f4a468', 'h': 'a04a22',  # 머리
    'S': 'ffe4cc', 's': 'f4c4a4',  # 살
    'E': '3a2036', 'I': '4a6ad0', 'i': '8ab0ff', 'W': 'ffffff',  # 눈
    'B': 'ff9ab4', 'M': 'c84a5a', 'T': 'ffffff',  # 볼 · 입 · 이
    'G': '6a4a3a', 'R': 'c8d0dc', 'O': 'a0ecff', 'o': '4ab0d8',  # 고글
    'Y': 'ffd35a', 'U': '4a7ac8', 'u': '34589a', 'K': 'ffd35a',  # 옷
    'D': '5a5660', 'Z': 'fff27a', 'A': '9ae0ff',  # 그을음 · 반짝 · 땀
}


def blank():
    return [['.'] * N for _ in range(N)]


def put(g, x, y, c):
    if 0 <= x < N and 0 <= y < N:
        g[y][x] = c


def ellipse(g, cx, cy, rx, ry, c, only_empty=False):
    for y in range(N):
        for x in range(N):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                if not only_empty or g[y][x] == '.':
                    g[y][x] = c


def stamp(g, x0, y0, rows, flip=False):
    for j, row in enumerate(rows):
        r = row[::-1] if flip else row
        for i, c in enumerate(r):
            if c != '.':
                put(g, x0 + i, y0 + j, c)


EYE = [
    '.EEEEE',
    'EEIIIE',
    'EWWIIE',
    'EWIiIE',
    'EIiiIE',
    '.EiiE.',
    '..EE..',
]
EYE_HAPPY = [
    '......',
    '......',
    '..EE..',
    '.E..E.',
    'E....E',
    '......',
    '......',
]
EYE_SHUT_L = [  # > 모양
    'E.....',
    '.EE...',
    '...EE.',
    '.EE...',
    'E.....',
    '......',
    '......',
]


def face(expr):
    g = blank()
    # 양갈래 (얼굴 뒤, 양옆으로 길게)
    ellipse(g, 4.5, 22, 3.4, 10, 'H')
    ellipse(g, 27.5, 22, 3.4, 10, 'H')
    # 뒷머리
    ellipse(g, 16, 15, 12.5, 12, 'H')
    # 얼굴
    ellipse(g, 16, 19.5, 9.2, 9.6, 'S')
    # 얼굴 오른쪽 그늘
    for y in range(N):
        for x in range(N):
            if g[y][x] == 'S' and ((x + 0.5 - 16) / 9.2) ** 2 + ((y + 0.5 - 19.5) / 9.6) ** 2 > 0.72 and x > 17:
                g[y][x] = 's'
    # 앞머리: 이마를 덮고 아래 끝이 뾰족뾰족
    tips = [13, 14, 15, 13, 12, 14, 16, 14, 12, 13, 15, 14, 12, 13, 15, 13, 12, 14, 13]
    for k, x in enumerate(range(7, 26)):
        for y in range(5, tips[k]):
            if g[y][x] != '.':
                g[y][x] = 'H'
    # 옆머리 (얼굴 양 가장자리로 내려옴)
    for y in range(12, 25):
        for x in (6, 7, 24, 25):
            if g[y][x] in ('S', 's'):
                g[y][x] = 'H' if (x in (6, 25) or y < 20) else g[y][x]
    # 머리 그늘 · 천사 고리 광택
    for y in range(N):
        for x in range(N):
            if g[y][x] == 'H':
                if x > 20 and y > 10:
                    g[y][x] = 'h'
    for x in range(9, 20):
        put(g, x, 8 + (1 if x in (9, 19) else 0), 'L')
    for x in range(11, 17):
        put(g, x, 9, 'L')
    # 고글 (이마 위로 올림): 끈 + 렌즈 둘
    for x in range(4, 28):
        for y in (4, 5):
            if g[y][x] != '.':
                put(g, x, y, 'G')
    for cx in (11.5, 20.5):
        ellipse(g, cx, 5, 3.3, 3.0, 'R')
        ellipse(g, cx, 5, 2.3, 2.0, 'O')
        put(g, int(cx) - 1, 4, 'W')
        put(g, int(cx) + 1, 6, 'o')
        put(g, int(cx), 6, 'o')
    # 눈 · 입 · 볼
    if expr == 'ok':
        stamp(g, 8, 15, EYE_HAPPY)
        stamp(g, 18, 15, EYE_HAPPY)
        for x, y, c in ((14, 24, 'M'), (15, 24, 'M'), (16, 24, 'M'), (17, 24, 'M'), (15, 25, 'M'), (16, 25, 'M'), (15, 24, 'T'), (16, 24, 'T')):
            put(g, x, y, c)
        for p in ((2, 10), (29, 10), (3, 9), (28, 9), (1, 11), (30, 11)):
            put(g, *p, 'Z')
    elif expr == 'fail':
        stamp(g, 8, 15, EYE_SHUT_L)
        stamp(g, 18, 15, EYE_SHUT_L, flip=True)
        for x in (14, 15, 16, 17):
            put(g, x, 24 + (1 if x in (15, 16) else 0), 'E')
        for p in ((10, 21), (11, 22), (21, 21), (22, 22), (13, 12), (19, 11), (8, 7)):
            put(g, *p, 'D')
        for p in ((25, 14), (25, 15), (26, 15)):
            put(g, *p, 'A')
    else:
        stamp(g, 8, 15, EYE)
        stamp(g, 18, 15, EYE, flip=True)
        for x in (15, 16):
            put(g, x, 24, 'M')
        put(g, 16, 22, 's')
    for x in (9, 10, 21, 22):
        put(g, x, 22 if expr != 'fail' else 23, 'B')
    # 목 · 깃 · 멜빵
    for y in (28, 29):
        for x in range(13, 19):
            put(g, x, y, 's' if y == 28 else 'S')
    for y in (30, 31):
        for x in range(8, 24):
            put(g, x, y, 'U' if x in (10, 11, 20, 21) else 'Y')
    put(g, 11, 31, 'K')
    put(g, 20, 31, 'K')
    # 바깥 테두리: 실루엣 가장자리를 잉크로
    edge = []
    for y in range(N):
        for x in range(N):
            if g[y][x] != '.' and any(not (0 <= x + dx < N and 0 <= y + dy < N) or g[y + dy][x + dx] == '.' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                if g[y][x] not in ('Z', 'A') and y < 30:
                    edge.append((x, y))
    for x, y in edge:
        g[y][x] = '#'
    # 얼굴과 머리 사이 (앞머리 끝) 는 그늘 한 줄
    for y in range(1, N):
        for x in range(N):
            if g[y][x] == 'S' and g[y - 1][x] in ('H', 'h'):
                g[y][x] = 's'
    return g


def img(g):
    im = Image.new('RGBA', (N, N))
    for y in range(N):
        for x in range(N):
            if g[y][x] != '.':
                im.putpixel((x, y), (*bytes.fromhex(PAL[g[y][x]]), 255))
    return im


strip = Image.new('RGBA', (N * 3, N))
for i, e in enumerate(('idle', 'ok', 'fail')):
    strip.alpha_composite(img(face(e)), (i * N, 0))
big = strip.resize((N * 3 * SCALE, N * SCALE), Image.NEAREST)
big.save(Path(sys.argv[1]) / 'tinker.png', optimize=True)
if len(sys.argv) > 2:
    big.save(Path(sys.argv[2]) / 'tinker.png')
print('tinker →', sys.argv[1])
