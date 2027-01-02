"""농장섬 연금술 공방 (36×46px), 테마마다 그 그림체에 맞게.  python alchemy.py <assets/pixel> [work dir]

몸통 자리 (벽 x 6~29, 처마 y 18, 이름 널판 y 30~35, 문 y 36~44) 는 테마가 달라도 같다: 게임이 널판에 '공방' 을 쓰고 누르는 자리도 같다
(src/components/Farmyard.tsx 의 Workshop). 지붕 · 벽 · 창 · 장식만 테마마다 다르다. 옆에는 전기 코일 (유리관 · 전기 합성).
  west    보라 돔 · 돌벽 · 초록 둥근 창
  pink    분홍 돔 · 하트 꼭지 · 분홍 돌벽 · 분홍 둥근 창
  desert  청록 양파 돔 · 흙벽돌 · 아치 창
  hanok   검회 기와 팔작지붕 (처마 끝이 들림) · 흰 벽에 나무 기둥 · 창호
  wa      검회 기와 지붕 두 겹 · 흰 회벽 · 쇼지
  chinese 초록 유리기와 지붕 · 붉은 벽 · 금 테 · 홍등
겨울 그림은 지붕에 눈.
"""
import sys
from pathlib import Path
from PIL import Image
from soften import soften

SCALE = 8
W, H = 36, 46
BASE = {
    '#': '4a2a2c',
    'G': 'ffd35a', 'g': 'd89a2a',  # 금
    'V': '7cf0b0', 'v': '3ec88a', 'w': 'd8fff0',  # 창 불빛
    'O': 'c98a4e', 'o': 'a8703c', 'k': '7a4a24',  # 문 · 널판
    'C': '5a5a6a', 'x': '7a7a8c',  # 코일 기둥
    'P': 'a8703c', 'p': '7a4a24',  # 나무 기둥
    'R': 'e8403a', 'r': 'b02a2a',  # 홍등 · 하트
}
THEMES = {
    'west': dict(roof='dome', wall='brick', win='round', R=('c8a2f4', '9a6ad8', '7448b0', '56328a'), S=('e8dcc8', 'c8b8a0', 'a89678', '8a7860')),
    'pink': dict(roof='dome', wall='brick', win='round', heart=True, R=('ffd0e6', 'f4a0c8', 'e07aac', 'c0588c'), S=('fff2f6', 'f4d8e2', 'e0b8c8', 'c898ac'), V=('ffb8dc', 'f080b8', 'fff0f8')),
    'desert': dict(roof='onion', wall='brick', win='arch', R=('a8e8f0', '6ac8d8', '3aa0b8', '2a7890'), S=('f4dcac', 'dcbc88', 'c09a68', 'a07c50'), V=('8ad8ff', '4aa8e0', 'e0f6ff')),
    'hanok': dict(roof='eaves', wall='plaster', win='lattice', R=('9aa2b0', '6a7280', '4e5664', '3a404c'), S=('f6f1e6', 'e6dece', 'cfc4ae', 'b0a48c'), V=('fff2c4', 'f0cc78', 'fffbe8')),
    'wa': dict(roof='eaves2', wall='plaster', win='lattice', R=('8a92a0', '5a6270', '444b58', '32384a'), S=('faf8f2', 'e8e4da', 'ccc6ba', 'aca698'), V=('fff6dc', 'f4dca0', 'ffffff'), wood=('5a3a24', '3e2818')),
    'chinese': dict(roof='eaves', wall='plaster', win='round', lantern=True, R=('9ae0a8', '5ab86a', '3a9050', '2a6a3a'), S=('e8503a', 'd03c34', 'b02c2a', '8a2222'), V=('ffe680', 'f0b030', 'fff8d0'), wood=('ffd35a', 'd89a2a')),
}


