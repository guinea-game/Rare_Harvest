#!/usr/bin/env bash
# 픽셀 스프라이트 다시 만들기 (도안: vectors.ts). Node 22+, Python(Pillow, numpy), Chrome 필요.
# 작물을 추가하면: vectors.ts 에 도안 → 이 스크립트 → src/assets.ts 에 require 한 줄.
# 배경 원본(*-scene/*.png)은 pixelcore 장면을 찍은 것이고, 농사 효과(fx_*.png)는 farm-fx/ (pixelfx 효과)에서 따로 뽑았다.
set -euo pipefail
cd "$(dirname "$0")"
work="${1:-../../.expo/pixel-art}"
mkdir -p "$work"
node --no-warnings export.ts "$work/vectors.json"
python pixelize.py "$work/vectors.json" ../../assets/pixel "$work"   # 신화 · 천계 · 태초 그림은 high_tiers.py 의 작물별 이야기
python high_tiers.py ../../src/game/highLore.ts   # 그 이야기의 이름 · 설명 표
python egg_grades.py ../../assets/pixel   # 자수정 · 밤하늘 가지는 24px 칸에 직접 (pixelize 결과를 덮어쓴다)
python season_fruit.py ../../assets/pixel   # 계절 과일은 새 기본 과일 그림 위에 다시 얹는다
python storehouse.py ../../assets/pixel   # 창고 안 벽 · 빈 상자
python faces.py ../../assets/pixel "$work"  # 예전 portraits.py (24px) 대신 받은 그림 도트
python folk_faces.py ../../assets/pixel "$work"
python weather.py ../../assets/pixel
python mine.py ../../assets/pixel
python worldmap.py ../../assets/pixel
python millcastle.py ../../assets/pixel
python companions.py ../../assets/pixel
python monsters.py ../../assets/pixel
python honors.py ../../assets/pixel
python daily.py ../../assets/pixel
python isletools.py ../../assets/pixel
python life.py ../../assets/pixel
python quirks.py ../../assets/pixel "$work"
python signature.py ../../assets/pixel "$work"
python alchemy.py ../../assets/pixel "$work"
python tubes.py ../../assets/pixel "$work"
python lab_bg.py ../../assets/pixel "$work"
python home_room.py ../../assets/pixel "$work"
python hens.py ../../assets/pixel "$work"
python auction_hall.py ../../assets/pixel "$work"
python tiles.py ../../assets/pixel "$work"
python ambient.py ../../assets/pixel "$work"
python farmtiers.py ../../assets/pixel
python board.py ../../assets/pixel "$work"
python outfits.py ../../assets/pixel "$work"
python folk.py ../../assets/pixel "$work"
python events.py ../../assets/pixel "$work"
python orchard.py orchard-scene/orchard.png ../../assets/pixel "$work"
python plaza.py ../../assets/pixel "$work"
python islands.py ../../assets/pixel "$work"
python skies.py ../../assets/pixel
python islefolk.py ../../assets/pixel
python breeze.py ../../assets/pixel ../../src/components/grassSpots.ts
python skyfolk.py ../../assets/pixel
python hanok_tiers.py ../../assets/pixel
python hanok_props.py ../../assets/pixel
python waterwheel.py ../../assets/pixel
# 테마 섬: 원본은 <섬>-scene/<섬>_<테마>.png 와 _mask.png (장면 main.js 를 ?theme=<테마> (&mask=1) 로 찍은 것, 옆에 kits/*.js).
python themed_isles.py ../../assets/pixel
for t in hanok wa chinese desert; do [ -f shops-scene/shops_$t.png ] && python plaza.py ../../assets/pixel "$work" $t; done
python themed_props.py ../../assets/pixel
python skies.py ../../assets/pixel "$work" hanok wa chinese desert
python pink_recolor.py ../../assets/pixel   # 핑크 리본 마을: 기본 그림을 핑크로 물들인다   # 테마 먼 섬 (isles-scene/isles_<테마>.png)
python theme_assets.py
python farm_falls.py ../../assets/pixel   # 농장 폭포를 연못처럼 (모든 농장 그림을 만든 뒤에)
echo "미리보기: $work/contact.png, $work/tiles.png"
python shrink.py ../../assets/pixel  # 마지막: 도트 크기로 줄인다 (메모리)
