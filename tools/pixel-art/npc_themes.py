"""NPC 테마 옷: 광장 · 섬 사람 · 동료 · 왕족 · 성 경비병 그림을 테마마다 갈아입힌다.  python npc_themes.py <assets/pixel>

원본 (folk.py · islefolk.py 가 만든 16x24 가로띠) 을 읽어서
- 몸통 옷은 테마 옷감 한 벌로, 바지 · 치마는 테마 바탕색으로 (밝기 순서는 그대로) 바꾸고,
- 얼굴 위 모자 · 투구는 벗기고 테마 머리 장식을 씌운다 (남: 갓 · 상투 · 과피모 · 터번, 여: 댕기 · 비녀 · 쪽진 머리 · 머릿수건, 왕족은 금빛).
출력: <원본 이름>_<테마>.png
"""
import colorsys
import sys
import zlib
from pathlib import Path
import numpy as np
from PIL import Image

out = Path(sys.argv[1])
K = 8
INK = (74, 42, 44)
SKIN = {(255, 210, 166), (234, 168, 126)}
FEMALE = {'lady', 'queen', 'marta', 'mira', 'lily', 'elsa', 'hanna', 'pipi'}
ROYAL = {'king', 'queen', 'prince'}
SHEETS = [f'folk_{n}' for n in ('knight', 'mage', 'merchant', 'lady', 'child', 'bard', 'smith', 'guard',
                                 'fisher', 'miner', 'foreman', 'marta', 'shepherd', 'otto', 'mira', 'luca', 'lily', 'elsa', 'kong', 'pipi', 'ahmad', 'hanna', 'ben')]
SHEETS += [f'pal_{n}' for n in ('cook', 'alchemist', 'king', 'queen', 'prince')] + ['castle_guard']
hexc = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))

