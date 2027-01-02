"""신화 · 천계 · 태초: 작물마다 다른 이야기 (이름 · 설명 · 24px 그림).

- 신화: 세계 여러 신화의 신 · 영웅이 지녔다는 작물 (북유럽 · 그리스 · 용궁 · 아즈텍 · 이집트 · 한국 …).
- 천계: 하늘에 사는 여러 존재 (옥토끼 · 선녀 · 천마 · 봉황 · 세라핌 · 구름고래 …) 가 가꾸는 작물.
- 태초: 그 작물이 세상에 처음 어떻게 태어났는지 (첫 흙 · 첫 번개 · 세계알 · 빅뱅 · 첫 비 …).

pixelize.py 가 18px 로 다시 찍은 작물(crop)을 받아 draw(tier, id, crop) 로 그린다.
python high_tiers.py ../../src/game/highLore.ts  → 게임에서 쓰는 이름 · 설명 표를 쓴다.
"""
import math
import sys

import numpy as np

INK = '#4a2a2c'


def hexc(s):
    return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))


def put(g, x, y, c):
    if 0 <= x < 24 and 0 <= y < 24 and c:
        g[y, x] = (*hexc(c), 255)


# ---------- 작은 도장 (ASCII, '.' 는 비움) ----------

ST = {
    'rune': ['kkkk', 'kgsk', 'ksgk', 'kgsk', 'kkkk'],
    'bolt': ['..yy', '.yy.', 'yyyy', '.yy.', 'yy..'],
    'bubble': ['.w.', 'w.w', '.w.'],
    'coral': ['r.r.r', 'r.r.r', '.rrr.', '..r..', '..r..'],
    'pearl': ['.kkk.', 'kwwpk', 'kwppk', 'kpppk', '.kkk.'],
    'wingL': ['....ww', '..wwww', '.wwwwb', 'wwwwb.', 'wwbb..', 'wb....'],
    'wingR': ['ww....', 'wwww..', 'bwwww.', '.bwwww', '..bbww', '....bw'],
    'halo': ['.yyyyyy.', 'y......y', '.yyyyyy.'],
    'crescent': ['.yy.', 'yy..', 'yy..', 'yy..', '.yy.'],
    'ears': ['w...w', 'wp.pw', 'wp.pw', 'ww.ww'],
    'cloud': ['..ww..', '.wwww.', 'wwwwww', 'bbbbbb'],
    'feather': ['...r', '..ry', '.ryg', 'ryg.', 'yg..', 'k...'],
    'flame': ['..f..', '.ff..', '.ffo.', 'foyof', '.oyo.'],
    'leaf': ['.gg', 'ggg', 'gg.'],
    'petal': ['.p.', 'ppp', '.p.'],
    'crown': ['y.y.y', 'yyyyy', 'yryry', 'yyyyy'],
    'lotus': ['..p..', '.ppp.', 'ppwpp', '.ppp.'],
    'star4': ['.w.', 'www', '.w.'],
    'star8': ['y.y.y', '.yyy.', 'yywyy', '.yyy.', 'y.y.y'],
    'heart': ['rr.rr', 'rrrrr', '.rrr.', '..r..'],
    'arrow': ['....y', 'kkkky', '....y'],
    'bell': ['.yy.', 'yyyy', 'yyyy', 'yyyy', '.kk.'],
    'crane': ['....k', '...kr', 'wwwwk', '.www.', '..k..'],
    'magpie': ['.kk..', 'kkwk.', '.kwwk', '..kk.'],
    'anvil': ['kkkkk', '.kkk.', '.kkk.'],
    'sun': ['y.y.y', '.yoy.', 'yooyy', '.yoy.', 'y.y.y'],
    'eye': ['.kkkk.', 'kwbbwk', '.kkkk.'],
    'scarab': ['b...b', '.bbb.', 'bbbbb', '.bbb.', 'b...b'],
    'serpent': ['g.g.g.', '.g.g.g'],
    'wolf': ['k...k', 'kk.kk', 'kkkkk', '.kwk.'],
    'hammer': ['kkkkk', 'kkkkk', '..s..', '..s..', '..s..'],
    'tiger': ['o.o', 'kok', 'o.o'],
    'drop': ['.b.', 'bbb', 'bwb', '.b.'],
    'crack': ['k....', '.k...', '.kk..', '...k.', '...kk'],
    'egg': ['.ww.', 'wwww', 'wwwb', '.bb.'],
    'gem': ['.cc.', 'cwcc', 'cccc', '.cc.'],
    'swirl': ['.ww.', 'w..w', 'w.ww', 'w...', '.ww.'],
    'dipper': ['w......', '.w.....', '..w....', '...w..w', '....ww.'],
    'lantern': ['.k.', 'yyy', 'yoy', 'yyy', '.k.'],
    'ribbon': ['p....', '.p...', '..pp.', '....p'],
    'drum': ['.kkk.', 'kyyyk', 'kyyyk', '.kkk.'],
    'sword': ['..w', '.w.', 'w..', 'yk.'],
    'meteor': ['o...', '.o..', '..oy', '..yy'],
    'seed': ['.y.', 'yoy', '.y.'],
    'tooth': ['www', 'www', '.w.'],
    'hareubang': ['.kk.', 'kssk', 'kksk', 'kssk'],
    'tornado': ['wwww', '.www', '.ww.', '..w.'],
    'flake': ['w.w', '.w.', 'w.w'],
    'wave': ['.b..b.', 'b.bb.b'],
}
DEF = {'k': INK, 'w': '#ffffff'}


def stamp(g, name, x, y, pal=None, flip=False):
    pal = {**DEF, **(pal or {})}
    for j, row in enumerate(ST[name]):
        for i, ch in enumerate(row[::-1] if flip else row):
            if ch != '.':
                put(g, x + i, y + j, pal.get(ch))


# ---------- 바탕 ----------

