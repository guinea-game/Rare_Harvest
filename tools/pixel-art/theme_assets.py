"""테마 그림 표 만들기: assets/pixel 에 있는 테마 섬 · 농장 · 광장 건물 그림을 찾아 src/themeAssets.ts 를 쓴다.
python theme_assets.py   (themed_isles.py · plaza.py 로 그림을 만든 뒤)
"""
from pathlib import Path

here = Path(__file__).parent
pix = here / '../../assets/pixel'
THEMES = ('hanok', 'wa', 'chinese', 'desert', 'modern', 'steampunk')
ISLES = ('ranch', 'fishery', 'mine', 'mill', 'village', 'market', 'orchard', 'castle', 'plaza')
SEASONS = (('green', ''), ('spring', '_spring'), ('autumn', '_autumn'), ('winter', '_winter'))
req = lambda n: f"require('../assets/pixel/{n}')"


def seasons(front, night, ext='webp'):
    """front/night: 계절 접미사 앞 이름. 넷이 다 있어야 표에 넣는다."""
    rows = []
    for key, suf in SEASONS:
        f, n = f'{front}{suf}.{ext}', f'{night}{suf}.{ext}'
        if not ((pix / f).exists() and (pix / n).exists()):
            return None
        rows.append(f'{key}: {{ front: {req(f)}, night: {req(n)} }}')
    return '{ ' + ', '.join(rows) + ' }'


lines = ['// 자동 생성 (tools/pixel-art/theme_assets.py): 테마마다 다시 그린 섬 · 농장 집 · 광장 건물. 손으로 고치지 않는다.', '']
isles, farms, plazas = [], [], []
for t in THEMES:
    row = [f'    {i}: {s},' for i in ISLES if (s := seasons(f'{i}_front_{t}', f'{i}_night_{t}'))]
    if row:
        isles.append(f'  {t}: {{\n' + '\n'.join(row) + '\n  },')
    if t != 'hanok':   # 한옥 농장은 assets.ts 의 hanokTiers
        tiers = [seasons(f'farm_front_{t}_t{k}', f'farm_night_{t}_t{k}') for k in range(4)]
        if all(tiers):
            farms.append(f'  {t}: [\n' + '\n'.join(f'    {s},' for s in tiers) + '\n  ],')
    names = ('shop', 'tools', 'auction') + (('fountain',) if (pix / f'plaza_fountain_{t}.png').exists() else ())
    if all((pix / f'plaza_{n}_{t}{w}.png').exists() for n in names for w in ('', '_winter')):
        plain = ', '.join(f"{n}: {req(f'plaza_{n}_{t}.png')}" for n in names)
        winter = ', '.join(f"{n}: {req(f'plaza_{n}_{t}_winter.png')}" for n in names)
        plazas.append(f'  {t}: {{ plain: {{ {plain} }}, winter: {{ {winter} }} }},')
fars = []
for t in THEMES:
    rows = []
    for isle in ('castle', 'mill', 'home'):
        names = [(key, f'isle_{isle}_{t}{suf}') for key, suf in (('green', ''), ('autumn', '_autumn'), ('winter', '_winter'))]
        if all((pix / f'{n}.webp').exists() and (pix / f'{n}_night.webp').exists() for _, n in names):
            rows.append(f'    {isle}: {{ ' + ', '.join(f"{key}: {{ day: {req(n + '.webp')}, night: {req(n + '_night.webp')} }}" for key, n in names) + ' },')
    if len(rows) == 3:
        fars.append(f'  {t}: {{\n' + '\n'.join(rows) + '\n  },')
npcs = []
for t in THEMES:
    files = sorted(p.name for p in pix.glob(f'*_{t}.png') if p.name.startswith(('folk_', 'pal_', 'castle_guard')))
    if files:
        npcs.append(f'  {t}: {{ ' + ', '.join(f"{n[:-len(t) - 5]}: {req(n)}" for n in files) + ' },')
lines += ['export const THEMED_NPC: Record<string, Record<string, number>> = {', *npcs, '}', '']
lines += ['export const THEMED_FAR = {', *fars, '}', '']
lines += ['export const THEMED_ISLES = {', *isles, '}', '', 'export const THEMED_FARM = {', *farms, '}', '', 'export const THEMED_PLAZA = {', *plazas, '}', '']
(here / '../../src/themeAssets.ts').write_text('\n'.join(lines), encoding='utf-8')
print('themeAssets.ts:', len(isles), 'themes of isles,', len(farms), 'farm sets,', len(plazas), 'plaza sets')
