"""도트 그림을 원래 도트 크기로 줄인다.  python shrink.py <dir>

그림 스크립트들은 도트 한 칸을 4 · 8배로 키워 저장한다. 폰은 그림을 가로×세로×4바이트로 풀어 메모리에 올리므로
키운 그림은 16~64배 메모리를 먹는다. 앱은 그림을 칸째로(가장 가까운 점으로) 키워 그리므로 (expo-image 패치)
원본 도트 크기로 두어도 똑같이 보인다. k×k 칸이 정확히 같은 색으로 반복될 때만 줄인다 (여러 번 돌려도 같다).
build.sh 마지막에 돌린다.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

# RN 기본 Image 로 그리는 그림 (부드럽게 늘어나므로 키운 채로 둔다). 벽지는 반복 깔기.
KEEP = {'mongle', 'px_heart', 'px_heart_soft', 'px_star'}
KEEP_PREFIX = ('store_wall_', 'store_box_')


def block(a: np.ndarray) -> int:
    h, w = a.shape[:2]
    for k in (8, 4, 2):
        if h % k or w % k:
            continue
        b = a[::k, ::k]
        if np.array_equal(np.repeat(np.repeat(b, k, 0), k, 1), a):
            return k
    return 1


def main(folder: Path):
    before = after = n = 0
    for f in sorted(folder.iterdir()):
        if f.suffix not in ('.png', '.webp') or f.stem in KEEP or f.stem.startswith(KEEP_PREFIX):
            continue
        im = Image.open(f)
        im.load()
        a = np.asarray(im.convert('RGBA'))
        k = block(a)
        before += im.width * im.height * 4
        if k == 1:
            after += im.width * im.height * 4
            continue
        small = im.resize((im.width // k, im.height // k), Image.NEAREST)
        if f.suffix == '.webp':
            small.save(f, lossless=True, method=6)
        else:
            small.save(f, optimize=True)
        after += small.width * small.height * 4
        n += 1
    print(f'{n} files shrunk, decoded {before / 2**20:.0f}MB -> {after / 2**20:.0f}MB')


if __name__ == '__main__':
    main(Path(sys.argv[1]))
