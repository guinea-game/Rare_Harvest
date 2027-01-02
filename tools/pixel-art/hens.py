"""닭 품종 (등급) 과 달걀 등급 그림: 흰 닭 · 달걀 그림의 몸 색만 품종마다 다시 칠한다.  python hens.py <assets/pixel> [work dir]

닭 (걷기 띠 chicken.png · 상점 그림 chick.png): 흰 깃 fff8ea / 그늘 dccdb8 → 품종 색. 볏 · 부리 · 다리 · 테두리는 그대로.
달걀 (egg.png): 껍질 fff2dc · fefdf6 · f0d8b4 · 얼룩 → 등급 색.
  brown   고급   갈색 토종닭 · 갈색 달걀
  gold    최상급 금빛 닭 · 황금 달걀
  rainbow 희귀   무지개 닭 · 무지개 달걀 (가로 띠)
  phoenix 전설   불사조 닭 (붉은 주황 · 금빛 볏) · 불사조 알 (불꽃 무늬)
"""
import sys
from pathlib import Path
from PIL import Image

OUT = Path(sys.argv[1])
BREEDS = {
    'brown': {'fff8ea': 'c8824a', 'dccdb8': '9a5a30'},
    'gold': {'fff8ea': 'ffd35a', 'dccdb8': 'd89a2a'},
    'rainbow': None,
    'phoenix': {'fff8ea': 'ff7a3a', 'dccdb8': 'd8402a', 'e8443c': 'ffd35a'},
}
EGGS = {
    'brown': {'fff2dc': 'd8a070', 'fefdf6': 'ecc094', 'f0d8b4': 'b87e50'},
    'gold': {'fff2dc': 'ffd35a', 'fefdf6': 'fff2a0', 'f0d8b4': 'd89a2a'},
    'rainbow': None,
    'phoenix': {'fff2dc': 'ff8a3a', 'fefdf6': 'ffd35a', 'f0d8b4': 'd8402a'},
}
RAINBOW = ['ff8aa8', 'ffb070', 'fff08a', '9ee89a', '8ac8ff', 'b89cff']


def hx(p):
    return '%02x%02x%02x' % p[:3]


def recolor(name, table, out, rainbow_keys=()):
    im = Image.open(OUT / f'{name}.png').convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            if p[3] < 128:
                continue
            c = hx(p)
            if table is None and c in rainbow_keys:
                band = RAINBOW[((x // 8) // 2) % len(RAINBOW)]
                shade = rainbow_keys.index(c) > 0
                r, g, b = (int(band[i:i + 2], 16) for i in (0, 2, 4))
                if shade:
                    r, g, b = int(r * 0.8), int(g * 0.8), int(b * 0.8)
                px[x, y] = (r, g, b, 255)
            elif table and c in table:
                px[x, y] = (*bytes.fromhex(table[c]), 255)
    im.save(OUT / f'{out}.png', optimize=True)
    return im


done = []
for k in BREEDS:
    done.append(recolor('chicken', BREEDS[k], f'chicken_{k}', ('fff8ea', 'dccdb8')))
    done.append(recolor('chick', BREEDS[k], f'chick_{k}', ('fff8ea', 'dccdb8')))
    done.append(recolor('egg', EGGS[k], f'egg_{k}', ('fff2dc', 'f0d8b4')))
if len(sys.argv) > 2:
    sheet = Image.new('RGBA', (4 * 200, 3 * 200), (255, 248, 230, 255))
    for i, im in enumerate(done):
        t = im.crop((0, 0, min(im.width, 192), im.height))
        sheet.alpha_composite(t.resize((min(192, t.width), t.height)), ((i // 3) * 200, (i % 3) * 200))
    sheet.save(Path(sys.argv[2]) / 'hens.png')
print('hens · eggs →', OUT)