# 테마마다: 옷감 (어두움 → 밝음 세 단) 여럿, 바지 · 치마 바탕, 머리 장식 (남 · 여), 금빛.
CLOTH = {
    'hanok': [('#3a4a7a', '#5a6ea8', '#8aa0d0'), ('#b8b0a0', '#e0d8c8', '#fffaf0'), ('#a03848', '#d05a6a', '#f0909a'), ('#3f6e5e', '#5f9c84', '#98ccb4'), ('#7a5a96', '#a284c0', '#cdb6e4'), ('#b8862a', '#e0b04a', '#f6d98a')],
    'wa': [('#28345e', '#3c4e8a', '#6a80b8'), ('#5a3040', '#8a4a5a', '#c07080'), ('#36583a', '#557f4c', '#86ae74'), ('#9a6228', '#c88a40', '#eab868'), ('#40404c', '#62626e', '#9494a0'), ('#8a2a2a', '#b84040', '#e07070')],
    'chinese': [('#8a1c24', '#c8303a', '#e86060'), ('#244688', '#3a66bc', '#709ede'), ('#9a7016', '#cca42c', '#efcf6a'), ('#24644a', '#38946a', '#6ec496'), ('#5a2a6a', '#84449a', '#b47ac8')],
    'desert': [('#a08460', '#d4ba90', '#f4e6cc'), ('#245486', '#3884c4', '#78b6e6'), ('#843a2e', '#b45a46', '#de8a6e'), ('#b8b0a2', '#e6e0d4', '#ffffff'), ('#7a6a2a', '#a8963c', '#d8c46a')],
}
CLOTH['modern'] = [('#2a3a5a', '#3a5a8a', '#6a8ac0'), ('#5a5a64', '#80808c', '#b0b0ba'), ('#8a3030', '#c04848', '#e07a7a'), ('#2a6a5a', '#3a9a80', '#70c8a8'), ('#a07020', '#d0a030', '#f0d070')]
CLOTH['steampunk'] = [('#4a2a1e', '#6e4028', '#9a6038'), ('#3a2a40', '#5a4064', '#86668e'), ('#6a5020', '#9a7830', '#c8a450'), ('#2a4a44', '#3a6a60', '#5a948a'), ('#6a1e1e', '#962e2a', '#c04a40')]
BOTTOM = {'modern': ('#2a3048', '#3a4462', '#56607e'), 'steampunk': ('#3a2a22', '#54402e', '#705840'), 'hanok': ('#a8a090', '#d0c8b8', '#ece6da'), 'wa': ('#2c2c38', '#40404e', '#5c5c6c'), 'chinese': ('#24242e', '#383846', '#52525e'), 'desert': ('#b09a74', '#d8c49e', '#f0e2c4')}
GOLD = '#e8b030'
# 머리 장식: 줄마다 (글자, 색 이름). 맨 아랫줄이 얼굴 맨 윗줄에 얹힌다. 가로 가운데가 얼굴 가운데.
HATS = {
    'hanok': {
        'm': ['...KKKK...', '...KKKK...', '...KKKK...', '..kKKKKk..', 'KKKKKKKKKK'],          # 갓
        'f': ['....HH....', '...HHHH...', '..HHHHHHR.', '..HHHHHHR.'],                      # 쪽진 머리 · 댕기
    },
    'wa': {
        'm': ['....HH....', '....HH....', '..HHHHHH..', '..HHHHHH..'],                      # 상투
        'f': ['...HHHH.P.', '..HHHHHHP.', '..HHHHHH..', '..HHHHHH..'],                      # 틀어 올린 머리 · 비녀
    },
    'chinese': {
        'm': ['....RR....', '...KKKK...', '..KKKKKK..', '..KKKKKK..'],                      # 과피모
        'f': ['HH......HH', 'HHH....HHH', '.HHHHHHHH.', '..HHHHHH..'],                      # 쌍상투
    },
    'modern': {
        'm': ['...HHHH...', '..HHHHHH..', '..HHHHHH..'],                                    # 짧은 머리
        'f': ['...HHHH...', '..HHHHHH..', '.HHHHHHHH.', '.HH....HH.', '.HH....HH.'],         # 단발
    },
    'steampunk': {
        'm': ['...KKKK...', '...KKKK...', '..kGGGGk..', 'KKKKKKKKKK'],                      # 실크햇 · 고글
        'f': ['..KKKKK...', '.kKKKKKF..', 'KKKKKKKKK.', '..GGGG....'],                      # 작은 모자 · 깃털 · 고글
    },
    'desert': {
        'm': ['...TTTT...', '..TTtTTT..', '..TtTTTt..', '..TTTTTT..'],                      # 터번
        'f': ['...SSSS...', '..SSSSSS..', '.SSSsSSSS.', '.SS....SS.', '.SS....SS.', '.SS....SS.'],   # 머릿수건 (얼굴 옆으로 내려온다)
    },
}
HAT_COLORS = {'G': '#d8a040', 'F': '#c04a40', 'K': '#2a2630', 'k': '#4a4450', 'H': '#2a2228', 'R': '#d03838', 'P': '#ff8aa8', 'T': '#f4f0e4', 't': '#d8ccb0', 'S': '#3a8ac8', 's': '#2a6aa0'}


def lum(c):
    return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11


