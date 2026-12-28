"""앱 아이콘 만들기: tools/icon/source.png (하늘색 그러데이션 위 순무 · 당근 · 감자) 에서
- assets/icon.png (1024, iOS · 웹: 그대로)
- assets/android-icon-foreground.png (1024, 투명 바탕: 그림만 오려 안드로이드 안전 영역 안에)
- assets/android-icon-background.png (1024, 같은 하늘색 그러데이션)
- android/app/src/main/res 의 mipmap (로컬 빌드용: 런처 · 둥근 · 앞 · 뒤)
python tools/icon/make_icon.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
src = Image.open(root / 'tools/icon/source.png').convert('RGB')
W = src.width
a = np.array(src).astype(int)

# 바탕 그러데이션: 줄마다 양 끝의 색.
row = (a[:, :8].mean(1) + a[:, -8:].mean(1)) / 2
# 가장자리부터 바탕색과 비슷한 칸을 채워 나가 바탕만 지운다 (그림은 짙은 테두리로 둘러싸여 새지 않는다).
near = np.abs(a - row[:, None, :]).sum(2) < 46
bg = np.zeros(near.shape, bool)
stack = [(y, x) for y in range(W) for x in (0, W - 1)] + [(y, x) for x in range(W) for y in (0, W - 1)]
while stack:
    y, x = stack.pop()
    if 0 <= y < W and 0 <= x < W and near[y, x] and not bg[y, x]:
        bg[y, x] = True
        stack += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
cut = np.dstack([a, np.where(bg, 0, 255)]).astype(np.uint8)
art = Image.fromarray(cut, 'RGBA').crop(Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).getbbox())

# 그러데이션 바탕 1024.
grad = np.zeros((1024, 1024, 3))
ys = np.linspace(0, W - 1, 1024).astype(int)
grad[:] = row[ys][:, None, :]
background = Image.fromarray(grad.astype(np.uint8), 'RGB')

# 앞 그림: 1024 칸 가운데, 가장 긴 변이 570 (안드로이드 마스크 안전 영역 66% 안).
def foreground(size=1024, longest=570):
    k = longest / max(art.size)
    im = art.resize((round(art.width * k), round(art.height * k)), Image.NEAREST)
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    canvas.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return canvas

fg = foreground()
src.resize((1024, 1024), Image.LANCZOS).save(root / 'assets/icon.png')
fg.save(root / 'assets/android-icon-foreground.png')
background.save(root / 'assets/android-icon-background.png')

# 로컬 안드로이드 mipmap: 런처 (48dp), 앞 · 뒤 (108dp).
res = root / 'android/app/src/main/res'
if res.exists():
    full = Image.alpha_composite(background.convert('RGBA'), fg)
    for d, k in (('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)):
        out = res / f'mipmap-{d}'
        out.mkdir(exist_ok=True)
        n, big = round(48 * k), round(108 * k)
        icon = full.resize((n, n), Image.LANCZOS)
        icon.save(out / 'ic_launcher.webp', lossless=True)
        mask = Image.new('L', (n * 4, n * 4), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, n * 4 - 1, n * 4 - 1), fill=255)
        rnd = icon.copy()
        rnd.putalpha(mask.resize((n, n), Image.LANCZOS))
        rnd.save(out / 'ic_launcher_round.webp', lossless=True)
        fg.resize((big, big), Image.LANCZOS).save(out / 'ic_launcher_foreground.webp', lossless=True)
        background.resize((big, big), Image.LANCZOS).save(out / 'ic_launcher_background.webp', lossless=True)
    for name in ('ic_launcher.xml', 'ic_launcher_round.xml'):
        f = res / 'mipmap-anydpi-v26' / name
        if f.exists():
            f.write_text(f.read_text(encoding='utf-8').replace('@color/iconBackground', '@mipmap/ic_launcher_background'), encoding='utf-8')
print('icon done', art.size)
