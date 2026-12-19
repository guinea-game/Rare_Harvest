"""빨리 자라는 작물의 깜짝 등급(변종 · 영웅 · 환상) 그림.  python quirks.py <assets/pixel> [work dir]

작물 기본 그림(24px)을 읽어 색을 바꾸고 무늬를 한 px 씩 얹는다. 얼굴과 테두리는 기본 그림 그대로 쓴다.
"""
import sys
from pathlib import Path
from PIL import Image

OUT = Path(sys.argv[1])
N, SCALE = 24, 8
INK, EYE, BLUSH = '4a2a2c', '3a1e26', 'f78fa4'


def load(name):
    im = Image.open(OUT / f'{name}.png').convert('RGBA').resize((N, N), Image.NEAREST)
    return [['' if im.getpixel((x, y))[3] < 128 else '%02x%02x%02x' % im.getpixel((x, y))[:3] for x in range(N)] for y in range(N)]


def recolor(g, fn, y0=0, y1=N):
    """잉크 · 얼굴이 아닌 칸의 색을 fn(색, x, y) 로 바꾼다."""
    for y in range(y0, y1):
        for x in range(N):
            if g[y][x] and g[y][x] not in (INK, EYE, BLUSH):
                g[y][x] = fn(g[y][x], x, y) or g[y][x]


def clear(g, y0, y1):
    for y in range(y0, y1):
        g[y] = [''] * N


def art(g, x0, y0, rows, pal):
    """글자 도안을 얹는다. '.' 은 건너뛴다. # 은 잉크."""
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != '.' and 0 <= y0 + j < N and 0 <= x0 + i < N:
                g[y0 + j][x0 + i] = INK if ch == '#' else pal[ch]


def spark(g, *pts, c='ffffff'):
    for x, y in pts:
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= y + dy < N and 0 <= x + dx < N and not g[y + dy][x + dx]:
                g[y + dy][x + dx] = 'ffffff' if (dx, dy) == (0, 0) else c


def light(c):
    return sum(int(c[i:i + 2], 16) for i in (0, 2, 4)) / 765


# 작물에 옷이나 소품을 입히지 않는다. 껍질의 색 · 무늬 · 질감만으로 특징을 보여 준다.

SKIP = ('', INK, EYE, BLUSH)


def dots(g, c, *pts):
    """작물 살 위에만 점을 찍는다 (얼굴 · 테두리는 피한다)."""
    for x, y in pts:
        if g[y][x] not in SKIP:
            g[y][x] = c


# ---------- 감자 ----------

def potato_odd():
    """룬무늬 감자: 껍질에 빛나는 옛 글자"""
    g = load('potato')
    recolor(g, lambda c, x, y: 'c9a27c' if c in ('f2e3b1', 'f6d7a6') else '6f4a3c' if c == 'de763c' else '9a7058', 6)
    r = '6ff5e6'
    dots(g, r, (11, 8), (11, 9), (11, 10), (12, 9), (13, 8), (13, 10))
    dots(g, r, (6, 11), (6, 12), (7, 11), (6, 13))
    dots(g, r, (16, 12), (16, 13), (17, 12), (17, 14), (16, 14))
    dots(g, r, (8, 18), (9, 18), (9, 19), (10, 18), (14, 18), (14, 19), (15, 18))
    return g


def potato_hero():
    """단단한 감자: 강철처럼 번쩍이는 껍질"""
    g = load('potato')
    recolor(g, lambda c, x, y: 'ffffff' if c in ('f2e3b1', 'f6d7a6') else '66758f' if c == 'de763c' else 'a9b7ca', 6)
    # 금속에 비친 빛: 비스듬한 두 줄
    recolor(g, lambda c, x, y: 'e6eef8' if c == 'a9b7ca' and (x + y) in (21, 22, 25) else '8c9bb3' if c == 'a9b7ca' and x + y > 30 else c, 6)
    spark(g, (20, 7), c='dfe9f5')
    return g