def theme_sheet(src, name, theme):
    who = name.split('_', 1)[1]
    female, royal = who in FEMALE, who in ROYAL
    seed = zlib.crc32(name.encode())
    top_ramp = [hexc(c) for c in CLOTH[theme][seed % len(CLOTH[theme])]]
    bot_ramp = [hexc(c) for c in BOTTOM[theme]]
    g = src.copy()
    h, w = g.shape[:2]
    frames = w // 16
    # 옷 색: 얼굴 아래의 색들을 밝기 순서로 세 단에 나눈다 (윗옷 · 아래옷 따로).
    def remap(ys, xs_all, ramp):
        cols = sorted({tuple(g[y, x, :3]) for y, x in zip(*ys)}, key=lum)
        if not cols:
            return
        table = {c: ramp[min(2, i * 3 // len(cols))] for i, c in enumerate(cols)}
        for y, x in zip(*ys):
            g[y, x, :3] = table[tuple(g[y, x, :3])]
    tops, bots = [[], []], [[], []]
    faces = []
    for f in range(frames):
        fr = g[:, f * 16:(f + 1) * 16]
        skin = np.zeros((h, 16), bool)
        for c in SKIN:
            skin |= (fr[..., :3] == c).all(2) & (fr[..., 3] > 0)
        ys, xs = np.nonzero(skin)
        if not len(ys):
            # 투구가 얼굴을 다 가린 사람 (기사): 기본 머리 자리에 얼굴을 그려 넣는다 (folk.py 의 head()).
            if not fr[7:13, 5:11, 3].all():
                faces.append(None)
                continue
            fr[7:13, 5:11, :3] = (255, 210, 166); fr[12, 5:11, :3] = (234, 168, 126)
            fr[7:9, 5:11, :3] = hexc('#3a2a24'); fr[7:12, 5:7, :3] = hexc('#3a2a24')
            fr[9:11, 9, :3] = (58, 30, 38); fr[11, 10, :3] = (247, 143, 164)
            ys, xs = np.array([7, 7]), np.array([5, 10])
        fy = ys.min()
        face_cols = xs[ys <= fy + 2]
        cx = int(round((face_cols.min() + face_cols.max()) / 2))
        faces.append((fy, cx))
        for y in range(fy + 6, h):
            for x in range(16):
                p = fr[y, x]
                c = tuple(p[:3])
                if p[3] == 0 or c in SKIN or c == INK:
                    continue
                r, gg, b = (v / 255 for v in c)
                _, s, v = colorsys.rgb_to_hsv(r, gg, b)
                if s < 0.12 and lum(c) < 90:
                    continue                      # 검은 · 짙은 회색 (신발 · 쇠 · 그림자)
                (tops if y < fy + 12 else bots)[0].append(y)
                (tops if y < fy + 12 else bots)[1].append(x + f * 16)
    remap((np.array(tops[0], int), np.array(tops[1], int)), None, top_ramp)
    remap((np.array(bots[0], int), np.array(bots[1], int)), None, bot_ramp)
    # 머리 장식: 얼굴 위 (모자 · 투구 · 머리끝) 를 비우고 테마 장식을 씌운 뒤 테두리를 다시 두른다.
    hat = HATS[theme]['f' if female else 'm']
    colors = {k: hexc(GOLD) if royal and k in 'KTS' else hexc(v) for k, v in HAT_COLORS.items()}
    for f, face in enumerate(faces):
        if not face:
            continue
        fy, cx = face
        x0 = f * 16
        fr = g[:, x0:x0 + 16]
        fr[:fy, max(0, cx - 7):min(16, cx + 7)] = 0
        anchor = 2 if theme in ('desert', 'modern') and female else len(hat) - 1   # 이 줄이 얼굴 맨 윗줄에 얹힌다
        for j, row in enumerate(hat):
            y = fy - anchor + j
            for i, ch in enumerate(row):
                x = cx - 5 + i
                if ch == '.' or not (0 <= y < h and 0 <= x < 16):
                    continue
                if y > fy and tuple(fr[y, x, :3]) in SKIN and fr[y, x, 3]:
                    continue                      # 얼굴은 가리지 않는다 (머릿수건 옆자락은 얼굴 옆으로)
                fr[y, x] = (*colors[ch], 255)
        a = fr[..., 3] > 0
        p = np.pad(a, 1)
        edge = ~a & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])
        edge[fy + 3:] = False                     # 몸통 테두리는 원본 그대로
        fr[edge] = (*INK, 255)
    return g


for name in SHEETS:
    path = out / f'{name}.png'
    im = Image.open(path).convert('RGBA')
    src = np.array(im.resize((im.width // K, im.height // K), Image.NEAREST))
    for theme in CLOTH:
        g = theme_sheet(src, name, theme)
        Image.fromarray(g, 'RGBA').resize((im.width, im.height), Image.NEAREST).save(out / f'{name}_{theme}.png', optimize=True)
print('npc themes:', len(SHEETS), 'sheets x', len(CLOTH))
