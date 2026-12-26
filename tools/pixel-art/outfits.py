"""농부 스킨과 강아지 종류.  python outfits.py <out dir> <work dir>

농부: 16x22px, 6프레임 가로띠 (0~3 걷기, 4~5 허리 숙여 일하기). 스킨마다 모자(위 일곱 줄)와 색만 다르다.
강아지: 20x15px, 4프레임 가로띠 (0~1 걷기, 2~3 멈춰서 꼬리 흔들기).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

out, work = Path(sys.argv[1]), Path(sys.argv[2])
SCALE = 8
hexc = lambda s: (*(int(s[i:i + 2], 16) for i in (1, 3, 5)), 255)


def save(g, name):
    im = Image.fromarray(g, 'RGBA')
    im.resize((im.width * SCALE, im.height * SCALE), Image.NEAREST).save(out / f'{name}.png', optimize=True)
    return im


def paint(rows, pal, w, h):
    g = np.zeros((h, w, 4), np.uint8)
    for y, row in enumerate(rows[:h]):
        for x, ch in enumerate(row[:w]):
            if ch in pal:
                g[y, x] = hexc(pal[ch])
    return g


def card(g, name, x, y):
    """상점 카드용: 첫 프레임을 24px 칸에 앉힌다."""
    c = np.zeros((24, 24, 4), np.uint8)
    c[y:y + g.shape[0], x:x + g.shape[1]] = g
    save(c, name)


# ---------- 농부 ----------
PAL = {'k': '#4a2a2c', 'y': '#ffd35e', 'Y': '#e0a038', 'r': '#e2503e', 'h': '#a0623a', 's': '#ffd2a6', 'S': '#eaa87e', 'e': '#3a1e26', 'p': '#f78fa4',
       'w': '#fff4e0', 'b': '#5a9ede', 'B': '#3a74b4', 'g': '#ffd35e', 'o': '#b06a40'}
FACE = ['..khhhhhhhhhk...', '..khhsshsshsk...', '..khsssesssek...', '..khsssesssek...', '..kSspssssspk...', '...kSsssssskk...']
STRAW = ['.....kkkkk......', '....kyyyyyk.....', '....kyyyyyk.....', '....krrrrrk.....', '.kkkkrrrrrkkkk..', 'kyyyyyyyyyyyyyk.', '.kYYYYYYYYYYYk..']
BODY = {
    'a': ['...kwbwwwbwk....', '..kwkbbbbbkwk...', '..kskbbgbbksk...', '...kkbbbbbkk....'],
    'b': ['...kwbwwwbwk....', '...kkbbbbbkwk...', '...skbbgbbkksk..', '...kkbbbbbkkk...'],
    'c': ['...kwbwwwbwk....', '..kwkbbbbbkk....', '.kskkbbgbbks....', '..kkkbbbbbkk....'],
    'd': ['...kwbwwwbwkk...', '....kbbbbwwwsk..', '....kbbgbbkksk..', '....kbbbbbk.k...'],
}
LEGS = {
    'stand': ['....kBBBBBk.....', '....kBBkBBk.....', '....kookook.....', '....kkkkkkk.....'],
    'left': ['....kBBBBBk.....', '....kkokBBk.....', '....kookook.....', '.....kkkkkk.....'],
    'right': ['....kBBBBBk.....', '....kBBkokk.....', '....kookookk....', '....kkkk.kkk....'],
}
# 이름: (모자 일곱 줄, 바꿀 색, 얼굴 여섯 줄 또는 None)
SKINS = {
    'straw': (STRAW, {}, None),
    'braid': (
        ['.....kkkkk......', '....kyyyyyk.....', '....kyyyyyk.....', '....kvvvvvk.....', '.kkkkvvvvvkkkk..', 'kyyyyyyyyyyyyyk.', '.kYYYYYYYYYYYk..'],
        {'v': '#8a6ad8', 'h': '#e8a848', 'b': '#e87aa0', 'B': '#c05480', 'H': '#c88428'},
        ['..khhhhhhhhhk...', '.khhhsshsshhhk..', 'khHkhssesssekhk.', 'khhkhssesssekhk.', 'kvvkSspssssskvk.', '.kk.kSsssssskk..'],
    ),
    'berry': (
        ['.......kk.......', '....kkkGGkkk....', '...kGGGGGGGGk...', '..kRGRRGRRGRRk..', '..kRRnRRRnRRRk..', '.kRnRRRnRRRnRRk.', '.kDDDDDDDDDDDDk.'],
        {'G': '#6cb84a', 'R': '#f0485a', 'D': '#b82c44', 'n': '#ffe27a', 'b': '#7cc05a', 'B': '#4f8a3a', 'g': '#f0485a'}, None,
    ),
    'frog': (
        ['...kkk...kkk....', '..kGwwk.kwwGk...', '..kGwekkkewGk...', '..kGGGGGGGGGk...', '..kGGGGGGGGGk...', '..kGGGGGGGGGk...', '..kDDDDDDDDDk...'],
        {'G': '#7ccc50', 'D': '#4f9a38', 'h': '#7ccc50', 'b': '#7ccc50', 'B': '#4f9a38', 'w': '#f4ffe0', 'g': '#fff2a0', 'o': '#f0b030'}, None,
    ),
    'bee': (
        ['..ky......ky....', '...k......k.....', '....kkkkkkk.....', '...kyyyyyyyk....', '..kyyyyyyyyyk...', '..kmmmmmmmmmk...', '..kyyyyyyyyyk...'],
        {'m': '#4a3038', 'h': '#ffd35e', 'b': '#ffc83a', 'B': '#4a3038', 'g': '#4a3038', 'w': '#e8f6ff', 'o': '#4a3038'}, None,
    ),
    'wizard': (
        ['.........kkk....', '.......kkPPk....', '......kPPPk.....', '.....kPPnPk.....', '....kPPPPPPk....', 'kkkkqqqqqqqqkkk.', 'kPPPPPPPPPPPPPk.'],
        {'P': '#7a52c8', 'q': '#ffd35e', 'n': '#ffe27a', 'b': '#7a52c8', 'B': '#54349a', 'g': '#ffe27a', 'h': '#d8d0e8', 'w': '#c8b4f4', 'o': '#54349a'}, None,
    ),
    'santa': (
        ['.......kkkk.....', '.....kkRRRRkk...', '....kRRRRRkwwk..', '...kRRRRRRkwwk..', '..kRRRRRRRRkk...', '.kwwwwwwwwwwwk..', '.kWWWWWWWWWWWk..'],
        {'R': '#e8404c', 'w': '#ffffff', 'W': '#d4e0f0', 'b': '#e8404c', 'B': '#b02c3c', 'g': '#ffd35e', 'o': '#4a3038'}, None,
    ),
    'noble': (
        ['.......kkk......', '.....kkwwwk.....', '....kPPPPwk.....', '...kPPPPPPPk....', '..kPPqPPPPPPk...', '.kqqqqqqqqqqqk..', '..kkkkkkkkkkk...'],
        {'P': '#5a2a8a', 'q': '#ffd35e', 'w': '#ffffff', 'b': '#6a3a9a', 'B': '#2c2c3c', 'g': '#ffd35e', 'o': '#3a2a2a'}, None,
    ),
    'royal': (
        ['..k..k..k..k....', '.kyk.kyk.kyk....', '.kyykyyykyyk....', '.kyjyyryyjyk....', '.kRRRRRRRRRk....', '.kwkwkwkwkwk....', '................'],
        {'j': '#6ac0ff', 'R': '#c02838', 'w': '#fffaf0', 'b': '#c02838', 'B': '#fffaf0', 'g': '#ffd35e', 'o': '#ffc83a'}, None,
    ),
    'king': (
        ['................', '...k...k...k....', '..kyk.kyk.kyk...', '..kyykyyykyyk...', '..kyjyyryyjyk...', '..kYYYYYYYYYk...', '..kcccccccccck..'],
        {'j': '#6ac0ff', 'c': '#fff4e0', 'b': '#c83848', 'B': '#f4ecdc', 'w': '#c83848', 'g': '#ffd35e', 'o': '#ffc83a'}, None,
    ),
}


# 테마 옷 (한옥 · 일본풍 · 중국풍 · 사막, 테마마다 둘). 넷째 칸: 여자 그림의 (모자 일곱 줄, 바꿀 색) — 없으면 남자와 같다.
SKINS.update({
    'hanbok': (
        ['......kkkk......', '.....kKKKKk.....', '.....kKKKKk.....', '.....kKKKKk.....', '..kkkkKKKKkkkk..', 'kKKKKKKKKKKKKKk.', '.kkkkkkkkkkkkk..'],
        {'K': '#2a2630', 'b': '#fff8ec', 'w': '#fff8ec', 'g': '#d04848', 'B': '#e4dcec', 'o': '#4a3a3a', 'h': '#3a2a2a'}, None,
        (['................', '................', '................', '................', '................', '.....kkkkk......', '....khhhhhkRk...'],
         {'R': '#d04848', 'b': '#e8607a', 'w': '#fff0a8', 'g': '#d04848', 'o': '#fff0f4', 'h': '#3a2a2a'}),
    ),
    'seonbi': (
        ['................', '................', '.....kkkkkk.....', '....kKKKKKKk....', '....kKKKKKKk....', '...kKKKKKKKKk...', '...kkkkkkkkkk...'],
        {'K': '#2a2630', 'b': '#dce8f0', 'w': '#ffffff', 'g': '#3a4a8a', 'B': '#c8d4e0', 'o': '#2a2a30', 'h': '#3a2a2a'}, None,
    ),
    'yukata': (
        ['................', '................', '................', '................', '.......kk.......', '......khhk......', '....kkkkkkk.....'],
        {'b': '#3a4a9a', 'w': '#f4f0e8', 'g': '#e8a838', 'B': '#3a4a9a', 'o': '#b07850', 'h': '#2a2228'}, None,
        (['................', '................', '................', '......kkkk......', '.....khhhhkp....', '....khhhhhhk....', '...khhhhhhhhk...'],
         {'p': '#ff8aa8', 'b': '#e87aa0', 'w': '#fff4f8', 'g': '#ffd35e', 'o': '#b07850', 'h': '#2a2228'}),
    ),
    'kasa': (
        ['.......kk.......', '......kyyk......', '.....kyyyyk.....', '....kyYyyYyk....', '...kyyyyyyyyk...', '.kkyyyyyyyyyykk.', 'kYYYYYYYYYYYYYYk'],
        {'y': '#e8c870', 'Y': '#c09a48', 'b': '#6a7a5a', 'w': '#f0e8d0', 'g': '#8a5a30', 'B': '#4a5a3a', 'o': '#b07850'}, None,
    ),
    'silk': (
        ['................', '................', '................', '.......kk.......', '.....kkRRkk.....', '....kKKKKKKk....', '...kKKKKKKKKk...'],
        {'K': '#2a2630', 'R': '#d03030', 'b': '#2a6ab0', 'w': '#2a6ab0', 'g': '#ffd35e', 'B': '#2a2a3a', 'o': '#2a2a30', 'h': '#2a2228'}, None,
        (['................', '................', '................', '................', '..kkk.....kkk...', '.khhhk...khhhk..', '..kkk.....kkk...'],
         {'b': '#d03040', 'w': '#d03040', 'g': '#ffd35e', 'o': '#2a2a30', 'h': '#2a2228'}),
    ),
    'kungfu': (
        ['................', '................', '................', '................', '................', '...kkkkkkkkk.k..', '...kRRRRRRRRRkRk'],
        {'R': '#e03838', 'b': '#2a2a30', 'w': '#ffffff', 'g': '#ffffff', 'B': '#2a2a30', 'o': '#e8e0d8', 'h': '#2a2228'}, None,
    ),
    'nomad': (
        ['................', '................', '.....kkkkkk.....', '....kTTtTTTk....', '...kTTTTtTTTk...', '...kTtTTTTTtk...', '...kkkkkkkkkk...'],
        {'T': '#f4f0e4', 't': '#d8ccb0', 'b': '#e8dcc0', 'w': '#ffffff', 'g': '#c84848', 'B': '#e8dcc0', 'o': '#8a5a30'}, None,
        (['................', '................', '.....kkkkkk.....', '....kTTtTTTk....', '...kTTTTtTTTk...', '..kTTtTTTTTtTk..', '..kTkkkkkkkkTk..'],
         {'T': '#3a8ac8', 't': '#2a6aa0', 'b': '#3a8ac8', 'w': '#ffffff', 'g': '#ffd35e', 'o': '#8a5a30'}),
    ),
    'hoodie': (
        ['................', '................', '................', '...kkkkkkkkk....', '..kGGGGGGGGGk...', '..kGGGGGGGGGk...', '..kGkkkkkkkGk...'],
        {'G': '#5a6a8a', 'b': '#5a6a8a', 'w': '#e8e8f0', 'g': '#e8e8f0', 'B': '#3a4a6a', 'o': '#f0f0f0', 'h': '#3a2a2a'}, None,
    ),
    'suit': (
        ['................', '................', '................', '................', '....kkkkkkk.....', '...khhhhhhhk....', '...khhhhhhhk....'],
        {'b': '#2a2e3a', 'w': '#ffffff', 'g': '#c83838', 'B': '#2a2e3a', 'o': '#2a2222', 'h': '#2a2228'}, None,
        (['................', '................', '................', '...kkkkkkk......', '..khhhhhhhk.....', '.khhhhhhhhhk....', '.khhhhhhhhhk....'],
         {'b': '#3a3a4a', 'w': '#ffffff', 'g': '#e8b040', 'o': '#2a2222', 'h': '#5a3a2a'}),
    ),
    'goggles': (
        ['................', '................', '.....kkkkkk.....', '....kLLLLLLk....', '...kkGGkkGGkk...', '...kLGgkkgGLk...', '...kkkkkkkkkk...'],
        {'L': '#6e4028', 'G': '#d8a040', 'g': '#7ac0d8', 'b': '#6e4028', 'w': '#e8d8b8', 'B': '#3a2a22', 'o': '#2a1e1a', 'h': '#5a3a2a'}, None,
    ),
    'tophat': (
        ['.....kkkkk......', '.....kKKKk......', '.....kKKKk......', '.....kRRRk......', '.....kKKKk......', '..kkkkKKKkkkk...', '.kKKKKKKKKKKKk..'],
        {'K': '#2a2228', 'R': '#962e2a', 'b': '#3a2a40', 'w': '#f0e8d8', 'g': '#d8a040', 'B': '#2a2228', 'o': '#2a1e1a'}, None,
    ),
    'merchant': (
        ['................', '................', '......kkkk......', '.....kRRRRk.....', '.....kRRRRkk....', '.....kRRRRkyk...', '....kkkkkkk.....'],
        {'R': '#c83838', 'y': '#ffd35e', 'b': '#6a3a8a', 'w': '#fff4e0', 'g': '#ffd35e', 'B': '#e8dcc0', 'o': '#c83838'}, None,
    ),
})


def frame(top, pal, body, legs, dip=0, lean=0):
    t = [('.' * lean + r)[:16] for r in top]
    rows = ['.' * 16] * (1 + dip) + t + BODY[body] + LEGS[legs][dip:]
    return paint(rows, pal, 16, 22)


sheet = Image.new('RGBA', (1240, 1700), hexc('#a6d656'))
for i, (name, (hat, colors, face, *_f)) in enumerate(SKINS.items()):
    assert len(hat) == 7 and all(len(r) == 16 for r in hat + (face or FACE)), name
    pal, top = {**PAL, **colors}, hat + (face or FACE)
    up = lambda f: np.vstack([f[1:], np.zeros((1, 16, 4), np.uint8)])  # 발을 디딜 때 1px 떠오른다
    walk = [frame(top, pal, 'a', 'stand'), up(frame(top, pal, 'b', 'left')), frame(top, pal, 'a', 'stand'), up(frame(top, pal, 'c', 'right')), frame(top, pal, 'd', 'stand', 1, 1), frame(top, pal, 'd', 'stand', 3, 2)]
    strip = save(np.hstack(walk), 'farmer_walk' if name == 'straw' else f'farmer_walk_{name}')
    card(walk[0], f'skin_{name}', 4, 1)
    sheet.alpha_composite(strip.resize((96 * 6, 22 * 6), Image.NEAREST), ((i % 2) * 620 + 10, (i // 2) * 140 + 6))

# ---------- 여자 농부 ----------
# 같은 옷의 여자 그림: 모자와 옷 색은 그대로, 얼굴은 어깨까지 내려오는 긴 머리 (H: 머리 그늘), 다리는 치마.
FACE_F = ['.khhhhhhhhhhhk..', '.khhhsshsshhhk..', '.kHhsssesssehHk.', '.kHhsssesssehHk.', '.kHSspssssspHHk.', '.kHkSsssssskHHk.']
LEGS_F = {
    'stand': ['...kbbbbbbbk....', '....kskkksk.....', '....kookook.....', '....kkkkkkk.....'],
    'left': ['...kbbbbbbbk....', '....kkokskk.....', '....kookook.....', '.....kkkkkk.....'],
    'right': ['...kbbbbbbbk....', '....kskkokk.....', '....kookookk....', '....kkkk.kkk....'],
}
# 어깨에 닿는 머리끝 (몸통 첫 두 줄 양옆, 빈칸에만 그린다).
HAIR_TIPS = {0: {1: 'k', 2: 'H', 12: 'H', 13: 'H', 14: 'k'}, 1: {1: 'k', 2: 'k', 13: 'k', 14: 'k'}}


def darker(c, k=0.72):
    r, g, b = (int(c[i:i + 2], 16) for i in (1, 3, 5))
    return '#%02x%02x%02x' % (int(r * k), int(g * k), int(b * k))


def frame_f(top, pal, body, legs, dip=0, lean=0):
    t = [('.' * lean + r)[:16] for r in top]
    torso = []
    for j, row in enumerate(BODY[body]):
        r = list(row)
        for x, c in HAIR_TIPS.get(j, {}).items():
            x += lean
            if x < 16 and r[x] == '.':
                r[x] = c
        torso.append(''.join(r))
    rows = ['.' * 16] * (1 + dip) + t + torso + LEGS_F[legs][dip:]
    return paint(rows, pal, 16, 22)


for i, (name, (hat, colors, face, *fem)) in enumerate(SKINS.items()):
    if fem:
        hat, colors = fem[0]
    pal = {**PAL, **colors}
    pal.setdefault('H', darker(pal['h']))
    top = hat + (face or FACE_F)
    assert all(len(r) == 16 for r in top), name
    up = lambda f: np.vstack([f[1:], np.zeros((1, 16, 4), np.uint8)])
    walk = [frame_f(top, pal, 'a', 'stand'), up(frame_f(top, pal, 'b', 'left')), frame_f(top, pal, 'a', 'stand'), up(frame_f(top, pal, 'c', 'right')), frame_f(top, pal, 'd', 'stand', 1, 1), frame_f(top, pal, 'd', 'stand', 3, 2)]
    strip = save(np.hstack(walk), f'farmer_walk_f_{name}')
    card(walk[0], f'skin_f_{name}', 4, 1)
    sheet.alpha_composite(strip.resize((48 * 6, 11 * 6), Image.NEAREST), ((i % 4) * 300 + 10, 1420 + (i // 4) * 50))

# ---------- 강아지 ----------
BASE = {'k': '#4a2a2c', 'd': '#e0a05a', 'D': '#b87838', 'c': '#fff0d8', 'p': '#ff8a9c'}
PUP = ['...........kkkk.....', '..........kddddk....', '.........kDdddddk...', '.........kDkddkdkk..', '.k.......kDkdddcckk.', 'kdk......kDkdcccckk.', 'kdk.kkkkkkkdcccppk..', '.kdkdddddddddckkk...', '..kddddddddddk......', '..kdddddddcccdk.....', '..kDddddddccddk.....']
FEET = [['..kdDkkkkkkddDk.....', '..kdk.kk..kdkkdk....', '...k.......k..k.....'], ['..kDddkkkkddDdk.....', '...kdkdk.kdkdk......', '....k.k...k.k.......']]
WAG = {4: '....', 5: 'kk..', 6: 'kdk.', 7: '.kdk'}
CURL = {3: '.kk.', 4: 'kddk', 5: 'kckd', 6: '.kdk', 7: '..kd'}
CURL_WAG = {3: 'kk..', 4: 'cddk', 5: '.kdk', 6: '.kdk', 7: '..kd'}
PRICK = {0: '..........k...k.....', 1: '.........kDk.kDk....', 2: '.........kddkddk....', 3: '.........kddddddkk..', 4: '.........kdkddkcckk.', 5: '.........kddkccckk..'}
POODLE_HEAD = {0: '.........kkkkkk.....', 1: '........kddddddk....', 2: '........kdddddddk...', 3: '.......kDdkddkdkk...', 4: '.......kDDkdddcckk..', 5: '.......kDDkdcccck...'}


def patch(rows, changes):
    rows = list(rows)
    for y, s in changes.items():
        rows[y] = s + rows[y][len(s):]
    return rows


def dots(g, spots, color):
    for x, y, w in spots:
        for dx in range(w):
            if g[y, x + dx, 3] and tuple(g[y, x + dx, :3]) != hexc(BASE['k'])[:3]:
                g[y, x + dx] = hexc(color)


# 이름: 색, 머리, (꼬리, 흔드는 꼬리), 짧은 다리, 무늬
DOGS = {
    'mutt': ({}, None, ({}, WAG), False, None),
    'shiba': ({'d': '#f0a04c', 'D': '#c8702c', 'c': '#fffaf0'}, PRICK, (CURL, CURL_WAG), False, [((4, 9, 6), '#fffaf0'), ((5, 10, 6), '#fffaf0')]),
    'corgi': ({'d': '#f2aa4e', 'D': '#c87c30', 'c': '#ffffff'}, PRICK, ({4: '....', 5: '....', 6: '.kk.', 7: '.kdk'}, {4: '....', 5: '.kk.', 6: 'kdk.', 7: '.kdk'}), True, [((10, 8, 3), '#ffffff'), ((10, 9, 4), '#ffffff')]),
    'dalmatian': ({'d': '#fbfbff', 'D': '#4a4656', 'c': '#ffffff', 'p': '#ff9aac'}, None, ({}, WAG), False, [((4, 8, 2), '#4a4656'), ((8, 7, 1), '#4a4656'), ((7, 10, 2), '#4a4656'), ((10, 8, 1), '#4a4656'), ((12, 2, 1), '#4a4656'), ((3, 10, 1), '#4a4656')]),
    'husky': ({'d': '#8e9ab2', 'D': '#5c6680', 'c': '#ffffff', 'p': '#f0a0b0'}, PRICK, (CURL, CURL_WAG), False, [((4, 9, 8), '#ffffff'), ((4, 10, 8), '#ffffff'), ((12, 4, 1), '#4ab4ff')]),
    'poodle': ({'d': '#ffd0dc', 'D': '#f0a4ba', 'c': '#fff0f4', 'p': '#e8607c'}, POODLE_HEAD, ({3: '.kk.', 4: 'kddk', 5: 'kddk', 6: '.kk.', 7: '.kdk'}, {3: 'kk..', 4: 'ddk.', 5: 'ddk.', 6: 'kk..', 7: '.kdk'}), False, None),
    'night': ({'d': '#4a4660', 'D': '#2e2a40', 'c': '#d89a5c', 'p': '#ff8a9c', 'k': '#1e1a2c'}, None, ({}, WAG), False, [((11, 2, 1), '#d89a5c')]),
}
for i, (name, (colors, head, (tail, wag), short, marks)) in enumerate(DOGS.items()):
    pal, frames = {**BASE, **colors}, []
    body = patch(PUP, head or {})
    for tails, foot in ((tail, 0), (tail, 1), (tail, 0), (wag, 0)):
        feet = FEET[foot]
        rows = patch(body, tails) + (feet[:1] + feet[2:] if short else feet)
        if short:  # 짧은 다리: 한 줄 빼고 그만큼 내려앉는다
            rows = ['.' * 20] + rows
        g = paint(rows, pal, 20, 15)
        for (x, y, w), color in marks or []:
            dots(g, [(x, y + short, w)], color)
        # 띠 위에 1px 여유를 둔다 (예전 그림과 같은 자리)
        frames.append(np.vstack([np.zeros((1, 20, 4), np.uint8), g[:14]]))
    strip = save(np.hstack(frames), 'dog' if name == 'mutt' else f'dog_{name}')
    card(frames[0], 'puppy' if name == 'mutt' else f'puppy_{name}', 2, 6)
    sheet.alpha_composite(strip.resize((80 * 5, 15 * 5), Image.NEAREST), ((i % 3) * 412 + 6, 590 + (i // 3) * 90))
sheet.convert('RGB').save(work / 'outfits.png')
