"""한옥 테마 농장 소품: 곳간 (36×36px, 창고 자리), 방 게시판 (32×26px, 소문 게시판 자리).  python hanok_props.py <assets/pixel>

글씨(창고 · 소문)와 게시판 종이 위 작물은 게임이 얹는다 — 자리는 board.py 의 서양 그림과 같다.
"""
import sys
from pathlib import Path
from PIL import Image
from soften import soften

SCALE = 8
out = Path(sys.argv[1])


def save(name, art, pal):
    w, h = len(art[0]), len(art)
    assert all(len(r) == w for r in art), [len(r) for r in art]
    im = Image.new('RGBA', (w, h))
    for y, row in enumerate(art):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), (*bytes.fromhex(pal[ch]), 255))
    soften(im).resize((w * SCALE, h * SCALE), Image.NEAREST).save(out / f'{name}.png', optimize=True)   # 검은 외곽선 없이
    print(name, (w, h))


# ---------- 방 게시판: 서양 게시판과 같은 틀에 기와 지붕 · 짙은 나무 ----------
PAPERS = 'C'.join(['PPPPPPPP'] * 3)
BOARD = [
    '.##............................##.'[1:-1],
    '#G##########################G#'.center(32, '.'),
    '#LLLLLLLLLLLLLLLLLLLLLLLLLLLLLL#',
    *['#RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR#'] * 2,
    '#RrRrRrRrRrRrRrRrRrRrRrRrRrRrRR#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#mMmMmMmMmMmMmMmMmMmMmMmMmMmMmM#',
    '################################',
    '.#' + 'W' * 28 + '#.',
    *['.#W' + PAPERS + 'W#.'] * 9,
    '.#W' + PAPERS.replace('P', 'p') + 'W#.',
    '.#' + 'w' * 28 + '#.',
    '.' + '#' * 30 + '.',
    *['...#Wwd#................#Wwd#...'] * 3,
    '...#####................#####...',
]
BOARD_PAL = {
    '#': '2e2228', 'G': '343a48', 'L': '8a94a0', 'R': '5a6270', 'r': '434a58', 'm': 'aab4c0', 'M': '343a48',
    'W': '8a5a32', 'w': '6e4428', 'd': '4a2e1c', 'C': 'c8a070', 'P': 'fff9e9', 'p': 'e4d4b0',
}


# ---------- 곳간: 둥근 초가지붕, 흙벽, 나무 기둥, 이름 널판, 살창 두 짝 문 ----------
def barn():
    w, h, R = 36, 36, 14
    g = [['.'] * w for _ in range(h)]
    for y in range(R):          # 초가지붕: 위가 둥글고 처마 쪽이 넓다
        half = 6 + round(12 * (1 - ((R - 1 - y) / (R - 1)) ** 2.2) ** 0.5)
        x0, x1 = 18 - half, 17 + half
        for x in range(max(0, x0), min(w, x1 + 1)):
            edge = y == 0 and True or x in (x0, x1)
            rope = (x + y) % 6 == 0 or (x - y + 60) % 6 == 0
            g[y][x] = '#' if edge else 'r' if rope and 1 < y < R - 2 else 'U' if y < 3 else 'T' if x < 18 else 't'
    for x in range(0, w):
        g[R - 1][x] = 's' if 0 < x < w - 1 else '#'
    g[R] = ['#'] * w
    for y in range(R + 1, h - 1):   # 흙벽과 기둥
        for x in range(2, 34):
            g[y][x] = '#' if x in (2, 33) else 'n' if y == R + 1 else 'D' if x in (3, 4, 31, 32) else 'E' if (x * 3 + y * 5) % 11 else 'e'
    top = R + 2
    for y in range(top, top + 7):   # 이름 널판 (글씨는 게임이)
        for x in range(8, 28):
            g[y][x] = '#' if y in (top, top + 6) or x in (8, 27) else 'q' if y == top + 1 else 'd'
    d0 = top + 8
    for y in range(d0, h - 1):      # 살창 두 짝 문
        for x in range(10, 26):
            g[y][x] = 'D' if y == d0 or x in (10, 17, 18, 25) else 'w' if x % 2 else 'W'
    g[h - 1] = ['.', '.'] + ['#'] * 32 + ['.', '.']
    return [''.join(r) for r in g]


BARN_PAL = {
    '#': '3a2418', 'T': 'd8b066', 't': 'b88e48', 'U': 'f0d48a', 'r': '8c6630', 's': '6e4c24',   # 초가
    'E': 'c8a478', 'e': 'b08c62', 'n': '6e5440', 'D': '5a3a22',                                 # 흙벽 · 기둥
    'W': '9a6a3c', 'w': '6e4828', 'd': '6e4428', 'q': '8a5a32',                                 # 문 · 널판
}
BARN_SNOW = {**BARN_PAL, 'T': 'ffffff', 'U': 'ffffff', 't': 'd4dcec', 'r': 'b4c8e4'}

save('board_hanok', BOARD, BOARD_PAL)
save('barn_hanok', barn(), BARN_PAL)
save('barn_hanok_winter', barn(), BARN_SNOW)
