"""땅에 세우는 것: 소문 게시판 (32×26px), 섬 팻말 (26×24px), 출렁다리 (48×36px).  python board.py <assets/pixel> [work dir]

글씨와 종이에 붙는 의뢰 작물은 게임이 얹는다 (src/components/Farmyard.tsx, Signpost.tsx).
"""
import math
import sys
from pathlib import Path
from PIL import Image

SCALE = 8
PAL = {
    '#': '4a2a2c', 'R': 'c8503c', 'r': '9c3a34', 'L': 'f07858',  # 테두리 · 지붕
    'W': 'c98a4e', 'w': 'a8703c', 'd': '7a4a24',  # 나무 틀 · 기둥
    'C': 'd8a468',  # 판
    'P': 'fff9e9', 'p': 'e4d4b0',  # 종이
}
PAPERS = 'C'.join(['PPPPPPPP'] * 3)
ART = [
    '...##########################...',
    '.##LLLLLLLLLLLLLLLLLLLLLLLLLL##.',
    '#LRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#',
    *['#RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#'] * 4,
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '################################',
    '.#' + 'W' * 28 + '#.',
    *['.#W' + PAPERS + 'W#.'] * 9,
    '.#W' + PAPERS.replace('P', 'p') + 'W#.',
    '.#' + 'w' * 28 + '#.',
    '.' + '#' * 30 + '.',
    *['...#Wwd#................#Wwd#...'] * 3,
    '...#####................#####...',
]


# 다른 섬으로 가는 화살표 팻말 (26×24px). 오른쪽을 가리키고, 왼쪽은 게임에서 뒤집는다.
SIGN_PAL = {
    'sign': {'#': '4a2a2c', 'L': 'f4d49a', 'W': 'e8bc80', 'w': 'c98a4e', 'P': 'a8703c', 'p': '7a4a24'},
    'sign_old': {'#': '4a3a38', 'L': 'c8bca8', 'W': 'b4a692', 'w': '94856f', 'P': '857564', 'p': '62544a'},
}


def sign():
    g = [['.'] * 26 for _ in range(24)]
    for y in range(24):  # 기둥
        for x, ch in zip(range(9, 14), '#PPp#'):
            g[y][x] = '#' if y in (0, 23) else ch
    end = lambda r: 19 + 6 - abs(r - 6)  # 화살촉
    for r in range(13):  # 판
        for x in range(end(r) + 1):
            edge = r in (0, 12) or x in (0, end(r))
            g[2 + r][x] = '#' if edge else 'L' if r == 1 else 'w' if r == 11 else 'W'
    return [''.join(row) for row in g]


def save(name, art, pal):
    w, h = len(art[0]), len(art)
    assert all(len(r) == w for r in art), [len(r) for r in art]
    im = Image.new('RGBA', (w, h))
    for y, row in enumerate(art):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), (*bytes.fromhex(pal[ch]), 255))
    im = im.resize((w * SCALE, h * SCALE), Image.NEAREST)
    im.quantize(255, method=Image.Quantize.FASTOCTREE).save(Path(sys.argv[1]) / f'{name}.png', optimize=True)
    if len(sys.argv) > 2:
        im.save(Path(sys.argv[2]) / f'{name}.png')
    print(name, (w, h), '→', sys.argv[1])


# 과수원섬으로 가는 출렁다리 (48×36px). 왼쪽 화면 밖으로 이어지고 오른쪽 끝이 농장 땅에 걸친다.
BRIDGE_PAL = {'P': 'a86c42', 'L': 'cd8a50', 'T': 'dcbb7c', 'D': '4a2a2c', 'a': 'cda066', 'b': 'dcb478', 'h': 'e8c88c', 'u': '54302c', 'R': 'ecddb5', 'r': 'd0bd90'}
SNOW_PAL = {**BRIDGE_PAL, 'T': 'ffffff', 'h': 'ffffff', 'b': 'd4dcec', 'R': 'f4f8ff'}


def bridge():
    w, h = 48, 36
    g = [['.'] * w for _ in range(h)]
    posts = (8, 42)
    sag = lambda x, d: round(d * math.sin(math.pi * ((x - 10) % 34) / 34))

    def rope(y0, drop):
        for x in range(45):
            y = y0 + sag(x, 8)
            g[y][x], g[y + 1][x] = 'R', 'r'
            if x % 6 == 2:
                for k in range(y + 2, drop(x)):
                    g[k][x] = 'r'

    def post(px, y):
        for j in range(20):
            for i, ch in enumerate('LPPD'):
                g[y + j][px + i] = 'T' if j < 2 else ch

    deck = lambda x: 13 + sag(x, 5)
    rope(3, deck)
    for px in posts:
        post(px, 1)
    for x in range(45):
        y = deck(x)
        if x % 5 != 4:  # 널빤지 사이 틈
            for k in range(9):
                g[y + k][x] = 'h' if k == 0 else 'b' if (x // 5) % 2 else 'a'
            g[y + 9][x] = g[y + 10][x] = 'u'
    rope(17, lambda x: 0)
    for px in posts:
        post(px, 14)
    return [''.join(r) for r in g]


save('board', ART, PAL)
save('bridge', bridge(), BRIDGE_PAL)
save('bridge_winter', bridge(), SNOW_PAL)
for name, pal in SIGN_PAL.items():
    save(name, sign(), pal)