def field(g, inside, color, edge=None, outline=None):
    """inside(x, y, d, a) 가 참인 칸을 color(x, y, d, a) 로 칠하고, 가장자리 한 칸을 edge / outline 으로 감싼다."""
    m = np.zeros((24, 24), bool)
    for y in range(24):
        for x in range(24):
            d = math.hypot(x + 0.5 - 12, y + 0.5 - 12)
            a = math.atan2(y + 0.5 - 12, x + 0.5 - 12)
            if inside(x, y, d, a):
                m[y, x] = True
                put(g, x, y, color(x, y, d, a))
    if outline or edge:
        for y in range(24):
            for x in range(24):
                if not m[y, x]:
                    continue
                if any(not (0 <= x + dx < 24 and 0 <= y + dy < 24) or not m[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    put(g, x, y, outline or edge)
    return m


def halo(g, m, c):
    """실루엣 바깥 한 칸 바둑판 빛 (천계)."""
    for y in range(24):
        for x in range(24):
            if m[y, x]:
                continue
            if (x + y) % 2 == 0 and any(0 <= x + dx < 24 and 0 <= y + dy < 24 and m[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                put(g, x, y, c)


DISC = lambda r=11.6: (lambda x, y, d, a: d < r)


def bg(g, tier, style, c):
    """c: 색 목록. 신화는 잉크 테, 천계는 테 없이 흰 빛, 태초는 톱니 테."""
    nums = [v for v in c if isinstance(v, int)]
    c = [v for v in c if isinstance(v, str)]
    c1, c2 = c[0], c[1]
    c3 = c[2] if len(c) > 2 else c2
    ink = INK if tier == 'mythic' else None
    edge = '#ffffff' if tier == 'celestial' else None
    inside = DISC()
    if tier == 'primordial':
        inside = lambda x, y, d, a: d < 11.2 + 0.9 * math.cos(a * 9)
        ink = c[-1] if len(c) > 3 else INK
    if style == 'split':  # 위 하늘 · 아래 땅
        col = lambda x, y, d, a: c1 if y < 13 else c3 if y == 13 else c2
    elif style == 'rays':
        n = nums[0] if nums else 12
        col = lambda x, y, d, a: c1 if int((a + math.pi) / (2 * math.pi / n)) % 2 else c2
    elif style == 'waves':
        col = lambda x, y, d, a: c1 if ((y + round(1.2 * math.sin(x * 0.8))) // 3) % 2 else c2
    elif style == 'swirl':
        col = lambda x, y, d, a: c1 if int(d * 0.9 + a * 1.6) % 2 else c2
    elif style == 'rings':
        col = lambda x, y, d, a: c1 if int(d / 2.2) % 2 else c2
    elif style == 'strata':
        col = lambda x, y, d, a: c[(y // 3) % (len(c) - (1 if tier == 'primordial' else 0))]
    elif style == 'burst':
        bands = c[:-1] if tier == 'primordial' else c
        col = lambda x, y, d, a: bands[int((a + math.pi) / (2 * math.pi / len(bands)))] if d > 4 else '#fff6e0'
    elif style == 'check':
        col = lambda x, y, d, a: c1 if (x // 3 + y // 3) % 2 else c2
    elif style == 'grad':
        col = lambda x, y, d, a: c1 if y < 9 else c3 if y < 15 or (y < 17 and (x + y) % 2) else c2
    else:  # 'plain': 안쪽 · 바깥 두 빛
        col = lambda x, y, d, a: c1 if d < 7.5 or (d < 9 and (x + y) % 2) else c2
    if style == 'diamond':
        inside = lambda x, y, d, a: abs(x + 0.5 - 12) + abs(y + 0.5 - 12) < 12.5
        col = lambda x, y, d, a: c1 if abs(x + 0.5 - 12) + abs(y + 0.5 - 12) < 8 else c2
    if style == 'egg':
        inside = lambda x, y, d, a: ((x + 0.5 - 12) / 10) ** 2 + ((y + 0.5 - 13) / (11.5 if y > 12 else 12.5)) ** 2 < 1
        col = lambda x, y, d, a: c1 if y < 12 else c2
    m = field(g, inside, col, edge=edge, outline=ink)
    if tier == 'celestial':
        halo(g, m, c[2] if len(c) > 2 else '#fff3c0')
    return m


def dots(g, pts, c):
    for x, y in pts:
        put(g, x, y, c)


# ---------- 작물마다 이야기 ----------
# (이름, 설명, 바탕 스타일, 바탕 색, 뒤 도장, 앞 도장)
# 도장: (이름, x, y, 색 바꾸기, 좌우 뒤집기)

L = {}


def lore(crop, tier, name, desc, style, cols, back=(), front=(), dy=None):
    L.setdefault(crop, {})[tier] = dict(name=name, desc=desc, style=style, cols=cols, back=back, front=front, dy=dy)


# ===== 신화 =====
lore('potato', 'mythic', '이그드라실 감자', '세계수 이그드라실의 뿌리 아래에서 난쟁이들이 캐낸 감자. 아홉 세계의 흙 맛이 난다.', 'strata', ['#3d5a2a', '#2e4420', '#4a6a30'],
     back=[('rune', 1, 8, {'g': '#9ee07a', 's': '#5a7a44'}), ('rune', 19, 8, {'g': '#9ee07a', 's': '#5a7a44'}), ('leaf', 10, 0, {'g': '#7ac04a'})])
lore('wheat', 'mythic', '데메테르의 황금 밀', '대지의 여신 데메테르가 올림포스에서 처음 뿌린 밀. 한 알로 한 해 흉년을 막는다.', 'plain', ['#f4ecd8', '#cfc4a6'],
     back=[('leaf', 1, 9, {'g': '#6aa84a'}), ('leaf', 1, 13, {'g': '#6aa84a'}), ('leaf', 20, 9, {'g': '#6aa84a'}), ('leaf', 20, 13, {'g': '#6aa84a'})], front=[('crown', 9, 19, {'y': '#ffd23a', 'r': '#e8961e'})])
lore('turnip', 'mythic', '용왕의 불로 순무', '바다 깊은 용궁 정원에서 용왕이 천 년마다 하나씩 거두는 순무. 먹으면 늙지 않는다고 한다.', 'waves', ['#2a5a9a', '#1f4478'],
     back=[('coral', 1, 15, {'r': '#ff6a7a'}), ('coral', 18, 15, {'r': '#ff8a5a'}), ('bubble', 3, 3), ('bubble', 19, 4)], front=[('pearl', 17, 18, {'p': '#ffd6ec'})])
lore('carrot', 'mythic', '묠니르 당근', '천둥의 신 토르가 망치 대신 휘둘렀다는 당근. 쥐면 손끝이 찌릿하다.', 'swirl', ['#3a3a5a', '#4a4a72'],
     back=[('bolt', 1, 3, {'y': '#ffe14a'}), ('bolt', 19, 14, {'y': '#ffe14a'})], front=[('hammer', 17, 17, {'s': '#8a5a3a'})])
lore('pumpkin', 'mythic', '삼하인 도깨비불 호박', '켈트의 삼하인 밤, 저승 문이 열릴 때 초록 도깨비불이 깃든 호박.', 'plain', ['#2c3a2a', '#1c261c'],
     back=[('flame', 0, 3, {'f': '#5aff8a', 'o': '#2ad06a', 'y': '#d8ffd0'}), ('flame', 19, 2, {'f': '#5aff8a', 'o': '#2ad06a', 'y': '#d8ffd0'}), ('flame', 18, 16, {'f': '#5aff8a', 'o': '#2ad06a', 'y': '#d8ffd0'})])
lore('strawberry', 'mythic', '프레이야의 사랑 딸기', '사랑의 여신 프레이야가 고양이 수레를 타고 다니며 나눠 준 딸기. 고백이 꼭 이루어진다.', 'check', ['#ffc2d4', '#ffa8c0'],
     back=[('heart', 0, 2, {'r': '#ff5a7a'}), ('heart', 19, 17, {'r': '#ff5a7a'}), ('feather', 19, 1, {'r': '#ffffff', 'y': '#e0e0f0', 'g': '#c0c0d8'})])
lore('corn', 'mythic', '케찰코아틀 옥수수', '깃털 뱀신 케찰코아틀이 개미로 변해 산속에서 훔쳐 온 첫 옥수수. 아즈텍 사람들의 양식이 되었다.', 'rings', ['#2aa89a', '#1f7a70'],
     back=[('feather', 0, 1, {'r': '#ff5a3a', 'y': '#ffd23a', 'g': '#3ad07a'}), ('feather', 18, 1, {'r': '#ff5a3a', 'y': '#ffd23a', 'g': '#3ad07a'}, True)], front=[('serpent', 3, 21, {'g': '#3ad07a'}), ('serpent', 15, 21, {'g': '#3ad07a'})])
lore('tomato', 'mythic', '라의 태양 토마토', '태양신 라의 배가 하늘을 건널 때 뱃머리에 걸려 있던 토마토. 사막의 햇빛을 품었다.', 'rays', ['#ffc84a', '#f0a030'],
     back=[('eye', 0, 2, {'b': '#2a5ad8'}), ('scarab', 19, 17, {'b': '#2a7ad8'})])
lore('eggplant', 'mythic', '츠쿠요미의 달빛 가지', '밤의 신 츠쿠요미가 달의 궁전에서 기른 가지. 보름달 밤에만 껍질이 빛난다.', 'plain', ['#2a2a5a', '#1c1c40'],
     back=[('crescent', 1, 2, {'y': '#ffe8a0'}), ('star4', 19, 3), ('star4', 20, 18), ('star4', 2, 18)])
lore('sweetpotato', 'mythic', '삼족오 고구마', '해 속에 사는 세 발 까마귀 삼족오가 땅에 떨어뜨린 고구마. 먹으면 몸이 해처럼 따뜻해진다.', 'plain', ['#ff7a3a', '#e0502a'],
     back=[('magpie', 1, 2, {'w': '#3a2a2a'}), ('sun', 18, 1, {'y': '#ffe14a', 'o': '#ff9a2a'})])
lore('watermelon', 'mythic', '비슈누의 연꽃 수박', '비슈누가 잠든 우유 바다에서 연꽃과 함께 떠오른 수박. 한 입이면 천 년 잠도 깬다.', 'plain', ['#f4e8ff', '#d8c4f0'],
     back=[('lotus', 0, 1, {'p': '#ff8ac0'}), ('lotus', 19, 1, {'p': '#ff8ac0'})], front=[('lotus', 2, 19, {'p': '#ff6aa8'}), ('lotus', 17, 19, {'p': '#ff6aa8'})])
lore('grape', 'mythic', '디오니소스 포도', '술과 축제의 신 디오니소스의 잔에서 넘쳐흐른 포도. 한 송이로 마을 잔치가 열린다.', 'swirl', ['#6a3a8a', '#4a2a6a'],
     back=[('leaf', 0, 2, {'g': '#7ac04a'}), ('leaf', 21, 2, {'g': '#7ac04a'}), ('leaf', 0, 19, {'g': '#5aa03a'}), ('leaf', 21, 19, {'g': '#5aa03a'})], front=[('crown', 9, 19, {'y': '#9ad04a', 'r': '#6a3a8a'})])
lore('melon', 'mythic', '이슈타르 별 멜론', '바빌론의 여신 이슈타르가 공중정원 가장 높은 곳에 키운 멜론. 여덟 갈래 별빛이 새겨졌다.', 'plain', ['#2a4a9a', '#1f3478'],
     back=[('star8', 0, 0, {'y': '#ffd23a'}), ('star8', 19, 18, {'y': '#ffd23a'}), ('star4', 20, 3), ('star4', 2, 19)])
lore('ginseng', 'mythic', '산신령 불로초 인삼', '백두산 산신령이 호랑이를 시켜 지키던 인삼. 백 년에 한 번 뿌리가 사람처럼 걷는다.', 'split', ['#cfe4ec', '#5a7a5a', '#8aaa8a'],
     back=[('cloud', 0, 3), ('cloud', 18, 5)], front=[('tiger', 1, 18, {'o': '#ff9a2a'}), ('tiger', 20, 18, {'o': '#ff9a2a'})])
lore('chili', 'mythic', '펠레의 화산 고추', '하와이 불의 여신 펠레가 화산 속에 숨겨 둔 고추. 한 입에 용암처럼 뜨겁다.', 'grad', ['#3a1a1a', '#ff5a1a', '#a82a1a'],
     back=[('flame', 0, 12, {'f': '#ff5a1a', 'o': '#ffa02a', 'y': '#ffe14a'}), ('flame', 19, 12, {'f': '#ff5a1a', 'o': '#ffa02a', 'y': '#ffe14a'}), ('drop', 2, 2, {'b': '#ff7a2a'}), ('drop', 19, 3, {'b': '#ff7a2a'})])
lore('pineapple', 'mythic', '인티의 황금 파인애플', '잉카의 태양신 인티가 황금 신전에 바친 파인애플. 잎이 햇살처럼 뻗는다.', 'diamond', ['#ffd23a', '#c88a1a'],
     back=[('sun', 0, 0, {'y': '#ffe14a', 'o': '#ff9a2a'}), ('sun', 19, 0, {'y': '#ffe14a', 'o': '#ff9a2a'})])
lore('dragonfruit', 'mythic', '청룡 여의주 용과', '동쪽을 지키는 청룡이 여의주 대신 물고 다닌 용과. 비를 부른다.', 'swirl', ['#2a8a7a', '#1f6a5a'],
     back=[('cloud', 0, 2, {'b': '#a8d8d0'}), ('serpent', 17, 2, {'g': '#3ad0a8'}), ('serpent', 0, 20, {'g': '#3ad0a8'})], front=[('pearl', 17, 17, {'p': '#8af0ff'})])
lore('saffron', 'mythic', '시무르그 깃털 사프란', '페르시아의 신조 시무르그가 둥지에 깔았던 사프란. 꽃잎마다 깃털 무늬가 있다.', 'rays', ['#8a3ad8', '#ff8a3a', '#ffffff', 10],
     back=[('feather', 0, 0, {'r': '#ff5a8a', 'y': '#ffd23a', 'g': '#3ac0d0'}), ('feather', 18, 0, {'r': '#ff5a8a', 'y': '#ffd23a', 'g': '#3ac0d0'}, True)])
lore('cherry', 'mythic', '사쿠야 벚꽃 체리', '꽃의 여신 코노하나사쿠야가 후지산 기슭에 처음 피운 벚나무의 체리.', 'plain', ['#ffe4ec', '#ffc8d8'],
     back=[('petal', 1, 2, {'p': '#ff9ab8'}), ('petal', 19, 1, {'p': '#ff9ab8'}), ('petal', 20, 18, {'p': '#ff9ab8'}), ('petal', 2, 19, {'p': '#ff9ab8'}), ('petal', 11, 0, {'p': '#ffb8cc'})])
lore('peach', 'mythic', '서왕모의 반도', '곤륜산 서왕모의 정원에서 삼천 년에 한 번 열리는 복숭아. 손오공도 몰래 훔쳐 먹었다.', 'plain', ['#ffd8e0', '#f0a8b8'],
     back=[('cloud', 0, 17, {'b': '#ffb8c8'}), ('cloud', 18, 17, {'b': '#ffb8c8'}), ('leaf', 2, 2, {'g': '#6ab04a'}), ('leaf', 19, 2, {'g': '#6ab04a'})])
lore('apple', 'mythic', '이둔의 황금 사과', '북유럽 여신 이둔이 바구니에 담아 신들에게 나눠 준 사과. 신들이 늙지 않는 비밀이다.', 'check', ['#e8c84a', '#d0a83a'],
     back=[('wolf', 1, 2), ('rune', 19, 2, {'g': '#ffe14a', 's': '#a87a1a'})])
lore('mandarin', 'mythic', '설문대할망 귤', '치마폭으로 흙을 날라 제주를 만든 설문대할망이 한라산에 심은 귤나무의 첫 열매.', 'split', ['#9ad0f0', '#4a4a4a', '#6a6a6a'],
     back=[('cloud', 0, 2), ('hareubang', 1, 15, {'s': '#8a8a8a'}), ('hareubang', 19, 15, {'s': '#8a8a8a'})])
lore('apricot', 'mythic', '동봉의 행림 살구', '신선 의원 동봉이 병을 고쳐 주고 받은 살구나무가 숲이 되었다. 그 숲의 첫 살구.', 'plain', ['#dff0c8', '#b8d8a0'],
     back=[('leaf', 0, 3, {'g': '#5a9a3a'}), ('leaf', 21, 3, {'g': '#5a9a3a'}), ('drop', 1, 17, {'b': '#6ac0a8'}), ('drop', 20, 17, {'b': '#6ac0a8'})])
lore('plum', 'mythic', '텐진의 날아온 자두', '학문의 신 텐진을 그리워해 하룻밤에 수도까지 날아왔다는 나무에 열린 자두.', 'swirl', ['#e8d8f8', '#c8b0e8'],
     back=[('tornado', 0, 2), ('petal', 20, 2, {'p': '#ff8ac0'}), ('petal', 18, 18, {'p': '#ff8ac0'}), ('petal', 2, 19, {'p': '#ff8ac0'})])
lore('pear', 'mythic', '아발론의 배', '아서왕이 잠든 안개의 섬 아발론에 열리는 배. 먹으면 상처가 씻은 듯 낫는다.', 'grad', ['#c8d8e0', '#8aa8b8', '#a8c0cc'],
     back=[('sword', 20, 2), ('cloud', 0, 16), ('cloud', 18, 18)])
lore('persimmon', 'mythic', '호랑이도 무서워한 곶감', '우는 아이도 곶감 소리에 뚝 그쳐, 호랑이가 세상에서 제일 무서운 줄 안 바로 그 감.', 'plain', ['#ffe0b0', '#f0c080'],
     back=[('tiger', 1, 2, {'o': '#ff8a1a'}), ('tiger', 20, 2, {'o': '#ff8a1a'}), ('tiger', 1, 19, {'o': '#ff8a1a'}), ('tiger', 20, 19, {'o': '#ff8a1a'})])
lore('lemon', 'mythic', '헤스페리데스 레몬', '세상 서쪽 끝, 님프 헤스페리데스가 용과 함께 지키는 정원의 레몬. 헤라클레스도 탐냈다.', 'plain', ['#fff4c0', '#e8d890'],
     back=[('serpent', 0, 1, {'g': '#3ab06a'}), ('serpent', 18, 1, {'g': '#3ab06a'}), ('leaf', 0, 19, {'g': '#4a9a3a'}), ('leaf', 21, 19, {'g': '#4a9a3a'})])

# ===== 천계 =====
C_W = {'w': '#ffffff', 'b': '#b8d4f0'}
lore('potato', 'celestial', '옥토끼 절구 감자', '달에 사는 옥토끼가 절구에 찧어 떡을 만들다 남긴 감자. 포슬포슬 달빛 맛.', 'plain', ['#fff8d8', '#f0e0a0', '#fff3c0'],
     back=[('ears', 1, 1, {'p': '#ffb8cc'}), ('crescent', 19, 1, {'y': '#ffd23a'})])
lore('wheat', 'celestial', '견우의 은하 밀', '은하수 건너 견우가 소를 몰아 천상 밭에 심은 밀. 칠석날에만 이삭이 팬다.', 'plain', ['#2a3a7a', '#1f2a5a', '#c9d0ff'],
     back=[('star4', 1, 2), ('star4', 20, 4), ('star4', 3, 18), ('star4', 19, 19)], front=[('wave', 0, 21, {'b': '#c9d0ff'}), ('wave', 18, 21, {'b': '#c9d0ff'})])
lore('turnip', 'celestial', '구름고래 등 순무', '하늘을 헤엄치는 구름고래 등 위 작은 텃밭에서 자란 순무. 비 냄새가 난다.', 'plain', ['#d8ecff', '#a8d0f8', '#e8f4ff'],
     back=[('cloud', 0, 16, C_W), ('cloud', 18, 16, C_W), ('drop', 2, 3, {'b': '#7ab0f0'}), ('drop', 19, 2, {'b': '#7ab0f0'})])
lore('carrot', 'celestial', '천마의 날개 당근', '하늘을 나는 천마가 가장 좋아하는 간식. 먹으면 발굽에 날개가 돋는다.', 'plain', ['#fff3d8', '#ffe0a8', '#fff3c0'],
     back=[('wingL', 0, 7, C_W), ('wingR', 18, 7, C_W)])
lore('pumpkin', 'celestial', '별지기의 등불 호박', '밤마다 별을 하나씩 켜는 별지기가 들고 다니는 등불 호박.', 'plain', ['#1f2a5a', '#2a3a7a', '#ffe8a0'],
     back=[('lantern', 1, 1, {'y': '#ffe14a', 'o': '#ff9a2a'}), ('lantern', 20, 1, {'y': '#ffe14a', 'o': '#ff9a2a'}), ('star4', 2, 19), ('star4', 19, 19)])
lore('strawberry', 'celestial', '케루빔 화살 딸기', '아기 천사 케루빔이 사랑의 화살 끝에 꽂아 쏘는 딸기.', 'plain', ['#fff0f4', '#ffd0dc', '#fff3c0'],
     back=[('wingL', 0, 4, C_W), ('wingR', 18, 4, C_W)], front=[('arrow', 0, 19, {'k': '#c89a5a', 'y': '#ff5a7a'}), ('heart', 18, 18, {'r': '#ff5a7a'})])
lore('corn', 'celestial', '뇌공의 천둥 옥수수', '구름 위 북을 치는 뇌공이 북 장단에 맞춰 튀긴 옥수수. 알마다 작은 번개가 산다.', 'plain', ['#c8d0e0', '#98a4c0', '#eef2ff'],
     back=[('drum', 0, 1), ('drum', 19, 1), ('bolt', 2, 17, {'y': '#ffe14a'}), ('bolt', 19, 17, {'y': '#ffe14a'})])
lore('tomato', 'celestial', '봉황이 쪼은 토마토', '오동나무에만 앉는 봉황이 딱 한 번 쪼아 먹은 토마토. 쪼은 자리에 불꽃 무늬가 남았다.', 'rays', ['#ffe8a0', '#ffd070', '#fff3c0'],
     back=[('feather', 0, 1, {'r': '#ff3a3a', 'y': '#ffd23a', 'g': '#3a9ad0'}), ('feather', 18, 1, {'r': '#ff3a3a', 'y': '#ffd23a', 'g': '#3a9ad0'}, True), ('feather', 0, 17, {'r': '#ff8a3a', 'y': '#ffd23a', 'g': '#3ad07a'}), ('feather', 18, 17, {'r': '#ff8a3a', 'y': '#ffd23a', 'g': '#3ad07a'}, True)])
lore('eggplant', 'celestial', '직녀 베틀 가지', '직녀가 별빛 실로 비단을 짜다 베틀 옆에 둔 가지. 오작교 까치들이 지킨다.', 'plain', ['#3a2a6a', '#2a1f50', '#d8c0ff'],
     back=[('magpie', 0, 2), ('magpie', 19, 2), ('ribbon', 0, 18, {'p': '#ffc0e8'}), ('ribbon', 19, 18, {'p': '#ffc0e8'})])
lore('sweetpotato', 'celestial', '선녀 날개옷 고구마', '목욕하러 내려온 선녀가 날개옷에 싸서 가져간 고구마. 껍질이 비단처럼 부드럽다.', 'plain', ['#fff0f8', '#f8d0e8', '#fff3c0'],
     back=[('ribbon', 0, 2, {'p': '#8ad0ff'}), ('ribbon', 19, 2, {'p': '#ff9ad0'}, True), ('ribbon', 0, 18, {'p': '#ffd23a'}), ('ribbon', 19, 18, {'p': '#8ad0ff'}, True)])
lore('watermelon', 'celestial', '은하수 수박', '은하수를 한 바가지 떠서 키운 수박. 쪼개면 별이 쏟아진다.', 'swirl', ['#2a3a8a', '#4a5ab0', '#c9d0ff'],
     back=[('star4', 1, 1), ('star4', 20, 2), ('star4', 2, 19), ('star4', 19, 20), ('star4', 11, 0)])
lore('grape', 'celestial', '세라핌 여섯 날개 포도', '여섯 날개를 가진 세라핌이 날개 하나로 얼굴을, 하나로 포도를 가리고 지킨다.', 'plain', ['#fffbe0', '#f8ecb0', '#fff3c0'],
     back=[('wingL', 0, 1, C_W), ('wingR', 18, 1, C_W), ('wingL', 0, 10, C_W), ('wingR', 18, 10, C_W), ('halo', 8, 0, {'y': '#ffd23a'})])
lore('melon', 'celestial', '천상 종지기 멜론', '천국의 종을 치는 종지기가 종 대신 두드려 소리를 고른 멜론. 두드리면 맑게 운다.', 'plain', ['#f0f8e8', '#d0e8c0', '#fff3c0'],
     back=[('bell', 0, 1, {'y': '#ffd23a'}), ('bell', 20, 1, {'y': '#ffd23a'}), ('star4', 2, 19), ('star4', 19, 19)])
lore('ginseng', 'celestial', '옥황상제 약원 인삼', '옥황상제의 약원에서 선관들이 천 년을 달인 인삼. 옥빛 뿌리가 빛난다.', 'plain', ['#d8f4e4', '#a8dcc0', '#e8fff0'],
     back=[('crown', 9, 0, {'y': '#5ad0a0', 'r': '#ffd23a'}), ('cloud', 0, 17, C_W), ('cloud', 18, 17, C_W)])
lore('chili', 'celestial', '오로라 정령 고추', '북쪽 하늘 오로라 속에 사는 정령이 춤추다 떨군 고추. 색이 시시각각 바뀐다.', 'waves', ['#3ad0a0', '#8a5ad8', '#d8fff0'],
     back=[('star4', 1, 1), ('star4', 20, 20)])
lore('pineapple', 'celestial', '해님 오누이 파인애플', '동아줄 타고 하늘에 올라 해와 달이 된 오누이가 나눠 먹은 파인애플.', 'split', ['#ffe48a', '#2a3a7a', '#c9d0ff'],
     back=[('sun', 0, 0, {'y': '#ffd23a', 'o': '#ff9a2a'}), ('crescent', 19, 14, {'y': '#ffe8a0'})])
lore('dragonfruit', 'celestial', '천룡 구름 용과', '구름 사이를 날아다니는 하늘 용 천룡의 비늘이 떨어져 맺힌 용과.', 'plain', ['#e0f0ff', '#b0d4f0', '#ffffff'],
     back=[('cloud', 0, 2, C_W), ('cloud', 18, 4, C_W), ('serpent', 0, 20, {'g': '#ff6ab0'}), ('serpent', 17, 20, {'g': '#ff6ab0'})])
lore('saffron', 'celestial', '천사 성가대 사프란', '천사 성가대가 노래할 때만 꽃을 여는 사프란. 꽃술이 후광처럼 빛난다.', 'plain', ['#fffbe8', '#fff0b8', '#fff3c0'],
     back=[('halo', 8, 0, {'y': '#ffd23a'}), ('halo', 0, 10, {'y': '#ffe48a'}), ('halo', 16, 10, {'y': '#ffe48a'})])
lore('cherry', 'celestial', '쌍둥이 별 요정 체리', '쌍둥이자리의 별 요정 둘이 하나씩 달고 다니는 체리.', 'plain', ['#2a2a6a', '#1f1f50', '#ffe8a0'],
     back=[('star8', 0, 0, {'y': '#ffe14a'}), ('star8', 19, 0, {'y': '#8ad0ff'}), ('star4', 11, 20)])
lore('peach', 'celestial', '근두운 천도복숭아', '근두운을 타고 한 번에 십만 리를 나는 손오공이 천계 반도원에서 따 온 복숭아.', 'plain', ['#fff0e0', '#ffd8c0', '#fff3c0'],
     back=[('cloud', 0, 17, {'w': '#ffe48a', 'b': '#e8b84a'}), ('cloud', 18, 17, {'w': '#ffe48a', 'b': '#e8b84a'}), ('star4', 2, 2), ('star4', 20, 3)])
lore('apple', 'celestial', '대천사의 사과', '하늘 문을 지키는 대천사가 칼끝에 꽂아 들고 있는 사과. 거짓말을 하면 시어진다.', 'plain', ['#fffbe0', '#f8e8a8', '#fff3c0'],
     back=[('halo', 8, 0, {'y': '#ffd23a'}), ('wingL', 0, 6, C_W), ('wingR', 18, 6, C_W)], front=[('sword', 20, 18)])
lore('mandarin', 'celestial', '항아의 월궁 귤', '달나라 월궁에 홀로 사는 항아가 계수나무 옆에 키운 귤.', 'plain', ['#fff4d8', '#f0e0b0', '#fff3c0'],
     back=[('crescent', 1, 1, {'y': '#ffd23a'}), ('ribbon', 19, 2, {'p': '#ffb0d0'}, True), ('leaf', 20, 18, {'g': '#6ab04a'})])
lore('apricot', 'celestial', '칠성신 살구', '북두칠성을 다스리는 칠성신이 아이들 무병장수를 빌며 내려 주는 살구.', 'plain', ['#1f2a5a', '#2a3a7a', '#ffe8a0'],
     back=[('dipper', 0, 1, {'w': '#ffe14a'}), ('star4', 20, 18), ('star4', 2, 19)])
lore('plum', 'celestial', '바람 정령 자두', '하늘 끝에서 바람을 부는 정령이 볼을 부풀릴 때마다 한 알씩 흔들려 떨어지는 자두.', 'swirl', ['#eef8ff', '#c8e4f8', '#ffffff'],
     back=[('tornado', 0, 1), ('tornado', 20, 17)])
lore('pear', 'celestial', '선학의 배', '신선을 태우고 구름 위를 나는 흰 학이 부리에 물고 온 배.', 'plain', ['#eef4f8', '#d0dce8', '#ffffff'],
     back=[('crane', 0, 2), ('crane', 19, 17), ('cloud', 17, 2, C_W)])
lore('persimmon', 'celestial', '오작교 까치밥 감', '칠석날 오작교를 놓는 까치들 몫으로 남겨 둔 까치밥 감.', 'plain', ['#2a3a7a', '#1f2a5a', '#ffe8a0'],
     back=[('magpie', 0, 1), ('magpie', 19, 1), ('magpie', 0, 19), ('magpie', 19, 19)])
lore('lemon', 'celestial', '별똥별 배달 레몬', '소원을 배달하는 별똥별 우체부가 가방에 넣어 다니는 레몬. 한 입에 소원이 또렷해진다.', 'plain', ['#2a2a5a', '#1c1c40', '#fff3c0'],
     back=[('meteor', 0, 0, {'o': '#ffd23a', 'y': '#ffffff'}), ('meteor', 19, 17, {'o': '#ffd23a', 'y': '#ffffff'})])

# ===== 태초 =====
lore('potato', 'primordial', '첫 흙 감자', '세상에 처음 생긴 흙이 식어 굳으며 뭉쳐진 감자. 모든 땅속 작물의 할아버지다.', 'strata', ['#8a5a3a', '#6a4028', '#a8744a', '#c89a6a', '#3a2418'],
     back=[('seed', 2, 3, {'y': '#c89a6a', 'o': '#6a4028'}), ('seed', 19, 18, {'y': '#c89a6a', 'o': '#6a4028'})])
lore('wheat', 'primordial', '첫 햇살 밀', '첫 해가 떠 처음으로 땅에 닿은 햇살 한 줄기가 그대로 이삭이 되었다.', 'split', ['#ffb06a', '#5a3a1a', '#ffe14a', '#3a2418'],
     back=[('sun', 9, 9, {'y': '#ffe14a', 'o': '#ff9a2a'})])
lore('turnip', 'primordial', '태초 바다 거품 순무', '아무것도 없던 태초의 바다에서 처음 일어난 거품 하나가 굳어 생긴 순무.', 'waves', ['#1f3a6a', '#2a5a9a', '#4a8ad8', '#0f1f3a'],
     back=[('bubble', 2, 2), ('bubble', 19, 3), ('bubble', 3, 18), ('bubble', 18, 19)])
lore('carrot', 'primordial', '첫 번개 당근', '세상에 처음 친 번개가 땅에 꽂힌 자리에서 솟아난 당근. 지금도 끝이 뾰족하다.', 'plain', ['#4a3a6a', '#2a2040', '#1a1428'],
     back=[('bolt', 1, 0, {'y': '#ffe14a'}), ('bolt', 19, 1, {'y': '#ffe14a'}), ('crack', 1, 18, {'k': '#ffe14a'}), ('crack', 18, 18, {'k': '#ffe14a'})])
lore('pumpkin', 'primordial', '세계알 호박', '우주가 담긴 세계알이 처음 깨질 때, 껍질 한 조각이 둥글게 말려 호박이 되었다.', 'egg', ['#fff6e0', '#f0e0c0', '#a89878'],
     back=[('crack', 3, 2), ('crack', 16, 3)])
lore('strawberry', 'primordial', '첫 심장 딸기', '세상에 처음 생긴 생명의 첫 심장 박동이 맺힌 딸기. 가만히 쥐면 두근거린다.', 'rings', ['#ff5a7a', '#c22848', '#6a1020'],
     back=[('heart', 0, 1, {'r': '#ffb0c0'}), ('heart', 19, 18, {'r': '#ffb0c0'})])
lore('corn', 'primordial', '반고의 이빨 옥수수', '하늘과 땅을 갈라 놓은 거인 반고가 쓰러진 뒤, 그 이빨이 알알이 옥수수가 되었다.', 'split', ['#8aa8d8', '#6a5a3a', '#c8b8a0', '#3a2a18'],
     back=[('tooth', 2, 3), ('tooth', 19, 3), ('tooth', 2, 17), ('tooth', 19, 17)])
lore('tomato', 'primordial', '첫 불씨 토마토', '태양이 처음 타오를 때 튀어나온 불씨 한 점이 식어 붉은 토마토가 되었다.', 'rings', ['#ffb03a', '#ff5a1a', '#a82a1a'],
     back=[('flame', 0, 1, {'f': '#ff5a1a', 'o': '#ffa02a', 'y': '#ffe14a'}), ('flame', 19, 17, {'f': '#ff5a1a', 'o': '#ffa02a', 'y': '#ffe14a'})])
lore('eggplant', 'primordial', '첫 밤 가지', '빛도 없던 첫 밤, 어둠이 너무 짙어 한 덩이로 뭉친 것이 가지가 되었다. 첫 별 하나가 꼭지에 붙었다.', 'plain', ['#1a1a2a', '#0a0a14', '#000000'],
     back=[('star8', 18, 0, {'y': '#ffffff'})])
lore('sweetpotato', 'primordial', '식은 용암 고구마', '땅속 깊은 곳 붉은 용암이 처음 식으며 굳은 덩어리. 그래서 속이 아직도 따끈하다.', 'grad', ['#3a1a10', '#ff5a1a', '#a82a1a', '#1a0a08'],
     back=[('crack', 2, 3, {'k': '#ff8a2a'}), ('crack', 17, 4, {'k': '#ff8a2a'}), ('drop', 2, 18, {'b': '#ff7a2a'})])
lore('watermelon', 'primordial', '빅뱅 수박', '모든 것이 한 점에서 터져 나온 그 순간, 가장 먼저 흩어진 조각. 줄무늬는 그때의 빛줄기다.', 'burst', ['#ff5a5a', '#ffb03a', '#ffe14a', '#5ad07a', '#4a8ad8', '#8a5ad8', '#1a1a2a'],
     back=[])
lore('grape', 'primordial', '첫 별무리 포도', '첫 별들이 생겨나 포도송이처럼 한데 뭉친 별무리가 땅에 떨어져 열매가 되었다.', 'plain', ['#2a1f50', '#1a1438', '#0a0818'],
     back=[('star4', 1, 1), ('star4', 4, 4), ('star4', 19, 2), ('star4', 20, 19), ('star4', 2, 19), ('star4', 17, 20)])
lore('melon', 'primordial', '혜성 멜론', '아주 먼 곳에서 혜성 꼬리에 실려 처음 이 땅에 떨어진 씨앗. 껍질 그물무늬는 그때 탄 자국이다.', 'plain', ['#2a2a4a', '#1a1a30', '#0a0a18'],
     back=[('meteor', 0, 0, {'o': '#ffa02a', 'y': '#ffe14a'}), ('meteor', 3, 3, {'o': '#ff5a1a', 'y': '#ffa02a'}), ('star4', 20, 19)])
lore('ginseng', 'primordial', '모든 뿌리의 시작 인삼', '세상 모든 풀과 나무의 뿌리는 이 인삼 한 뿌리에서 갈라져 나갔다.', 'plain', ['#5a4028', '#3a2818', '#1a1008'],
     back=[('crack', 0, 0, {'k': '#c8a070'}), ('crack', 19, 0, {'k': '#c8a070'}), ('crack', 0, 19, {'k': '#c8a070'}), ('crack', 19, 19, {'k': '#c8a070'})])
lore('chili', 'primordial', '첫 화산 고추', '땅이 처음 숨을 토해 낸 첫 화산의 불덩이. 그래서 세상에서 제일 맵다.', 'split', ['#5a3a3a', '#3a2a2a', '#ff5a1a', '#1a0a08'],
     back=[('flame', 9, 0, {'f': '#ff5a1a', 'o': '#ffa02a', 'y': '#ffe14a'}), ('drop', 1, 4, {'b': '#ff7a2a'}), ('drop', 20, 4, {'b': '#ff7a2a'})])
lore('pineapple', 'primordial', '첫 수정 파인애플', '땅속 첫 동굴에서 처음 자라난 수정이 빛을 먹고 파인애플이 되었다. 비늘마다 결정이 있다.', 'diamond', ['#a8f0ff', '#4ab0d8', '#1a5a7a'],
     back=[('gem', 1, 1, {'c': '#8ae0ff'}), ('gem', 19, 1, {'c': '#8ae0ff'}), ('gem', 1, 19, {'c': '#8ae0ff'}), ('gem', 19, 19, {'c': '#8ae0ff'})])
lore('dragonfruit', 'primordial', '첫 용의 알 용과', '세상 첫 용이 낳은 알. 끝내 깨어나지 않고 열매가 되어, 비늘이 그대로 남았다.', 'egg', ['#ff6ab0', '#c2408a', '#5a1a40'],
     back=[('crack', 4, 3, {'k': '#ffe14a'}), ('crack', 15, 4, {'k': '#ffe14a'})])
lore('saffron', 'primordial', '첫 꽃 사프란', '세상에 처음 핀 꽃. 그때까지 세상에는 색이 없었는데, 이 꽃이 피며 모든 색이 생겼다.', 'burst', ['#ff5a8a', '#ffb03a', '#ffe14a', '#5ad07a', '#4ac0d8', '#8a5ad8', '#3a2418'],
     back=[])
lore('cherry', 'primordial', '첫 봄바람 체리', '겨울만 있던 세상에 처음 분 봄바람이 꽃잎 두 장을 동그랗게 말아 체리가 되었다.', 'swirl', ['#ffe4ec', '#ffb8cc', '#a84a6a'],
     back=[('petal', 1, 1, {'p': '#ff8ab0'}), ('petal', 20, 2, {'p': '#ff8ab0'}), ('petal', 2, 20, {'p': '#ff8ab0'}), ('petal', 19, 19, {'p': '#ff8ab0'})])
lore('peach', 'primordial', '혼돈의 복숭아', '하늘과 땅이 나뉘기 전, 뒤섞인 혼돈 속에서 처음 단단해진 한 점. 그래서 한가운데 골이 있다.', 'swirl', ['#1a1a2a', '#fff6e0', '#4a3a3a'],
     back=[])
lore('apple', 'primordial', '첫 씨앗 사과', '이 세상 모든 씨앗의 첫 씨앗. 반으로 자르면 씨가 은하처럼 돌고 있다.', 'swirl', ['#3a1a2a', '#6a2a3a', '#1a0a10'],
     back=[('seed', 2, 2, {'y': '#ffe14a', 'o': '#c89a3a'}), ('seed', 19, 2, {'y': '#ffe14a', 'o': '#c89a3a'}), ('seed', 2, 19, {'y': '#ffe14a', 'o': '#c89a3a'}), ('seed', 19, 19, {'y': '#ffe14a', 'o': '#c89a3a'})])
lore('mandarin', 'primordial', '첫 해돋이 귤', '세상 첫 아침, 바다 위로 떠오른 첫 해의 한 조각이 떨어져 나와 귤이 되었다.', 'split', ['#ffb06a', '#2a5a9a', '#ffe14a', '#1a2a4a'],
     back=[('wave', 0, 15, {'b': '#8ad0ff'}), ('wave', 18, 17, {'b': '#8ad0ff'})])
lore('apricot', 'primordial', '첫 빗방울 살구', '메마른 땅에 처음 떨어진 빗방울이 그대로 굳어 살구가 되었다. 둥근 물결무늬가 남았다.', 'rings', ['#8ac0e8', '#5a9ad0', '#2a4a6a'],
     back=[('drop', 2, 1, {'b': '#d8f0ff'}), ('drop', 19, 2, {'b': '#d8f0ff'})])
lore('plum', 'primordial', '첫 해빙 자두', '온 세상을 덮었던 첫 얼음이 녹을 때, 가장 먼저 녹은 물방울이 맺힌 자두.', 'plain', ['#d8f0ff', '#a8d4f0', '#4a7aa8'],
     back=[('flake', 1, 1), ('flake', 20, 1), ('crack', 1, 18, {'k': '#4a7aa8'}), ('crack', 18, 18, {'k': '#4a7aa8'})])
lore('pear', 'primordial', '첫 달 조각 배', '첫 달이 생겨날 때 떨어져 나온 작은 조각. 그래서 배는 달처럼 희고 시원하다.', 'plain', ['#2a2a4a', '#1a1a30', '#0a0a18'],
     back=[('crescent', 18, 1, {'y': '#fff4c0'}), ('star4', 2, 2), ('star4', 3, 19)])
lore('persimmon', 'primordial', '첫 노을 감', '세상 첫 저녁, 하늘을 물들인 첫 노을빛이 한 방울 뚝 떨어져 감이 되었다.', 'grad', ['#ffb06a', '#8a3a5a', '#ff7a3a', '#3a1a2a'],
     back=[('sun', 9, 16, {'y': '#ffe14a', 'o': '#ff7a3a'})])
lore('lemon', 'primordial', '첫 빛 레몬', '"빛이 있으라" 했을 때 어둠을 뚫고 나온 첫 빛줄기. 그래서 레몬은 그렇게 노랗다.', 'rays', ['#1a1a2a', '#fff4a0', '#ffe14a', 8],
     back=[])

import colorsys

FACE = {(0x3a, 0x1e, 0x26), (0xf7, 0x8f, 0xa4)}
C_W = {'w': '#ffffff', 'b': '#b8d4f0'}

# ---------- 작물 몸을 컨셉에 맞게 다시 칠하기 ----------
# body: 그림자 · 바탕 · 밝음 · 빛 4단계. pat: (무늬, 색…). leaf: 잎 3단계 (None 이면 잎도 body 로).
# ink: 테두리. glow: 둘레 빛. acc: 붙이는 장식 [(도장, 'top' | 'tr' | 'bl' | 'sides', 색)].
SK = {}


def sk(crop, tier, body, pat, leaf, ink, glow, acc=()):
    SK[(crop, tier)] = dict(body=body, pat=pat, leaf=leaf, ink=ink, glow=glow, acc=acc)


F = lambda f, o, y: {'f': f, 'o': o, 'y': y}
SUN = {'y': '#ffe14a', 'o': '#ff9a2a'}

# 신화
sk('potato', 'mythic', ['#4a3a22', '#6a5a32', '#8a7a4a', '#b0a070'], ('runes', '#9ef07a'), ['#2a6a2a', '#3a9a3a', '#6ad05a'], '#2a2010', '#9ef07a', [('leaf', 'tr', {'g': '#6ad05a'})])
sk('wheat', 'mythic', ['#a8741a', '#e0a82a', '#ffd24a', '#fff0a0'], ('band', '#ffffff'), None, '#6a3a10', '#ffe48a', [('crown', 'top', {'y': '#9ad04a', 'r': '#ffd23a'})])
sk('turnip', 'mythic', ['#3a8aa8', '#6ac8d8', '#b0f0f0', '#ffffff'], ('scales', '#2a6a98'), ['#c83a5a', '#ff6a7a', '#ffb0b8'], '#1a3a5a', '#8af0ff', [('pearl', 'bl', {'p': '#ffd6ec'}), ('bubble', 'tr', None)])
sk('carrot', 'mythic', ['#3a4a6a', '#5a6a9a', '#8a9ac8', '#d0d8ff'], ('veins', '#ffe14a'), ['#2a4a8a', '#3a6ad0', '#8ab0ff'], '#1a2038', '#ffe14a', [('bolt', 'tr', {'y': '#ffe14a'}), ('hammer', 'bl', {'s': '#8a5a3a'})])
sk('pumpkin', 'mythic', ['#1a5a3a', '#2a9a5a', '#5ad08a', '#c8ffd8'], ('stripes_v', '#1a4a2a'), ['#2a2a2a', '#4a3a4a', '#6a5a6a'], '#0a2a18', '#5aff8a', [('flame', 'tr', F('#5aff8a', '#2ad06a', '#d8ffd0'))])
sk('strawberry', 'mythic', ['#c2405a', '#f07a90', '#ffb0c0', '#fff0f4'], ('dots', '#ffffff'), ['#c89a3a', '#e8c04a', '#fff0a0'], '#6a1a30', '#ffc0d0', [('feather', 'tr', {'r': '#ffffff', 'y': '#e0e0f0', 'g': '#c0c0d8'})])
sk('corn', 'mythic', ['#1a7a70', '#2aa89a', '#6ae0c8', '#d0fff0'], ('check', '#ffd23a'), ['#c2402a', '#ff7a3a', '#ffd23a'], '#0a3a34', '#3ad0a8', [('feather', 'tr', {'r': '#ff5a3a', 'y': '#ffd23a', 'g': '#3ad07a'})])
sk('tomato', 'mythic', ['#c2701a', '#f0a82a', '#ffd84a', '#fff4b0'], ('band', '#2a5ad8'), ['#2a5ad8', '#3a8ad8', '#8ac8ff'], '#6a3a10', '#ffe14a', [('eye', 'tr', {'b': '#2a5ad8'})])
sk('eggplant', 'mythic', ['#2a2a6a', '#4a4aa0', '#8a8ad8', '#e0e0ff'], ('stars', '#fff4c0'), ['#c8c8e0', '#e0e0f0', '#ffffff'], '#14143a', '#c9d0ff', [('crescent', 'tr', {'y': '#ffe8a0'})])
sk('sweetpotato', 'mythic', ['#a82a1a', '#e0502a', '#ff8a3a', '#ffd070'], ('rings', '#ffd23a'), ['#1a1a1a', '#3a2a2a', '#5a4a4a'], '#4a1008', '#ffa03a', [('sun', 'tr', SUN), ('magpie', 'bl', {'w': '#3a2a2a'})])
sk('watermelon', 'mythic', ['#8a4aa8', '#c87ad0', '#f0b0e8', '#fff0ff'], ('stripes_v', '#ffd23a'), ['#2a8a5a', '#3ac07a', '#8af0b0'], '#3a1a4a', '#ff8ac0', [('lotus', 'bl', {'p': '#ff8ac0'})])
sk('grape', 'mythic', ['#4a1030', '#8a2050', '#c04a7a', '#f0a0c0'], ('dots', '#ffd23a'), ['#3a7a2a', '#5aa03a', '#9ad04a'], '#2a0818', '#c04a7a', [('crown', 'top', {'y': '#9ad04a', 'r': '#6a3a8a'})])
sk('melon', 'mythic', ['#1a2a7a', '#2a4ab0', '#5a7ae0', '#a8c0ff'], ('net', '#ffd23a'), ['#c89a3a', '#e8c04a', '#fff0a0'], '#0a1440', '#ffd23a', [('star8', 'tr', {'y': '#ffd23a'})])
sk('ginseng', 'mythic', ['#8aa890', '#c8dcc8', '#eef8ee', '#ffffff'], ('marble', '#a8c8b0'), ['#c2402a', '#ff5a3a', '#ff9a7a'], '#3a4a3a', '#e8fff0', [('tiger', 'bl', {'o': '#ff9a2a'}), ('star4', 'tr', None)])
sk('chili', 'mythic', ['#2a1a1a', '#4a2a2a', '#6a3a3a', '#8a4a4a'], ('cracks', '#ff7a1a'), ['#ff5a1a', '#ffa02a', '#ffe14a'], '#1a0808', '#ff7a2a', [('flame', 'tr', F('#ff5a1a', '#ffa02a', '#ffe14a'))])
sk('pineapple', 'mythic', ['#a8701a', '#e0a82a', '#ffd84a', '#fff4b0'], ('check', '#ff9a2a'), ['#ff9a2a', '#ffd23a', '#fff4b0'], '#5a3008', '#ffe14a', [('sun', 'tr', SUN)])
sk('dragonfruit', 'mythic', ['#1a5a8a', '#2a8ac8', '#6ac0f0', '#d0f0ff'], ('scales', '#1a4a7a'), ['#1a8a6a', '#2ac09a', '#8af0d0'], '#0a2a44', '#8af0ff', [('pearl', 'bl', {'p': '#8af0ff'})])
sk('saffron', 'mythic', ['#1a5a7a', '#2a9ab0', '#6ad0d8', '#e0fff8'], ('dots', '#ff5a8a'), ['#8a3ad8', '#b06af0', '#e0c0ff'], '#0a2a3a', '#3ac0d0', [('feather', 'tr', {'r': '#ff5a8a', 'y': '#ffd23a', 'g': '#3ac0d0'})])
sk('cherry', 'mythic', ['#c2506a', '#f08aa0', '#ffc0d0', '#fff4f8'], ('dots', '#ffffff'), ['#c8507a', '#ff8ab0', '#ffd0e0'], '#6a2038', '#ffb8cc', [('petal', 'tr', {'p': '#ff9ab8'}), ('petal', 'bl', {'p': '#ff9ab8'})])
sk('peach', 'mythic', ['#d85a7a', '#ff9ab0', '#ffd0b0', '#fff4e0'], ('stripes_d', '#ffe8a0'), ['#3a8a3a', '#5ac05a', '#a8f08a'], '#6a2030', '#ffd0e0', [('star4', 'tr', None)])
sk('apple', 'mythic', ['#a8701a', '#e0b02a', '#ffe04a', '#fffbd0'], ('none',), ['#3a8a2a', '#5ac04a', '#a8f08a'], '#5a3008', '#ffe14a', [('star8', 'tr', {'y': '#ffffff'})])
sk('mandarin', 'mythic', ['#c2501a', '#f08a2a', '#ffb84a', '#ffe8a0'], ('dots', '#4a4a4a'), ['#2a5a2a', '#3a8a3a', '#7ac05a'], '#4a1a08', '#9ad0f0', [('hareubang', 'bl', {'s': '#8a8a8a'})])
sk('apricot', 'mythic', ['#a87a2a', '#e0b04a', '#f0d880', '#fffbe0'], ('dots', '#6ac0a8'), ['#2a7a5a', '#3ab08a', '#8af0c0'], '#4a3010', '#8af0c0', [('drop', 'tr', {'b': '#6ac0a8'})])
sk('plum', 'mythic', ['#5a2a7a', '#8a4ab0', '#c08ae0', '#f0d8ff'], ('dots', '#ff8ac0'), ['#ff6aa8', '#ff9ac8', '#ffd0e8'], '#2a1040', '#e8d8f8', [('petal', 'tr', {'p': '#ff8ac0'}), ('petal', 'bl', {'p': '#ff8ac0'})])
sk('pear', 'mythic', ['#6a8a7a', '#a0c0b0', '#d0e8dc', '#ffffff'], ('marble', '#8ab0c8'), ['#3a6a5a', '#5a9a80', '#a0d0c0'], '#2a3a34', '#c8d8e0', [('sword', 'tr', None)])
sk('persimmon', 'mythic', ['#8a3a1a', '#c2602a', '#e89a5a', '#fff4e0'], ('dots', '#ffffff'), ['#3a2a1a', '#5a4a2a', '#8a7a4a'], '#3a1808', '#ffb06a', [('tiger', 'tr', {'o': '#ff8a1a'})])
sk('lemon', 'mythic', ['#c2901a', '#f0c82a', '#fff06a', '#fffbd0'], ('dots', '#ffffff'), ['#2a7a3a', '#3ab05a', '#8af090'], '#5a4008', '#fff4a0', [('star4', 'tr', None)])
# 천계
sk('potato', 'celestial', ['#c8b880', '#f0e4b0', '#fffbe0', '#ffffff'], ('dots', '#e0d098'), ['#ffb8cc', '#ffd8e4', '#ffffff'], '#6a5a3a', '#fff3c0', [('ears', 'top', {'p': '#ffb8cc'})])
sk('wheat', 'celestial', ['#2a3a7a', '#4a5ab0', '#8a9ae0', '#d0d8ff'], ('stars', '#ffe14a'), None, '#14183a', '#c9d0ff', [('star4', 'tr', None)])
sk('turnip', 'celestial', ['#8ab0d8', '#c0dcf8', '#e8f4ff', '#ffffff'], ('waves', '#a8c8f0'), ['#4a8ad8', '#6ab0f0', '#b0d8ff'], '#2a4a6a', '#ffffff', [('drop', 'tr', {'b': '#7ab0f0'})])
sk('carrot', 'celestial', ['#c8a86a', '#f0dca0', '#fff8e0', '#ffffff'], ('stripes_h', '#ffd23a'), ['#c8d8f0', '#e8f0ff', '#ffffff'], '#6a5030', '#ffffff', [('wingL', 'sides', C_W)])
sk('pumpkin', 'celestial', ['#d8801a', '#ffb83a', '#ffe48a', '#fffbe0'], ('stripes_v', '#fff4c0'), ['#2a3a7a', '#4a5ab0', '#8a9ae0'], '#6a3a08', '#ffe8a0', [('star4', 'tr', None), ('star4', 'bl', None)])
sk('strawberry', 'celestial', ['#e07a9a', '#ffb0c8', '#ffd8e4', '#ffffff'], ('dots', '#ffffff'), ['#b8c8e8', '#e0e8ff', '#ffffff'], '#8a3a5a', '#ffffff', [('wingL', 'sides', C_W), ('arrow', 'bl', {'k': '#c89a5a', 'y': '#ff5a7a'})])
sk('corn', 'celestial', ['#6a7490', '#a0aac8', '#d8e0f8', '#ffffff'], ('veins', '#ffe14a'), ['#4a5a8a', '#6a7ab0', '#a8b8e8'], '#2a3048', '#eef2ff', [('bolt', 'tr', {'y': '#ffe14a'}), ('drum', 'bl', None)])
sk('tomato', 'celestial', ['#c2301a', '#ff5a2a', '#ffa03a', '#ffe48a'], ('stripes_d', '#ffd23a'), ['#3a9ad0', '#5ac0f0', '#a8e8ff'], '#5a1008', '#ffe8a0', [('feather', 'tr', {'r': '#ff3a3a', 'y': '#ffd23a', 'g': '#3a9ad0'})])
sk('eggplant', 'celestial', ['#5a3a9a', '#8a6ad0', '#c0a8f0', '#f4ecff'], ('check', '#e0c8ff'), ['#ffc0e8', '#ffe0f4', '#ffffff'], '#2a1a4a', '#d8c0ff', [('magpie', 'tr', None)])
sk('sweetpotato', 'celestial', ['#c87aa8', '#f0a8d0', '#ffd8ec', '#ffffff'], ('stripes_h', '#8ad0ff'), ['#8ad0ff', '#c0e8ff', '#ffffff'], '#6a3a5a', '#fff0f8', [('ribbon', 'tr', {'p': '#8ad0ff'})])
sk('watermelon', 'celestial', ['#1a1f5a', '#2a3a8a', '#4a5ab0', '#8a9ae0'], ('galaxy', '#ffffff'), ['#8a5ad8', '#b08af0', '#e0d0ff'], '#0a0f30', '#c9d0ff', [('star8', 'tr', {'y': '#ffffff'})])
sk('grape', 'celestial', ['#c8a84a', '#f0d880', '#fff4c0', '#ffffff'], ('dots', '#ffffff'), ['#ffffff', '#fff4c0', '#ffffff'], '#6a5020', '#fff3c0', [('wingL', 'sides', C_W), ('halo', 'top', {'y': '#ffd23a'})])
sk('melon', 'celestial', ['#8a5a1a', '#c88a2a', '#f0c04a', '#fff0a0'], ('stripes_h', '#fff4c0'), ['#5aa05a', '#8ad08a', '#d0f8d0'], '#4a2a08', '#fff3c0', [('bell', 'tr', {'y': '#ffd23a'})])
sk('ginseng', 'celestial', ['#2a8a6a', '#4ac09a', '#8ae8c8', '#e0fff4'], ('marble', '#ffffff'), ['#c8a83a', '#ffd23a', '#fff4a0'], '#0a3a2a', '#e8fff0', [('crown', 'top', {'y': '#ffd23a', 'r': '#5ad0a0'})])
sk('chili', 'celestial', ['#5a3ab0', '#3a9ad0', '#3ad0a0', '#d8fff0'], ('waves', '#ff8ad8'), ['#3ad0a0', '#8af0c8', '#e0fff4'], '#1a1a4a', '#d8fff0', [('star4', 'tr', None)])
sk('pineapple', 'celestial', ['#c8901a', '#ffc83a', '#ffe48a', '#fffbe0'], ('half', '#4a5ab0'), ['#ffd23a', '#ffe48a', '#fff4c0'], '#4a3010', '#fff3c0', [('sun', 'tr', SUN), ('crescent', 'bl', {'y': '#ffe8a0'})])
sk('dragonfruit', 'celestial', ['#d8a8c8', '#f8d0e8', '#fff0f8', '#ffffff'], ('scales', '#ff6ab0'), ['#ff6ab0', '#ff9ad0', '#ffd0ec'], '#6a2a4a', '#ffffff', [('star4', 'tr', None)])
sk('saffron', 'celestial', ['#c8a86a', '#f0d8a0', '#fff8e0', '#ffffff'], ('rings', '#ffd23a'), ['#d0b8f0', '#e8d8ff', '#ffffff'], '#6a5030', '#fff3c0', [('halo', 'top', {'y': '#ffd23a'}), ('bell', 'tr', {'y': '#ffd23a'})])
sk('cherry', 'celestial', ['#c0a8d0', '#e8d8f8', '#fff8ff', '#ffffff'], ('half', '#ffd23a', '#8ad0ff'), ['#8a9ae0', '#c0c8f8', '#ffffff'], '#3a2a5a', '#ffe8a0', [('star8', 'tr', {'y': '#ffe14a'})])
sk('peach', 'celestial', ['#e0a050', '#ffc880', '#ffe8c0', '#ffffff'], ('marble', '#ffffff'), ['#5ac05a', '#8ae08a', '#d0ffd0'], '#6a3a18', '#ffe48a', [('star4', 'tr', None)])
sk('apple', 'celestial', ['#c8a050', '#f0d078', '#fff0c0', '#ffffff'], ('stripes_v', '#ffffff'), ['#f0f0ff', '#ffffff', '#ffffff'], '#6a4a18', '#ffffff', [('wingL', 'sides', C_W), ('halo', 'top', {'y': '#ffd23a'})])
sk('mandarin', 'celestial', ['#c8b060', '#f0dc98', '#fffbe0', '#ffffff'], ('dots', '#e0c880'), ['#ffb0d0', '#ffd0e4', '#ffffff'], '#6a5a28', '#fff3c0', [('crescent', 'tr', {'y': '#ffd23a'})])
sk('apricot', 'celestial', ['#1f2a5a', '#2a3a7a', '#4a5ab0', '#8a9ae0'], ('dipper', '#ffe14a'), ['#ffd23a', '#ffe48a', '#fff4c0'], '#0a1030', '#ffe8a0', [])
sk('plum', 'celestial', ['#6a9ad0', '#a0c8f0', '#d8ecff', '#ffffff'], ('swirl', '#ffffff'), ['#c0e0ff', '#e0f0ff', '#ffffff'], '#2a4a6a', '#ffffff', [('tornado', 'tr', None)])
sk('pear', 'celestial', ['#b8c0c8', '#e0e8f0', '#f8fcff', '#ffffff'], ('none',), ['#d82a2a', '#ff5a5a', '#ffa0a0'], '#2a2a2a', '#ffffff', [('crane', 'tr', None)])
sk('persimmon', 'celestial', ['#c2501a', '#ff7a3a', '#ffb070', '#ffe8c0'], ('stars', '#fff4c0'), ['#1a1a1a', '#3a3a4a', '#e0e0f0'], '#4a1808', '#ffe8a0', [('magpie', 'tr', None)])
sk('lemon', 'celestial', ['#c8a83a', '#f0dc6a', '#fff8b0', '#ffffff'], ('stars', '#ffffff'), ['#ffd23a', '#ffe48a', '#ffffff'], '#5a4a10', '#fff3c0', [('meteor', 'tr', {'o': '#ffd23a', 'y': '#ffffff'})])
# 태초
sk('potato', 'primordial', ['#3a2418', '#6a4028', '#a8744a', '#c89a6a'], ('strata', '#8a5a3a'), ['#5a3a1a', '#8a6a3a', '#c89a6a'], '#1a0e08', '#c89a6a', [('seed', 'tr', {'y': '#c89a6a', 'o': '#6a4028'})])
sk('wheat', 'primordial', ['#ff9a2a', '#ffc83a', '#ffe87a', '#ffffff'], ('rays', '#ffffff'), None, '#8a4a08', '#ffe14a', [('sun', 'tr', SUN)])
sk('turnip', 'primordial', ['#1f3a6a', '#2a6aa8', '#6ab0e0', '#e0f8ff'], ('dots', '#ffffff'), ['#1a5a8a', '#2a8ac8', '#8ad0ff'], '#0a1a34', '#8ad0ff', [('bubble', 'tr', None), ('bubble', 'bl', None)])
sk('carrot', 'primordial', ['#2a2040', '#4a3a6a', '#7a6aa0', '#c8b8f0'], ('veins', '#ffe14a'), ['#ffe14a', '#fff4a0', '#ffffff'], '#0a0818', '#ffe14a', [('bolt', 'tr', {'y': '#ffe14a'})])
sk('pumpkin', 'primordial', ['#a89878', '#e0d4b8', '#fff6e0', '#ffffff'], ('cracks', '#8a5ad8'), ['#8a5ad8', '#b08af0', '#e0d0ff'], '#4a3a28', '#e0d0ff', [('star4', 'tr', None)])
sk('strawberry', 'primordial', ['#6a1020', '#c22848', '#ff5a7a', '#ffb0c0'], ('rings', '#ff8aa0'), ['#a82a4a', '#ff5a7a', '#ffb0c0'], '#2a0810', '#ff8aa0', [('heart', 'tr', {'r': '#ffb0c0'})])
sk('corn', 'primordial', ['#b8a888', '#e0d4b8', '#f8f0e0', '#ffffff'], ('check', '#c8b8a0'), ['#6a5a3a', '#8a7a5a', '#b0a080'], '#3a3020', '#f8f0e0', [('tooth', 'tr', None)])
sk('tomato', 'primordial', ['#a82a1a', '#ff5a1a', '#ffb03a', '#fff4a0'], ('rings', '#ffe14a'), ['#ff5a1a', '#ffa02a', '#ffe14a'], '#3a0a04', '#ffa02a', [('flame', 'tr', F('#ff5a1a', '#ffa02a', '#ffe14a'))])
sk('eggplant', 'primordial', ['#0a0a14', '#1a1a2a', '#2a2a40', '#4a4a6a'], ('dots', '#4a4a8a'), ['#2a2a40', '#4a4a6a', '#8a8aa8'], '#000000', '#6a6aa8', [('star8', 'tr', {'y': '#ffffff'})])
sk('sweetpotato', 'primordial', ['#1a0a08', '#3a1a10', '#5a2a1a', '#7a3a2a'], ('cracks', '#ff7a1a'), ['#3a2a2a', '#5a4a4a', '#ff7a1a'], '#0a0404', '#ff5a1a', [('drop', 'tr', {'b': '#ff7a2a'})])
sk('watermelon', 'primordial', ['#1a1a2a', '#2a2a4a', '#4a4a7a', '#8a8ab0'], ('burst', '#ff5a5a', '#ffb03a', '#ffe14a', '#5ad07a', '#4a8ad8', '#8a5ad8'), ['#ffe14a', '#fff4a0', '#ffffff'], '#000000', '#ffe14a', [('star8', 'tr', {'y': '#ffffff'})])
sk('grape', 'primordial', ['#2a1f50', '#5a3a9a', '#8a6ad0', '#d0c0ff'], ('stars', '#ffffff'), ['#4ac0d8', '#8ae0f0', '#e0ffff'], '#0a0818', '#b08af0', [('star4', 'tr', None)])
sk('melon', 'primordial', ['#2a2a3a', '#4a4a5a', '#7a7a8a', '#b0b0c0'], ('net', '#ffa02a'), ['#ff5a1a', '#ffa02a', '#ffe14a'], '#0a0a14', '#ffa02a', [('meteor', 'tr', {'o': '#ffa02a', 'y': '#ffe14a'})])
sk('ginseng', 'primordial', ['#3a2818', '#5a4028', '#8a6a48', '#c8a070'], ('veins', '#c8ff8a'), ['#3a8a2a', '#6ac04a', '#c8ff8a'], '#1a1008', '#c8ff8a', [('seed', 'tr', {'y': '#c8ff8a', 'o': '#5a4028'})])
sk('chili', 'primordial', ['#2a1a1a', '#4a2a2a', '#6a3a3a', '#8a4a4a'], ('top', '#ff5a1a', '#ffa02a'), ['#ff5a1a', '#ffa02a', '#ffe14a'], '#0a0404', '#ff7a2a', [('flame', 'tr', F('#ff5a1a', '#ffa02a', '#ffe14a'))])
sk('pineapple', 'primordial', ['#1a5a7a', '#4ab0d8', '#a8f0ff', '#ffffff'], ('stripes_d', '#e0ffff'), ['#4ab0d8', '#a8f0ff', '#ffffff'], '#0a2a3a', '#a8f0ff', [('gem', 'tr', {'c': '#8ae0ff'})])
sk('dragonfruit', 'primordial', ['#5a1a40', '#c2408a', '#ff6ab0', '#ffd0ec'], ('scales', '#ffe14a'), ['#ffd23a', '#ffe48a', '#fff4c0'], '#2a0818', '#ff9ad0', [('flame', 'tr', F('#ff6ab0', '#ff9ad0', '#fff0f8'))])
sk('saffron', 'primordial', ['#8a5ad8', '#ff5a8a', '#ffb03a', '#ffe14a'], ('rainbow', '#ff5a5a', '#ffb03a', '#ffe14a', '#5ad07a', '#4ac0d8', '#8a5ad8'), ['#5ad07a', '#4ac0d8', '#8a5ad8'], '#2a1a2a', '#ffe14a', [('star8', 'tr', {'y': '#ffffff'})])
sk('cherry', 'primordial', ['#c2506a', '#ff8ab0', '#ffc8d8', '#ffffff'], ('swirl', '#ffffff'), ['#5ad07a', '#8af0a0', '#d8ffe0'], '#5a1a30', '#ffd0e0', [('petal', 'tr', {'p': '#ff8ab0'})])
sk('peach', 'primordial', ['#4a3a3a', '#ffb0b8', '#ffe0e0', '#ffffff'], ('yinyang', '#1a1a2a', '#3a3a4a'), ['#1a1a2a', '#4a4a5a', '#fff6e0'], '#0a0a14', '#fff6e0', [])
sk('apple', 'primordial', ['#3a0a1a', '#6a1a2a', '#a82a3a', '#ff6a7a'], ('swirl', '#ffe14a'), ['#c89a3a', '#ffd23a', '#fff4a0'], '#1a0408', '#ff6a7a', [('seed', 'tr', {'y': '#ffe14a', 'o': '#c89a3a'})])
sk('mandarin', 'primordial', ['#c2301a', '#ff7a1a', '#ffc03a', '#fff4a0'], ('bottom', '#2a5a9a', '#4a8ad8'), ['#2a5a9a', '#4a8ad8', '#8ad0ff'], '#3a0a04', '#ffe14a', [('sun', 'tr', SUN)])
sk('apricot', 'primordial', ['#2a4a6a', '#5a9ad0', '#8ac0e8', '#e0f4ff'], ('rings', '#d8f0ff'), ['#5a9ad0', '#8ac0e8', '#e0f4ff'], '#0a1a2a', '#d8f0ff', [('drop', 'tr', {'b': '#d8f0ff'})])
sk('plum', 'primordial', ['#4a7aa8', '#a8d4f0', '#d8f0ff', '#ffffff'], ('cracks', '#ffffff'), ['#a8d4f0', '#d8f0ff', '#ffffff'], '#1a3a5a', '#ffffff', [('flake', 'tr', None)])
sk('pear', 'primordial', ['#8a8a9a', '#c0c0d0', '#e8e8f4', '#ffffff'], ('dots', '#8a8a9a'), ['#fff4c0', '#ffffff', '#ffffff'], '#2a2a3a', '#fff4c0', [('crescent', 'tr', {'y': '#fff4c0'})])
sk('persimmon', 'primordial', ['#8a3a5a', '#ff7a3a', '#ffb06a', '#ffe8a0'], ('stripes_h', '#ff5a6a'), ['#8a3a5a', '#c05a7a', '#ffa0b0'], '#3a1020', '#ffb06a', [('sun', 'tr', {'y': '#ffe14a', 'o': '#ff7a3a'})])
sk('lemon', 'primordial', ['#fff06a', '#fff8a0', '#fffce0', '#ffffff'], ('rays', '#ffe14a'), ['#ffe14a', '#fff4a0', '#ffffff'], '#8a6a10', '#ffffff', [('star8', 'tr', {'y': '#ffe14a'})])


def mix(a, b, t):
    a, b = hexc(a) if isinstance(a, str) else a, hexc(b) if isinstance(b, str) else b
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def hx(c):
    return '#%02x%02x%02x' % tuple(c)


def pattern(kind, args, x, y, bx, by, tone):
    """몸 한 칸 (작물 격자 x, y; 몸 중심 bx, by) 에 무늬 색을 돌려준다 (없으면 None)."""
    c1 = args[0] if args else None
    dx, dy = x - bx, y - by
    d = math.hypot(dx, dy)
    a = math.atan2(dy, dx)
    if kind == 'dots':
        return c1 if (x * 7 + y * 5) % 9 == 0 else None
    if kind == 'stars':
        return c1 if (x * 11 + y * 7) % 13 == 0 else None
    if kind == 'galaxy':
        return c1 if (x * 11 + y * 7) % 11 == 0 else hx(mix(tone, '#8a5ad8', 0.5)) if int(d * 0.8 + a * 1.5) % 3 == 0 else None
    if kind == 'stripes_h':
        return c1 if y % 3 == 0 else None
    if kind == 'stripes_v':
        return c1 if (x - round(bx)) % 4 == 0 else None
    if kind == 'stripes_d':
        return c1 if (x + y) % 4 == 0 else None
    if kind == 'check':
        return c1 if (x // 2 + y // 2) % 2 == 0 and (x + y) % 2 == 0 else None
    if kind == 'net':
        return c1 if x % 3 == 0 or y % 3 == 0 else None
    if kind == 'scales':
        return c1 if (y % 3 == 0 and (x + (y // 3) * 2) % 4 != 0) else None
    if kind == 'band':
        return c1 if abs(dy - 2.5) < 1 else None
    if kind == 'rings':
        return c1 if int(d) % 3 == 0 else None
    if kind == 'swirl':
        return c1 if int(d * 0.9 + a * 1.8) % 4 == 0 else None
    if kind == 'marble':
        return c1 if abs(math.sin(x * 0.7 + y * 0.4) + math.sin(y * 0.9)) < 0.25 else None
    if kind == 'waves':
        return c1 if (y + round(1.2 * math.sin(x * 0.9))) % 4 == 0 else None
    if kind == 'strata':
        return c1 if y % 3 == 1 else None
    if kind == 'rays':
        return c1 if int((a + math.pi) / (math.pi / 6)) % 2 == 0 and d > 2 else None
    if kind == 'runes':
        return c1 if (x, y) in {(bx - 3, by - 1), (bx - 3, by), (bx - 2, by), (bx + 3, by + 2), (bx + 3, by + 3), (bx + 2, by + 3), (bx - 1, by + 4), (bx, by + 4)} else None
    if kind in ('veins', 'cracks'):
        zig = round(bx + 2 * math.sin(y * 1.3)) if kind == 'veins' else round(bx - 3 + (y % 4))
        if x == zig or (kind == 'cracks' and x == round(bx + 3 - (y % 3)) and y > by):
            return c1
        return None
    if kind == 'dipper':
        pts = {(-4, -2), (-2, -2), (0, -1), (1, 1), (3, 1), (4, 3), (2, 3)}
        return c1 if (round(dx), round(dy)) in pts else None
    if kind == 'half':
        c2 = args[1] if len(args) > 1 else None
        if dx < 0 and c2:
            return hx(mix(tone, c2, 0.45))
        return hx(mix(tone, c1, 0.45)) if dx >= 0 else None
    if kind == 'yinyang':
        left = dx < 0 if abs(dy) > 3 else (dy > 0)
        dot = abs(dx) < 1.2 and abs(abs(dy) - 3) < 1.2
        if left != dot:
            return hx(mix(tone, c1, 0.75))
        return None
    if kind == 'top':
        return (args[1] if y % 2 else c1) if dy < -2 else None
    if kind == 'bottom':
        return (args[1] if (x + y) % 2 else c1) if dy > 2 else None
    if kind in ('burst', 'rainbow'):
        cs = args
        if kind == 'burst':
            return cs[int((a + math.pi) / (2 * math.pi / len(cs))) % len(cs)] if d > 1.5 and (x + y) % 2 == 0 else None
        return hx(mix(tone, cs[(y // 2) % len(cs)], 0.6))
    return None


def draw(tier, crop_id, crop):
    """컨셉이 있으면 그 그림, 없으면 None (pixelize.tier 의 기본 원판을 쓴다).
    희귀 변종처럼 작물 몸을 컨셉 색 · 무늬로 다시 칠하고, 잎 · 테두리도 바꾸고, 어울리는 장식을 몸에 붙인다."""
    spec = SK.get((crop_id, tier))
    if not spec or not L.get(crop_id, {}).get(tier):
        return None
    # 일반 그림과 같은 모양 · 크기 (24px) 그대로 칠한다.
    n = crop.shape[0]
    a = crop[:, :, 3] > 0
    cols = crop[:, :, :3].astype(int)
    light = np.zeros((n, n))
    hue = np.zeros((n, n))
    sat = np.zeros((n, n))
    for y in range(n):
        for x in range(n):
            if a[y, x]:
                hh, ll, ss = colorsys.rgb_to_hls(*(cols[y, x] / 255))
                hue[y, x], light[y, x], sat[y, x] = hh, ll, ss
    face = np.array([[a[y, x] and tuple(cols[y, x]) in FACE for x in range(n)] for y in range(n)])
    ink = np.array([[a[y, x] and not face[y, x] and light[y, x] < 0.3 for x in range(n)] for y in range(n)])
    # 잎: 초록 · 위쪽 (몸 가운데 위 3분의 1).
    ys = [y for y in range(n) for x in range(n) if a[y, x]]
    top, bot = min(ys), max(ys)
    leafy = np.array([[a[y, x] and not ink[y, x] and not face[y, x] and 0.17 < hue[y, x] < 0.45 and sat[y, x] > 0.25 and y < top + (bot - top) * 0.4 for x in range(n)] for y in range(n)])
    if crop_id in ('melon', 'watermelon', 'pear', 'dragonfruit'):
        leafy &= np.array([[y < top + 4 for x in range(n)] for y in range(n)])
    if spec['leaf'] is None:
        leafy[:] = False
    bodym = a & ~ink & ~face & ~leafy
    fy, fx = np.nonzero(face)
    fbox = (fx.min() - 1, fy.min() - 1, fx.max() + 1, fy.max() + 1) if len(fx) else (-9, -9, -9, -9)
    by_, bx_ = np.nonzero(bodym)
    bx, by = (bx_.mean(), by_.mean()) if len(bx_) else (9, 9)

    def tones(mask, pal):
        vals = sorted(light[mask]) if mask.any() else [0.5]
        cuts = [vals[int(len(vals) * q)] for q in (0.2, 0.55, 0.88)]
        return lambda l: pal[0] if l < cuts[0] else pal[1] if l < cuts[1] else pal[2] if l < cuts[2] else pal[3 if len(pal) > 3 else 2]

    body_tone = tones(bodym, spec['body'])
    leaf_tone = tones(leafy, spec['leaf'] or spec['body'])
    kind, args = spec['pat'][0], spec['pat'][1:]
    g = np.zeros((24, 24, 4), np.uint8)
    ox, oy = 0, 0
    for y in range(n):
        for x in range(n):
            if not a[y, x]:
                continue
            if face[y, x]:
                c = tuple(cols[y, x])
            elif ink[y, x]:
                c = hexc(spec['ink'])
            elif leafy[y, x]:
                c = hexc(leaf_tone(light[y, x]))
            else:
                t = body_tone(light[y, x])
                c = hexc(t)
                if not (fbox[0] <= x <= fbox[2] and fbox[1] <= y <= fbox[3]):
                    p = pattern(kind, args, x, y, bx, by, c)
                    if p:
                        c = hexc(p) if isinstance(p, str) else p
            g[y + oy, x + ox] = (*c, 255)
    solid = g[:, :, 3] > 0
    glow = hexc(spec['glow'])
    soft = mix(spec['glow'], '#ffffff', 0.5)
    for y in range(24):
        for x in range(24):
            if solid[y, x]:
                continue
            d = min((abs(y - j) + abs(x - i) for j in range(max(0, y - 2), min(24, y + 3)) for i in range(max(0, x - 2), min(24, x + 3)) if solid[j, i]), default=9)
            if d == 1:
                g[y, x] = (*glow, 255)
            elif d == 2 and tier == 'celestial' and (x + y) % 2 == 0:
                g[y, x] = (*soft, 255)
    # 몸에 붙이는 장식.
    ys2, xs2 = np.nonzero(solid)
    L_, T_, R_, B_ = xs2.min(), ys2.min(), xs2.max(), ys2.max()
    for name, where, pal in spec['acc']:
        w, h = len(ST[name][0]), len(ST[name])
        if where == 'sides':
            stamp(g, 'wingL', max(0, L_ - 5), 8, pal)
            stamp(g, 'wingR', min(18, R_ - 0), 8, pal)
        elif where == 'top':
            stamp(g, name, 12 - w // 2, max(0, T_ - h + 1), pal)
        elif where == 'tr':
            stamp(g, name, min(24 - w, R_ - w // 2 + 1), max(0, T_ - 1), pal)
        elif where == 'bl':
            stamp(g, name, max(0, L_ - 1), min(24 - h, B_ - h + 1), pal)
    if tier == 'primordial':
        for k in range(5):
            t = k * 2 * math.pi / 5 + 0.3
            put(g, round(11.5 + 11 * math.cos(t)), round(13 + 10.5 * math.sin(t)), hx(soft))
    elif tier == 'celestial':
        for x, y in ((2, 5), (21, 15), (3, 21)):
            if not g[y, x, 3]:
                put(g, x, y, '#ffffff')
    return g


def write_ts(path):
    import json
    rows = []
    for crop, tiers in L.items():
        inner = ', '.join(f"{t}: {{ name: {json.dumps(v['name'], ensure_ascii=False)}, desc: {json.dumps(v['desc'], ensure_ascii=False)} }}" for t, v in tiers.items())
        rows.append(f'  {crop}: {{ {inner} }},')
    src = ('// 만든 파일: tools/pixel-art/high_tiers.py (python high_tiers.py 이 파일). 손으로 고치지 말고 그 파일을 고친다.\n'
           '/** 신화 · 천계 · 태초: 작물마다 다른 이름 · 이야기. 없는 작물은 data.ts 의 기본 문구를 쓴다. */\n'
           "export const HIGH_LORE: Record<string, Partial<Record<'mythic' | 'celestial' | 'primordial', { name: string; desc: string }>>> = {\n"
           + '\n'.join(rows) + '\n}\n')
    open(path, 'w', encoding='utf-8').write(src)


if __name__ == '__main__':
    write_ts(sys.argv[1])
    print(sum(len(v) for v in L.values()), 'lore →', sys.argv[1])
