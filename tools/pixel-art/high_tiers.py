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

TIER_DY = {'mythic': 3, 'celestial': 5, 'primordial': 3}


def draw(tier, crop_id, crop):
    """컨셉이 있으면 그 그림, 없으면 None (pixelize.tier 의 기본 원판을 쓴다)."""
    c = L.get(crop_id, {}).get(tier)
    if not c:
        return None
    g = np.zeros((24, 24, 4), np.uint8)
    bg(g, tier, c['style'], c['cols'])
    for s in c['back']:
        stamp(g, s[0], s[1], s[2], s[3] if len(s) > 3 else None, s[4] if len(s) > 4 else False)
    dy = c['dy'] if c['dy'] is not None else TIER_DY[tier]
    for y in range(18):
        for x in range(18):
            if crop[y, x, 3] and 0 <= y + dy < 24:
                g[y + dy, x + 3] = crop[y, x]
    for s in c['front']:
        stamp(g, s[0], s[1], s[2], s[3] if len(s) > 3 else None, s[4] if len(s) > 4 else False)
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