def potato_dream():
    """용비늘 감자"""
    g = load('potato')

    def scale(c, x, y):
        if c in ('f2e3b1', 'f6d7a6'):
            return 'd6fff0'
        k = (x + (y // 3 % 2) * 2) % 4
        pal = ('7fe3c4', '45bfa6', '2b8f92') if x < 16 else ('45bfa6', '2b8f92', '226f7c')
        return pal[2] if y % 3 == 2 and k != 1 else pal[0] if k == 1 and y % 3 == 0 else pal[1]
    recolor(g, scale, 6)
    recolor(g, lambda c, x, y: 'ffd35a' if light(c) < 0.75 else 'fff0b0', 0, 6)
    dots(g, 'ffd35a', (6, 10), (17, 17), (7, 19), (15, 8))
    spark(g, (2, 8), (21, 18), c='8af0da')
    spark(g, (21, 7), c='ffe27a')
    return g


# ---------- 순무 ----------

def turnip_odd():
    """말랑한 순무: 속이 비치는 초록 젤리"""
    g = load('turnip')
    recolor(g, lambda c, x, y: 'd2ffa8' if y < 11 else '4fae4a' if x > 16 or y > 18 else '8be06a', 10)
    recolor(g, lambda c, x, y: 'a8f07a' if light(c) > 0.6 else '5cc25a', 0, 10)
    art(g, 7, 11, ('WWW', 'WW.', 'W..'), {'W': 'f4ffe6'})
    dots(g, 'd2ffa8', (15, 12), (16, 13), (15, 13), (9, 19), (14, 18), (7, 17))
    return g


def turnip_hero():
    """광맥 순무: 돌빛 껍질 사이로 금맥이 흐른다"""
    g = load('turnip')
    recolor(g, lambda c, x, y: '9a93ad' if y < 12 else '5a5370' if x > 16 or y > 18 else '7a738e', 10)
    dots(g, 'ffd35a', (6, 13), (7, 12), (8, 12), (9, 11), (10, 11), (13, 11), (14, 12), (15, 12), (16, 13), (17, 13), (7, 18), (8, 18), (9, 19), (13, 19), (14, 18), (15, 18), (16, 17))
    dots(g, 'fff3b0', (8, 12), (15, 12), (8, 18))
    dots(g, '7ee8f0', (11, 13), (12, 13), (6, 15), (17, 16))
    recolor(g, lambda c, x, y: '8fb07a' if light(c) > 0.6 else '5e8256', 0, 10)
    spark(g, (20, 8), c='ffe27a')
    return g


def turnip_dream():
    """오로라 순무"""
    g = load('turnip')
    band = ['3fe0b0', '55e6cf', '62cdf0', '7aa4f7', '9c86f4', 'c47cf0', 'ee86dc']

    def c(_, x, y):
        wave = [0, 0, 1, 1, 1, 0, 0, -1, -1, 0, 0, 1, 1, 1, 0, 0, -1, -1, 0, 0, 1, 1, 0, 0][x]
        return band[max(0, min(6, (y - 10 + wave) * 7 // 10))]
    recolor(g, c, 10)
    recolor(g, lambda c, x, y: 'd9c4ff' if light(c) > 0.6 else '9a7cf0', 0, 10)
    art(g, 7, 11, ('WW', 'W.'), {'W': 'ffffff'})
    spark(g, (3, 6), (20, 19), c='8af0da')
    spark(g, (20, 5), (3, 20), c='dcb0ff')
    return g


# ---------- 당근 ----------

def carrot_odd():
    """울부짖는 당근: 뒤틀린 뿌리, 크게 벌린 입"""
    g = load('carrot')
    recolor(g, lambda c, x, y: 'd9b48a' if c in ('ffdb96', 'ffc89b') else '7a5040' if c in ('ff4308', 'd9702a') else 'a97a58', 8)
    dots(g, '7a5040', (9, 9), (10, 9), (13, 10), (9, 16), (10, 16), (12, 17), (13, 17), (11, 19))
    art(g, 10, 13, ('.##.', '#MM#', '#MM#', '.##.'), {'M': 'e0556a'})
    # 잔뿌리
    for x, y in ((7, 15), (6, 16), (17, 14), (17, 15), (14, 19), (15, 20), (8, 18)):
        g[y][x] = INK
    recolor(g, lambda c, x, y: 'b98af0', 0, 8)
    return g


def carrot_hero():
    """엘프숲의 당근: 잎맥이 새겨진 초록 뿌리"""
    g = load('carrot')
    recolor(g, lambda c, x, y: 'd8f5a8' if c in ('ffdb96', 'ffc89b') else '2f8a5a' if c in ('ff4308', 'd9702a') else '6cc46e', 8)
    vein = 'f4e68a'
    dots(g, vein, (11, 9), (12, 9), (10, 10), (13, 10), (11, 15), (12, 15), (10, 16), (13, 16), (11, 17), (12, 17), (11, 18), (11, 20), (9, 15), (14, 15))
    clear(g, 0, 8)
    art(g, 5, 0, (
        '......##......',
        '.##..#LL#..##.',
        '#LL#.#LL#.#ll#',
        '#LYL##YY##lYl#',
        '.#LYL#YY#lYl#.',
        '..#LYLYYlYl#..',
        '...##LYYl##...',
        '....######....'), {'L': '7fd47a', 'l': '3f9a5c', 'Y': vein})
    return g


def carrot_dream():
    """무지개 당근: 진주빛 뿌리에 무지개 결"""
    g = load('carrot')
    band = ['ff9fc8', 'ffc08a', 'fff09a', 'a4eeb0', '94d0ff', 'c4a8ff']

    def c(_, x, y):
        k = (x + 2 * y) % 12
        return 'ffffff' if _ in ('ffdb96', 'ffc89b') else band[(x + 2 * y) // 3 % 6] if y < 10 or y > 14 else 'f3e6ff' if x > 13 else 'fdf8ff'
    recolor(g, c, 8)
    recolor(g, lambda _, x, y: band[(x - 8) % 6], 0, 8)
    spark(g, (4, 6), (19, 16), c='ffc4e4')
    spark(g, (19, 5), (4, 17), c='a8dcff')
    return g


# ---------- 딸기 ----------

def strawberry_odd():
    """핏빛 딸기: 검붉은 과육, 밤색 꼭지"""
    g = load('strawberry')
    recolor(g, lambda c, x, y: {'ff5a6a': 'a3203f', 'ff155d': '64102f', 'ffaa9f': 'd2506a', 'ffe27a': 'ff8a96', 'ffa62f': 'c0506a', 'fffeb2': 'ff8a96', '7cbf5a': '6a5596'}.get(c), 7)
    dots(g, 'e88a9c', (6, 11), (6, 12))
    return g


def strawberry_hero():
    """마력 깃든 딸기: 보랏빛 과육에 별 모양 씨"""
    g = load('strawberry')
    band = ['a884f5', '8f74ee', '7768e4', '5f62d6', '4d62c4']
    recolor(g, lambda c, x, y: 'fff0a0' if c in ('ffe27a', 'fffeb2', 'ffa62f') else 'd6c4ff' if c == 'ffaa9f' else '4a48a8' if c == 'ff155d' else band[min(4, max(0, (y - 9) // 2))] if c == 'ff5a6a' else c, 7)
    for x, y in ((11, 18), (7, 12), (16, 12)):
        dots(g, 'fff0a0', (x, y))
    spark(g, (2, 7), (20, 18), c='8fe6ff')
    spark(g, (20, 5), (3, 18), c='c9a8ff')
    return g


def strawberry_dream():
    """요정정원의 딸기: 꽃이 핀 꼭지, 은은한 꽃가루"""
    g = load('strawberry')
    recolor(g, lambda c, x, y: {'ff5a6a': 'ffb8dc', 'ff155d': 'e88ac8', 'ffaa9f': 'ffffff', 'ffe27a': 'fff6c8', 'ffa62f': 'ffe0f0', 'fffeb2': 'fff6c8', '7cbf5a': '8fe0a0'}.get(c), 7)
    clear(g, 0, 7)
    flower = ('.##.##.', '#WW#WW#', '#WWYWW#', '.#YYY#.', '#WWYWW#', '#WW#WW#', '.##.##.')
    art(g, 8, 3, flower, {'W': 'ffffff', 'Y': 'ffd35a'})
    art(g, 4, 6, ('.##.', '#PP#', '#PY#', '.##.'), {'P': 'e0c0ff', 'Y': 'ffe27a'})
    art(g, 15, 6, ('.##.', '#PP#', '#YP#', '.##.'), {'P': 'b8dcff', 'Y': 'ffe27a'})
    spark(g, (2, 15), (20, 3), c='fff0a0')
    spark(g, (21, 15), (3, 3), c='ffc4e4')
    return g


BASE = {c: load(c) for c in ('potato', 'turnip', 'carrot', 'strawberry')}


def main():
    done = {}
    for c in BASE:
        for q in ('odd', 'hero', 'dream'):
            g = globals()[f'{c}_{q}']()
            im = Image.new('RGBA', (N, N))
            for y in range(N):
                for x in range(N):
                    if g[y][x]:
                        im.putpixel((x, y), (*bytes.fromhex(g[y][x]), 255))
            im = im.resize((N * SCALE, N * SCALE), Image.NEAREST)
            im.quantize(255, method=Image.Quantize.FASTOCTREE).save(OUT / f'{c}_{q}.png', optimize=True)
            done[f'{c}_{q}'] = im
    if len(sys.argv) > 2:
        sheet = Image.new('RGBA', (3 * 220, 4 * 220), (255, 248, 230, 255))
        for i, im in enumerate(done.values()):
            sheet.alpha_composite(im, ((i % 3) * 220 + 14, (i // 3) * 220 + 14))
        sheet.save(Path(sys.argv[2]) / 'quirks.png')
    print(len(done), 'quirks →', OUT)


main()
