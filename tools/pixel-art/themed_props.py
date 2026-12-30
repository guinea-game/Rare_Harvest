"""일본풍 · 중국풍 · 사막 농장 소품: 창고 (36×36px) · 소문 게시판 (32×26px).  python themed_props.py <assets/pixel>

한옥판 (hanok_props.py) 과 같은 틀: 글씨 (창고 · 소문) 와 게시판 종이 위 작물은 게임이 얹는다. 이름 널판 · 종이 자리는 그대로.
출력: board_<테마>.png, barn_<테마>.png, barn_<테마>_winter.png
"""
import sys
from pathlib import Path
from hanok_props import BOARD, BOARD_PAL, save

out = Path(sys.argv[1])


def barn(roof):
    """roof: 'tile' (휜 기와), 'flat' (평지붕 · 흉벽). 벽 · 널판 · 문 자리는 한옥 곳간과 같다."""
    w, h, R = 36, 36, 14
    g = [['.'] * w for _ in range(h)]
    if roof == 'tile':
        for y in range(R):
            t = y / (R - 1)
            half = round(7 + 11 * t ** 1.6) + (1 if y == R - 1 else 0)
            x0, x1 = 18 - half, 17 + half
            for x in range(max(0, x0), min(w, x1 + 1)):
                if y == 0 or x in (x0, x1):
                    g[y][x] = '#'
                elif y in (1, 2) and 9 <= x <= 26:
                    g[y][x] = 'U'                                  # 용마루
                else:
                    g[y][x] = 'r' if x % 3 == 0 else 'T' if x < 18 else 't'   # 기와골
        for x in (0, 1, 34, 35):                                  # 들린 처마 끝
            g[R - 2][x] = '#'
        g[R - 1] = ['#'] + ['s'] * (w - 2) + ['#']
    else:
        for y in range(6, R):
            for x in range(1, 35):
                crenel = y < 8 and (x // 4) % 2 == 1
                if crenel:
                    continue
                g[y][x] = '#' if x in (1, 34) or y == 6 or (y == 8 and (x // 4) % 2 == 0) and False else 'U' if y in (8, 9) else 'T' if (x + y) % 7 else 't'
            if y < 8:
                for x in range(1, 35):
                    if (x // 4) % 2 == 0:
                        g[y][x] = '#' if y == 6 or x % 4 in (0, 3) else 'U'
        g[R - 1] = ['#'] + ['s'] * (w - 2) + ['#']
    g[R] = ['#'] * w
    for y in range(R + 1, h - 1):
        for x in range(2, 34):
            low = y > h - 9                                        # 아래 판자 (일본 쿠라) · 돌 (다른 테마)
            g[y][x] = '#' if x in (2, 33) else 'n' if y == R + 1 else 'D' if x in (3, 4, 31, 32) else ('k' if low else 'E' if (x * 3 + y * 5) % 11 else 'e')
    top = R + 2
    for y in range(top, top + 7):
        for x in range(8, 28):
            g[y][x] = '#' if y in (top, top + 6) or x in (8, 27) else 'q' if y == top + 1 else 'd'
    d0 = top + 8
    for y in range(d0, h - 1):
        for x in range(10, 26):
            arch = roof == 'flat' and y == d0 and x in (10, 11, 24, 25)
            g[y][x] = '.' if False else ('E' if arch else 'D' if y == d0 or x in (10, 17, 18, 25) else 'w' if x % 2 else 'W')
    g[h - 1] = ['.', '.'] + ['#'] * 32 + ['.', '.']
    return [''.join(r) for r in g]


THEMES = {
    # 일본풍: 흰 회벽 쿠라, 아래 검은 판자, 검회색 기와
    'wa': ('tile',
           {'#': '24222a', 'T': '5a6070', 't': '444a58', 'U': '8a92a2', 'r': '343844', 's': '2a2a34',
            'E': 'ece6d8', 'e': 'd8d0c0', 'n': '4a4048', 'D': '3a3038', 'k': '3a3440',
            'W': '6a4a32', 'w': '4a3224', 'd': '5a3e2a', 'q': '7a5638'},
           {'L': '8a92a2', 'R': '5a6070', 'r': '444a58', 'm': 'aab4c0', 'M': '343844', 'W': '5a3e2a', 'w': '3a2a1e', 'G': '343844'}),
    # 중국풍: 녹유 기와, 붉은 기둥 · 벽, 금빛 널판 테
    'chinese': ('tile',
                {'#': '2a1a1a', 'T': '3c9a5a', 't': '2c7444', 'U': 'e8c04a', 'r': '1f5a34', 's': '1a3a24',
                 'E': 'c03a2c', 'e': 'a02c22', 'n': '5a2018', 'D': '7a2018', 'k': '8a8478',
                 'W': 'c84a30', 'w': '8a2a1c', 'd': '5a1e16', 'q': 'e8b040'},
                {'L': 'e8c04a', 'R': '3c9a5a', 'r': '2c7444', 'm': '6ac07a', 'M': '1f5a34', 'W': 'c03a2c', 'w': '8a2a1c', 'G': '1f5a34'}),
    # 사막: 평지붕 흉벽, 흙벽돌, 아치 문, 파란 타일 띠
    'desert': ('flat',
               {'#': '5a3420', 'T': 'd8a868', 't': 'c49254', 'U': '3a8ac8', 'r': 'b07c40', 's': '8a5a30',
                'E': 'e0b47a', 'e': 'cc9c62', 'n': '8a5a30', 'D': 'a87040', 'k': 'b8885a',
                'W': '8a5a32', 'w': '6e4428', 'd': '5a3a22', 'q': '3a8ac8'},
               {'L': 'f0c88a', 'R': 'd8a868', 'r': 'c49254', 'm': '3a8ac8', 'M': 'b07c40', 'W': 'a87040', 'w': '8a5a30', 'G': 'b07c40'}),
    # 핑크 리본 마을: 분홍 지붕, 크림 벽, 라벤더 문, 하트빛 테
    'pink': ('tile',
             {'#': '6a2a4e', 'T': 'f08cbc', 't': 'd468a0', 'U': 'fff6f4', 'r': 'b04a82', 's': '7a3a5e',
              'E': 'fff2ee', 'e': 'eedcd8', 'n': '7a5a6a', 'D': 'b09ae0', 'k': 'c8b4c0',
              'W': 'e8aab4', 'w': 'b87884', 'd': '7a4652', 'q': 'ff86a8'},
             {'L': 'ffd4e6', 'R': 'f08cbc', 'r': 'd468a0', 'm': 'b09ae0', 'M': 'b04a82', 'W': 'e8aab4', 'w': 'b87884', 'G': 'b04a82'}),
}
for name, (roof, pal, board) in THEMES.items():
    save(f'board_{name}', BOARD, {**BOARD_PAL, **board})
    art = barn(roof)
    save(f'barn_{name}', art, pal)
    snow = {**pal, 'T': 'ffffff', 'U': 'ffffff', 't': 'd4dcec', 'r': 'b4c8e4'}
    save(f'barn_{name}_winter', art, snow)
