"""농장섬 연금술 공방 (36×46px): 돌 탑에 보라 돔 지붕, 초록빛 둥근 창, 옆에 전기 코일.  python alchemy.py <assets/pixel> [work dir]

문 위 널판의 이름과 누르는 일은 게임이 맡는다 (src/components/Farmyard.tsx 의 Workshop). 겨울 그림은 돔에 눈.
"""
import sys
from pathlib import Path
from PIL import Image
from soften import soften

SCALE = 8
W, H = 36, 46
PAL = {
    '#': '4a2a2c',
    'D': '9a6ad8', 'd': '7448b0', 'e': '56328a', 'L': 'c8a2f4',  # 돔
    'G': 'ffd35a', 'g': 'd89a2a',  # 금 꼭지 · 테
    'S': 'e8dcc8', 's': 'c8b8a0', 't': 'a89678', 'u': '8a7860',  # 돌벽
    'V': '7cf0b0', 'v': '3ec88a', 'w': 'd8fff0',  # 초록 불빛 창
    'O': 'c98a4e', 'o': 'a8703c', 'k': '7a4a24',  # 문 · 널판
    'C': '5a5a6a', 'c': '3e3e4c', 'x': '7a7a8c',  # 솥
    'B': '8af0b0', 'b': '5ad890',  # 솥 거품
}
SNOW = {**PAL, 'D': 'ffffff', 'L': 'ffffff', 'd': 'dfe6f4', 'e': 'b8c4dc'}


def art():
    g = [['.'] * W for _ in range(H)]
    cx = 17.5

    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H:
            g[y][x] = c

    # 꼭지: 금 별
    for x, y in ((17, 0), (18, 0), (16, 1), (17, 1), (18, 1), (19, 1), (17, 2), (18, 2), (17, 3), (18, 3)):
        put(x, y, 'G' if y < 3 else 'g')
    # 돔 (y 4~17): 반원, 왼쪽 위가 밝다
    top, base, R = 4, 17, 12
    for y in range(top, base + 1):
        t = (y - top) / (base - top)
        hw = round(R * (1 - (1 - t) ** 2) ** 0.5) if t < 1 else R
        hw = max(2, hw)
        x0, x1 = round(cx - hw), round(cx + hw) - 1
        for x in range(x0, x1 + 1):
            edge = x in (x0, x1) or y == top
            u = (x - x0) / max(1, x1 - x0)
            c = '#' if edge else 'L' if u < 0.3 and y < top + 6 else 'D' if u < 0.55 else 'd' if u < 0.82 else 'e'
            if not edge and (x - x0) % 5 == 0 and y > top + 1:
                c = 'e' if c != 'L' else 'D'  # 돔 갈빗살
            put(x, y, c)
    # 금 테
    for x in range(round(cx - R) - 1, round(cx + R) + 1):
        put(x, base + 1, '#' if x in (round(cx - R) - 1, round(cx + R)) else 'G' if x < cx else 'g')
    # 돌벽 (y 19~44), 가로 폭 24
    x0, x1 = 6, 29
    for y in range(base + 2, H - 1):
        for x in range(x0, x1 + 1):
            if x in (x0, x1):
                put(x, y, '#')
                continue
            row = (y - base - 2) // 3
            brick = (x + (row % 2) * 3) % 6 == 0 or (y - base - 2) % 3 == 2
            u = (x - x0) / (x1 - x0)
            c = 't' if brick else 'S' if u < 0.35 else 's' if u < 0.75 else 't'
            if u > 0.85 and not brick:
                c = 'u'
            put(x, y, c)
    # 처마 그늘
    for x in range(x0 + 1, x1):
        put(x, base + 2, 'u')
    # 둥근 창 (초록 불빛)
    wc, wy = 17.5, 24
    for y in range(wy - 3, wy + 4):
        for x in range(13, 23):
            dx, dy = x + 0.5 - wc, y + 0.5 - wy
            r = (dx * dx + dy * dy) ** 0.5
            if r <= 3.9:
                put(x, y, '#' if r > 3.0 else 'w' if dx < -1 and dy < -1 else 'V' if dx < 1 else 'v')
    for x in range(14, 22):
        put(x, wy, '#') if x in (17, 18) else None
    for y in range(wy - 3, wy + 4):
        put(17, y, '#') if abs(y - wy) <= 3 and g[y][17] not in ('.', 's', 'S', 't', 'u') else None
    # 이름 널판 (y 30~35)
    for y in range(30, 36):
        for x in range(9, 27):
            put(x, y, '#' if y in (30, 35) or x in (9, 26) else 'o' if y == 31 else 'k')
    # 아치 문 (y 36~44)
    for y in range(36, H - 1):
        for x in range(13, 23):
            arch = y == 36 and x in (13, 22)
            if arch:
                continue
            put(x, y, '#' if x in (13, 22) or y == 36 else 'o' if x in (17, 18) else 'O')
    put(20, 41, 'G')
    # 바닥선
    for x in range(x0, x1 + 1):
        put(x, H - 1, '#')
    # 전기 코일 (왼쪽 아래, 벽 앞): 구리 고리를 감은 기둥 위에 하늘빛 구슬, 작은 번개
    for y in range(33, H):
        for x in range(2, 6):
            ring = (y - 33) % 3 == 0
            put(x, y, '#' if x in (2, 5) else ('G' if x == 3 else 'g') if ring else ('x' if x == 3 else 'C'))
    for x in range(1, 7):
        put(x, H - 1, '#')
    for y in range(28, 33):
        for x in range(1, 7):
            dx, dy = x + 0.5 - 4, y + 0.5 - 30.5
            r = (dx * dx + dy * dy) ** 0.5
            if r <= 2.6:
                put(x, y, '#' if r > 1.9 else 'w' if dx < 0 and dy < 0 else 'V')
    for x, y in ((0, 27), (1, 26), (0, 25), (7, 27), (8, 26), (7, 25)):
        put(x, y, 'w')
    return [''.join(r) for r in g]


def save(name, rows, pal):
    im = Image.new('RGBA', (W, H))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), (*bytes.fromhex(pal[ch]), 255))
    im = soften(im).resize((W * SCALE, H * SCALE), Image.NEAREST)
    im.quantize(255, method=Image.Quantize.FASTOCTREE).save(Path(sys.argv[1]) / f'{name}.png', optimize=True)
    if len(sys.argv) > 2:
        im.save(Path(sys.argv[2]) / f'{name}.png')
    print(name, (W, H), '→', sys.argv[1])


rows = art()
save('workshop', rows, PAL)
save('workshop_winter', rows, SNOW)