def art(t, snow=False):
    cfg = THEMES[t]
    pal = dict(BASE)
    r1, r2, r3, r4 = cfg['R']
    pal.update({'L': 'ffffff' if snow else r1, 'D': 'ffffff' if snow else r2, 'd': 'dfe6f4' if snow else r3, 'e': 'b8c4dc' if snow else r4})
    s1, s2, s3, s4 = cfg['S']
    pal.update({'S': s1, 's': s2, 't': s3, 'u': s4})
    if 'V' in cfg:
        pal.update(dict(zip('Vvw', cfg['V'])))
    if 'wood' in cfg:
        pal.update(dict(zip('Pp', cfg['wood'])))
    g = [['.'] * W for _ in range(H)]

    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H:
            g[y][x] = c
    cx = 17.5
    base = 17
    roof = cfg['roof']
    if roof in ('dome', 'onion'):
        top, R = 4, 12
        for y in range(top, base + 1):
            tt = (y - top) / (base - top)
            if roof == 'dome':
                hw = round(R * (1 - (1 - tt) ** 2) ** 0.5)
            else:  # 양파 돔: 가운데가 불룩, 위는 뾰족
                hw = round(R * (0.15 + 1.05 * (tt ** 0.7)) * (1.08 - 0.25 * tt * tt))
            hw = max(1, min(R + 1, hw))
            x0, x1 = round(cx - hw), round(cx + hw) - 1
            for x in range(x0, x1 + 1):
                edge = x in (x0, x1) or y == top
                u = (x - x0) / max(1, x1 - x0)
                c = '#' if edge else 'L' if u < 0.3 and y < top + 6 else 'D' if u < 0.55 else 'd' if u < 0.82 else 'e'
                if not edge and roof == 'dome' and (x - x0) % 5 == 0 and y > top + 1 and not snow:
                    c = 'e' if c != 'L' else 'D'
                put(x, y, c)
        if cfg.get('heart'):
            for x, y in ((16, 0), (19, 0), (15, 1), (16, 1), (17, 1), (18, 1), (19, 1), (20, 1), (16, 2), (17, 2), (18, 2), (19, 2), (17, 3), (18, 3)):
                put(x, y, 'R')
        else:
            for x, y in ((17, 0), (18, 0), (16, 1), (17, 1), (18, 1), (19, 1), (17, 2), (18, 2), (17, 3), (18, 3)):
                put(x, y, 'G' if y < 3 else 'g')
        for x in range(round(cx - R) - 1, round(cx + R) + 1):
            put(x, base + 1, '#' if x in (round(cx - R) - 1, round(cx + R)) else 'G' if x < cx else 'g')
    else:
        # 기와 지붕: 용마루에서 처마까지 넓어지고, 처마 끝이 살짝 들린다. eaves2 는 두 겹 (위 작은 지붕).
        def tiled(y0, y1, hw0, hw1, lift):
            for y in range(y0, y1 + 1):
                tt = (y - y0) / max(1, y1 - y0)
                hw = round(hw0 + (hw1 - hw0) * tt)
                x0, x1 = round(cx - hw), round(cx + hw) - 1
                for x in range(x0, x1 + 1):
                    edge = x in (x0, x1) or y in (y0, y1)
                    course = (y - y0) % 2 == 1
                    c = '#' if edge else ('d' if course else 'D') if x < cx else ('e' if course else 'd')
                    if not edge and y == y0 + 1:
                        c = 'L'
                    put(x, y, c)
            xl, xr = round(cx - hw1), round(cx + hw1) - 1
            for k in range(1, lift + 1):
                put(xl - k, y1 - k, '#')
                put(xr + k, y1 - k, '#')
                put(xl - k + 1, y1 - k, 'D')
                put(xr + k - 1, y1 - k, 'e')
            for x in range(round(cx - hw0) - 1, round(cx + hw0) + 1):
                put(x, y0 - 1, '#')
            put(round(cx - hw0) - 2, y0 - 2, '#')
            put(round(cx + hw0) + 1, y0 - 2, '#')
        if roof == 'eaves2':
            tiled(4, 9, 5, 9, 1)
            for y in range(10, 12):
                for x in range(10, 26):
                    put(x, y, '#' if x in (10, 25) else 'S' if x < 18 else 's')
            tiled(12, base, 9, 15, 2)
        else:
            tiled(5, base, 6, 15, 2)
        for x in range(5, 31):
            put(x, base + 1, '#' if x in (5, 30) else 'P' if x < cx else 'p')
        if cfg.get('lantern'):
            for x, y in ((3, 18), (3, 19)):
                put(x, y, '#')
            for y in range(20, 25):
                for x in range(1, 6):
                    put(x, y, '#' if x in (1, 5) or y in (20, 24) else 'R' if x < 4 else 'r')
            put(3, 25, 'G')
    # 벽 (y 19~44)
    x0, x1 = 6, 29
    for y in range(base + 2, H - 1):
        for x in range(x0, x1 + 1):
            if x in (x0, x1):
                put(x, y, '#')
                continue
            u = (x - x0) / (x1 - x0)
            if cfg['wall'] == 'brick':
                row = (y - base - 2) // 3
                brick = (x + (row % 2) * 3) % 6 == 0 or (y - base - 2) % 3 == 2
                c = 't' if brick else 'S' if u < 0.35 else 's' if u < 0.75 else 't'
                if u > 0.85 and not brick:
                    c = 'u'
            else:
                post = x in (x0 + 1, x0 + 2, x1 - 2, x1 - 1) or y in (base + 2, 28)
                c = ('P' if x < cx else 'p') if post else 'S' if u < 0.5 else 's' if u < 0.85 else 't'
            put(x, y, c)
    for x in range(x0 + 1, x1):
        put(x, base + 2, 'u' if cfg['wall'] == 'brick' else 'p')
    # 창 (가운데, y 21~27)
    wy = 24
    win = cfg['win']
    for y in range(wy - 3, wy + 4):
        for x in range(13, 23):
            dx, dy = x + 0.5 - cx, y + 0.5 - wy
            if win == 'round':
                r = (dx * dx + dy * dy) ** 0.5
                if r <= 3.9:
                    c = '#' if r > 3.0 else 'w' if dx < -1 and dy < -1 else 'V' if dx < 1 else 'v'
                    if t == 'chinese' and r <= 3.0 and (x in (17, 18) or y == wy):
                        c = 'P'
                    put(x, y, c)
            elif win == 'arch':
                inside = abs(dx) <= 3 and (dy >= -1 or dx * dx + (dy + 1) ** 2 <= 9)
                edge = abs(dx) <= 4 and (dy >= -1 or dx * dx + (dy + 1) ** 2 <= 16) and not inside
                if edge:
                    put(x, y, '#')
                elif inside:
                    put(x, y, 'w' if dx < -1 and dy < 0 else 'V' if dx < 1 else 'v')
            else:  # lattice: 네모 창에 문살
                if abs(dx) <= 4 and abs(dy) <= 3.5:
                    edge = abs(dx) > 3.5 or abs(dy) > 3
                    bar = x in (15, 17, 18, 20) or y == wy
                    put(x, y, '#' if edge else ('P' if x < cx else 'p') if bar else 'w' if dx < -1 and dy < 0 else 'V')
    # 이름 널판 (y 30~35)
    for y in range(30, 36):
        for x in range(9, 27):
            put(x, y, '#' if y in (30, 35) or x in (9, 26) else 'o' if y == 31 else 'k')
    # 문 (y 36~44)
    for y in range(36, H - 1):
        for x in range(13, 23):
            if y == 36 and x in (13, 22):
                continue
            put(x, y, '#' if x in (13, 22) or y == 36 else 'o' if x in (17, 18) else 'O')
    put(20, 41, 'G')
    for x in range(x0, x1 + 1):
        put(x, H - 1, '#')
    # 전기 코일 (왼쪽 아래). 중국풍은 그 자리에 홍등.
    if not cfg.get('lantern'):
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
    return [''.join(r) for r in g], pal


def save(name, rows, pal):
    im = Image.new('RGBA', (W, H))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                im.putpixel((x, y), (*bytes.fromhex(pal[ch]), 255))
    im = soften(im).resize((W * SCALE, H * SCALE), Image.NEAREST)
    im.quantize(255, method=Image.Quantize.FASTOCTREE).save(Path(sys.argv[1]) / f'{name}.png', optimize=True)
    # 아직 안 연 공방: 색을 빼고 살짝 어둡게 (잿빛).
    g = im.convert('LA').convert('RGBA')
    px = g.load()
    for y in range(g.height):
        for x in range(g.width):
            r, gg, b, a = px[x, y]
            if a:
                v = int(r * 0.82 + 18)
                px[x, y] = (v, v, int(v * 1.02), a)
    g.save(Path(sys.argv[1]) / f'{name}_gray.png', optimize=True)
    if len(sys.argv) > 2:
        im.save(Path(sys.argv[2]) / f'{name}.png')


for t in THEMES:
    suffix = '' if t == 'west' else f'_{t}'
    save(f'workshop{suffix}', *art(t))
    save(f'workshop{suffix}_winter', *art(t, snow=True))
print('workshop × themes →', sys.argv[1])
