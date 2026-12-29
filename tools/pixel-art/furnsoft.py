"""별장 가구 그림의 검은 외곽선을 옆 색의 진한 톤으로 (soften.py). pixelize.py 뒤에 돌린다.  python furnsoft.py <assets/pixel>
그림은 8배로 저장돼 있어서, 원래 크기로 줄여 1px 선에서 바꾼 뒤 다시 8배로 키운다."""
import sys
from pathlib import Path
from PIL import Image
from soften import soften

for f in sorted(Path(sys.argv[1]).glob('furn_*.png')):
    im = Image.open(f).convert('RGBA')
    small = im.resize((im.width // 8, im.height // 8), Image.NEAREST)
    soften(small).resize(im.size, Image.NEAREST).save(f, optimize=True)
