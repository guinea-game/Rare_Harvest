// 어장섬: 연못가 낚시터에서 낚싯대로 물고기를 낚는다. 광장 오른쪽.

/** 어종. 판타지 물고기 (magic) 는 아주 가끔, 안개 낀 날 · 물때 좋은 자리에서 조금 더 문다. */
export type FishId =
  | 'carp' | 'trout' | 'salmon' | 'smelt' | 'merfish' | 'seadrake'
  | 'goldfish' | 'catfish' | 'eel' | 'puffer' | 'seahorse' | 'jellyfish' | 'octopus' | 'ray' | 'angler' | 'sunfish' | 'shark' | 'mermaid'

/**
 * price: 한 마리 값 (낚싯대 한 번에 한 마리라 밭 작물과 기력당 벌이가 비슷하게 맞췄다).
 * season: 제철 (그 철엔 세 배 잘 문다, 다른 철엔 반만). 빈 칸이면 철을 안 탄다.
 * weight: 얼마나 잘 무는지 (흔함 10 · 가끔 4 · 드묾 1.5). power: 걸렸을 때 힘 (큰 놈일수록 세다).
 */
type Info = { name: string; price: number; season: string; weight: number; power?: number; ripe: FishRareId; top: FishRareId; rare: FishRareId; legend: FishRareId; magic?: boolean }
const F = (name: string, price: number, season: string, weight: number, ids: [FishRareId, FishRareId, FishRareId, FishRareId], o: { power?: number; magic?: boolean } = {}): Info => ({ name, price, season, weight, ripe: ids[0], top: ids[1], rare: ids[2], legend: ids[3], ...o })
export const FISH: Record<FishId, Info> = {
  carp: F('붕어', 7, '봄', 10, ['carp_ripe', 'carp_top', 'sakura_carp', 'dragon_carp']),
  trout: F('송어', 9, '여름', 10, ['trout_ripe', 'trout_top', 'falls_trout', 'moon_trout']),
  salmon: F('연어', 10, '가을', 10, ['salmon_ripe', 'salmon_top', 'maple_salmon', 'gold_salmon']),
  smelt: F('빙어', 6, '겨울', 10, ['smelt_ripe', 'smelt_top', 'aurora_smelt', 'star_smelt']),
  goldfish: F('금붕어', 8, '봄', 10, ['goldfish_ripe', 'goldfish_top', 'veil_goldfish', 'phoenix_goldfish']),
  catfish: F('메기', 11, '여름', 10, ['catfish_ripe', 'catfish_top', 'thunder_catfish', 'king_catfish'], { power: 1.15 }),
  eel: F('장어', 14, '가을', 10, ['eel_ripe', 'eel_top', 'spark_eel', 'dragon_eel'], { power: 1.1 }),
  puffer: F('복어', 13, '겨울', 10, ['puffer_ripe', 'puffer_top', 'balloon_puffer', 'moon_puffer']),
  seahorse: F('해마', 16, '봄', 4, ['seahorse_ripe', 'seahorse_top', 'coral_seahorse', 'sea_knight']),
  jellyfish: F('해파리', 13, '여름', 4, ['jellyfish_ripe', 'jellyfish_top', 'lantern_jelly', 'galaxy_jelly']),
  octopus: F('문어', 20, '', 4, ['octopus_ripe', 'octopus_top', 'ink_master', 'kraken_baby'], { power: 1.2 }),
  ray: F('가오리', 24, '', 4, ['ray_ripe', 'ray_top', 'night_ray', 'sky_ray'], { power: 1.25 }),
  angler: F('아귀', 32, '겨울', 1.5, ['angler_ripe', 'angler_top', 'lamp_angler', 'abyss_angler'], { power: 1.3 }),
  sunfish: F('개복치', 34, '', 1.5, ['sunfish_ripe', 'sunfish_top', 'sun_sunfish', 'saint_sunfish'], { power: 0.8 }),
  shark: F('상어', 55, '', 1.5, ['shark_ripe', 'shark_top', 'hammer_shark', 'megalodon'], { power: 1.5 }),
  merfish: F('비늘 물고기', 40, '', 1, ['merfish_ripe', 'merfish_top', 'siren_fish', 'mermaid_fish'], { magic: true }),
  seadrake: F('바다뱀 새끼', 50, '', 1, ['seadrake_ripe', 'seadrake_top', 'storm_drake', 'leviathan'], { magic: true, power: 1.3 }),
  mermaid: F('인어', 90, '', 0.6, ['mermaid_ripe', 'mermaid_top', 'pearl_mermaid', 'sea_queen'], { magic: true, power: 1.2 }),
}
export const FISH_IDS = Object.keys(FISH) as FishId[]
const MAGIC = FISH_IDS.filter((f) => FISH[f].magic)
const PLAIN = FISH_IDS.filter((f) => !FISH[f].magic)

type RareInfo = { name: string; grade: 1 | 2 | 3 | 4; fame: number; color: string; desc: string; from: string }
const r = (fish: string, grade: 1 | 2 | 3 | 4, name: string, color: string, desc: string): RareInfo => ({
  name,
  grade,
  fame: [0, 2, 5, 25, 60][grade],
  color,
  desc,
  from: `${fish} 낚시${grade === 1 ? ' (고급)' : grade === 2 ? ' (최상급)' : grade === 4 ? ' (전설)' : ''}`,
})
export const FISH_RARES = {
  carp_ripe: r('붕어', 1, '통통한 붕어', '#c89048', '배가 불룩하다. 장터 할머니가 보자마자 웃는다.'),
  carp_top: r('붕어', 2, '금비늘 붕어', '#ffc040', '비늘 하나하나가 금화처럼 반짝인다.'),
  sakura_carp: r('붕어', 3, '벚꽃 붕어', '#ffb0c8', '벚꽃잎이 떨어지는 날에만 수면 가까이 올라온다.'),
  dragon_carp: r('붕어', 4, '용궁 붕어', '#5ad0d8', '용왕의 연못에서 헤엄치다 길을 잃었다. 수염이 살짝 길다.'),
  trout_ripe: r('송어', 1, '통통한 송어', '#d08a6a', '찬물에서 자라 살이 단단하다.'),
  trout_top: r('송어', 2, '무지개 송어', '#ff8ab4', '옆구리에 무지개 띠가 흐른다. 햇빛을 받으면 색이 바뀐다.'),
  falls_trout: r('송어', 3, '폭포 송어', '#7cc8f8', '폭포를 거슬러 오르다 구름 위까지 올라왔다고 한다.'),
  moon_trout: r('송어', 4, '달빛 송어', '#c8d8ff', '보름달 밤에만 통발에 든다. 물에서 꺼내도 은은하게 빛난다.'),
  salmon_ripe: r('연어', 1, '기름진 연어', '#f08a5a', '살이 주홍빛으로 꽉 찼다.'),
  salmon_top: r('연어', 2, '은빛 연어', '#d8e4f0', '은판처럼 매끈하다. 왕궁 요리사가 꼭 찾는 것.'),
  maple_salmon: r('연어', 3, '단풍 연어', '#e8603c', '가을 강을 따라 단풍잎과 함께 내려왔다.'),
  gold_salmon: r('연어', 4, '황금 연어', '#ffd23a', '황금빛 비늘을 단 연어. 한 마리면 마을 잔치를 연다.'),
  smelt_ripe: r('빙어', 1, '투명한 빙어', '#cfe8f8', '속이 훤히 비친다. 얼음 구멍 옆에서 바로 먹는 맛.'),
  smelt_top: r('빙어', 2, '수정 빙어', '#9ce0ff', '얼음 결정처럼 몸이 각져 있다.'),
  aurora_smelt: r('빙어', 3, '오로라 빙어', '#8af0c8', '겨울밤 하늘빛을 몸에 담았다.'),
  star_smelt: r('빙어', 4, '별빛 빙어', '#fff0a0', '떨어진 별 조각을 삼켰다는 빙어. 꼬리 끝이 반짝인다.'),
  merfish_ripe: r('비늘 물고기', 1, '반짝이는 비늘 물고기', '#8ad8e8', '인어가 떨군 비늘을 몸에 붙이고 다닌다.'),
  merfish_top: r('비늘 물고기', 2, '진주 비늘 물고기', '#f4ecff', '비늘마다 작은 진주가 박혀 있다.'),
  siren_fish: r('비늘 물고기', 3, '세이렌의 물고기', '#b48aff', '귀를 대면 노랫소리가 들린다. 오래 듣지 않는 게 좋다.'),
  mermaid_fish: r('비늘 물고기', 4, '인어 공주의 물고기', '#ff9ad0', '인어 공주가 아끼던 물고기. 돌려보내면 소원을 들어준다는 소문이 있다.'),
  seadrake_ripe: r('바다뱀', 1, '건강한 바다뱀 새끼', '#5ab890', '통발 안에서 몸을 똬리 틀고 자고 있었다.'),
  seadrake_top: r('바다뱀', 2, '푸른 비늘 바다뱀', '#3a8ce8', '비늘이 파도처럼 푸르다. 아직 작아서 귀엽다.'),
  storm_drake: r('바다뱀', 3, '폭풍 바다뱀', '#8a9ad8', '숨을 쉴 때마다 작은 번개가 튄다.'),
  leviathan: r('바다뱀', 4, '리바이어던 새끼', '#2c5ab8', '언젠가 바다를 가를 거대한 짐승의 새끼. 지금은 손바닥만 하다.'),
  goldfish_ripe: r('금붕어', 1, '통통한 금붕어', '#ff9a4a', '배가 동글동글. 꼬리를 흔들 때마다 물방울이 튄다.'),
  goldfish_top: r('금붕어', 2, '홍백 금붕어', '#ff6a5a', '빨강과 하양이 반반. 장터 아이들이 줄을 선다.'),
  veil_goldfish: r('금붕어', 3, '비단꼬리 금붕어', '#ffb0d8', '꼬리가 비단 치마처럼 하늘하늘. 헤엄치는 게 아니라 춤춘다.'),
  phoenix_goldfish: r('금붕어', 4, '불사조 금붕어', '#ffcc3a', '물속에서도 꼬리 끝이 불꽃처럼 타오른다. 손이 따뜻해진다.'),
  catfish_ripe: r('메기', 1, '수염 긴 메기', '#8a7a5a', '수염으로 날씨를 맞힌다는 소문이 있다. 대충 맞는다.'),
  catfish_top: r('메기', 2, '황금 수염 메기', '#d8b04a', '수염이 금실처럼 반짝인다. 본인도 알고 으스댄다.'),
  thunder_catfish: r('메기', 3, '천둥 메기', '#8a9ad8', '이 녀석이 뒤척이면 섬이 살짝 흔들린다.'),
  king_catfish: r('메기', 4, '호수의 왕 메기', '#5a4a3a', '이 호수에서 제일 오래 산 메기. 왕관 대신 수초를 쓰고 있다.'),
  eel_ripe: r('장어', 1, '기름진 장어', '#6a6a4a', '힘이 넘친다. 손에서 세 번은 빠져나간다.'),
  eel_top: r('장어', 2, '은빛 장어', '#c8d0d8', '은빛으로 매끈하다. 잡는 데만 반나절.'),
  spark_eel: r('장어', 3, '번쩍 장어', '#ffe36e', '몸에서 찌릿찌릿 전기가 흐른다. 고무장갑 필수.'),
  dragon_eel: r('장어', 4, '용 장어', '#3ac8a0', '용이 되기 직전의 장어. 이마에 뿔이 돋기 시작했다.'),
  puffer_ripe: r('복어', 1, '빵빵한 복어', '#e8d890', '건드리면 빵! 하고 부푼다. 표정이 늘 억울하다.'),
  puffer_top: r('복어', 2, '점박이 복어', '#f0c060', '점무늬가 별자리처럼 박혀 있다.'),
  balloon_puffer: r('복어', 3, '풍선 복어', '#ffb0c8', '너무 부풀어서 물 위로 둥실 떠올랐다. 날 수도 있을 것 같다.'),
  moon_puffer: r('복어', 4, '보름달 복어', '#fff4b0', '보름달처럼 둥글고 환하다. 밤이면 호수가 밝아진다.'),
  seahorse_ripe: r('해마', 1, '꼬리 감는 해마', '#f0b060', '꼬리로 수초를 꼭 잡고 놓지 않는다.'),
  seahorse_top: r('해마', 2, '금빛 해마', '#ffd23a', '작은 황금 체스 말 같다. 왕자님이 탐낸다.'),
  coral_seahorse: r('해마', 3, '산호 해마', '#ff8a8a', '몸이 산호 가지처럼 돋았다. 숨바꼭질 1등.'),
  sea_knight: r('해마', 4, '바다 기사 해마', '#7ab0f0', '작은 투구를 썼다. 호수의 평화를 지킨다고 한다.'),
  jellyfish_ripe: r('해파리', 1, '말랑 해파리', '#c8e8ff', '만지면 말랑말랑. 쏘지는 않는다 (아마도).'),
  jellyfish_top: r('해파리', 2, '분홍 해파리', '#ffb8e0', '분홍빛 우산을 펼친 것 같다.'),
  lantern_jelly: r('해파리', 3, '등불 해파리', '#fff08a', '속에 작은 불이 켜져 있다. 밤 낚시의 친구.'),
  galaxy_jelly: r('해파리', 4, '은하 해파리', '#8a6af0', '몸속에 별이 떠다닌다. 들여다보면 우주가 보인다.'),
  octopus_ripe: r('문어', 1, '힘센 문어', '#e8806a', '여덟 다리로 낚싯대를 붙잡고 버텼다.'),
  octopus_top: r('문어', 2, '보랏빛 문어', '#b070d8', '기분에 따라 색이 바뀐다. 지금은 신났다.'),
  ink_master: r('문어', 3, '먹물 서예 문어', '#3a3a4a', '먹물로 글씨를 쓴다. 꽤 명필이다.'),
  kraken_baby: r('문어', 4, '크라켄 새끼', '#5a3ab0', '언젠가 배를 삼킬 전설의 괴물. 지금은 찻잔만 하다.'),
  ray_ripe: r('가오리', 1, '넓적 가오리', '#a8a890', '바닥에 납작 엎드려 있다가 걸렸다. 웃는 얼굴이 배에 있다.'),
  ray_top: r('가오리', 2, '푸른 점 가오리', '#5ab0e0', '등에 푸른 점이 별처럼 박혔다.'),
  night_ray: r('가오리', 3, '밤하늘 가오리', '#2a3a6a', '날개를 펴면 밤하늘 같다. 별똥별 무늬가 흐른다.'),
  sky_ray: r('가오리', 4, '하늘 나는 가오리', '#9ae0ff', '물 밖으로 날아올라 구름 위를 헤엄친다는 가오리.'),
  angler_ripe: r('아귀', 1, '입 큰 아귀', '#7a6a5a', '입이 몸의 반이다. 못생겼는데 맛은 최고.'),
  angler_top: r('아귀', 2, '반딧불 아귀', '#c8e06a', '머리 위 등불이 반딧불처럼 깜빡인다.'),
  lamp_angler: r('아귀', 3, '심해 등불 아귀', '#6ae0e0', '깊은 바다에서 길 잃은 물고기를 꾀어 왔다.'),
  abyss_angler: r('아귀', 4, '심연의 아귀', '#2a1a4a', '빛 한 점 없는 심연에서 왔다. 등불만 별처럼 빛난다.'),
  sunfish_ripe: r('개복치', 1, '멍한 개복치', '#c8d0d8', '세상 걱정 없는 표정. 잡혀서 조금 놀랐다.'),
  sunfish_top: r('개복치', 2, '은빛 개복치', '#e8eef4', '거울처럼 반짝인다. 근데 여전히 멍하다.'),
  sun_sunfish: r('개복치', 3, '햇살 개복치', '#ffd86a', '햇볕을 쬐러 수면에 누워 있다가 걸렸다.'),
  saint_sunfish: r('개복치', 4, '천수 개복치', '#ffffff', '백 년을 살았다는 개복치. 무슨 일에도 놀라지 않는다.'),
  shark_ripe: r('상어', 1, '아기 상어', '#8aa0b8', '호수에 웬 상어? 이빨이 아직 젖니다.'),
  shark_top: r('상어', 2, '은빛 상어', '#c8d8e8', '은빛 지느러미가 칼날처럼 빛난다.'),
  hammer_shark: r('상어', 3, '망치머리 상어', '#7a8a9a', '머리가 망치처럼 생겼다. 대장장이가 탐낸다.'),
  megalodon: r('상어', 4, '메갈로돈', '#3a4a6a', '고대 바다의 왕. 어떻게 이 호수에 있었는지 아무도 모른다.'),
  mermaid_ripe: r('인어', 1, '수줍은 인어', '#8ad8e8', '낚싯줄을 장난삼아 당겼다가 딸려 왔다. 얼굴이 빨개졌다.'),
  mermaid_top: r('인어', 2, '노래하는 인어', '#ff9ad0', '노래를 들으면 하루 피로가 싹 풀린다.'),
  pearl_mermaid: r('인어', 3, '진주 인어', '#f4ecff', '머리카락에 진주가 주렁주렁. 하나 줄까 고민 중이다.'),
  sea_queen: r('인어', 4, '바다의 여왕', '#5a8ae8', '바다를 다스리는 인어 여왕. 농부님께 감사의 인사를 하러 들렀다.'),
} satisfies Record<string, RareInfo>
export type FishRareId = keyof typeof FISH_RARES

export const FISHERY_LEVEL = 18
export const FISHERY_PRICE = 2000

/** 미끼: 상점에서 사서 어장에서 끼운다. 던질 때마다 하나씩 쓴다. luck: 좋은 등급 배수, magic: 판타지 물고기가 물 확률 (더하기), rare: 드문 어종이 물 배수. */
export type BaitId = 'worm' | 'shiny' | 'magic'
export const BAIT_IDS: BaitId[] = ['worm', 'shiny', 'magic']
export const BAITS: Record<BaitId, { name: string; sprite: 'bait_worm' | 'bait_shiny' | 'bait_magic'; price: number; pack: number; luck: number; magic: number; rare: number; note: string }> = {
  worm: { name: '지렁이 미끼', sprite: 'bait_worm', price: 30, pack: 10, luck: 1.3, magic: 0, rare: 1.3, note: '좋은 등급 +30%' },
  shiny: { name: '반짝이 미끼', sprite: 'bait_shiny', price: 120, pack: 10, luck: 1.8, magic: 0.02, rare: 2, note: '좋은 등급 +80%, 드문 어종 2배' },
  magic: { name: '마법 미끼', sprite: 'bait_magic', price: 400, pack: 5, luck: 2.5, magic: 0.12, rare: 3, note: '좋은 등급 2.5배, 판타지 물고기 잘 문다' },
}

/** rodFree: 광고로 받은 기력 없이 던지기 남은 수. baits: 가진 미끼 수, baitOn: 끼운 미끼.
 * pond · traps · bait · lastBait: 옛 그물 · 통발 저장 (쓰지 않음). */
export type FisheryState = {
  open: boolean
  rodFree?: number
  baits?: Partial<Record<BaitId, number>>
  baitOn?: BaitId | null
  /** 어종마다 낚은 가장 큰 크기 (cm). */
  records?: Partial<Record<FishId, number>>
  /** 오늘의 낚시 대회 (없으면 null). */
  tourney?: Tourney | null
  pond?: unknown
  traps?: unknown[]
  bait?: Record<string, number>
  lastBait?: unknown[]
}
export const emptyFishery = (): FisheryState => ({ open: false })

/* ---------- 낚싯대 ---------- */

/** 찌가 가라앉기까지 기다리는 시간 (ms). */
export const ROD_WAIT: [number, number] = [1000, 4000]
/** 찌가 가라앉은 뒤 당길 수 있는 시간 (ms): 좋은 등급일수록 짧다 (손맛). */
export const rodWindow = (rank: number) => Math.max(380, 760 - rank * 55)

/** 낚싯대에 무는 물고기: 어종마다 잘 무는 정도가 다르고, 제철이면 더 잘 문다. 아주 가끔 판타지 물고기 (안개 낀 날 더). */
export function rodFish(season: string, rnd: () => number = Math.random, magicBonus = 0, rareMul = 1, favor?: FishId): FishId {
  if (rnd() < 0.04 + magicBonus) {
    const w = MAGIC.map((f) => FISH[f].weight)
    return pickWeighted(MAGIC, w, rnd)
  }
  // 제철이면 세 배, 철 지난 물고기는 반만, 철을 안 타는 건 그대로.
  // rareMul: 드문 어종 (잘 안 무는 것) 이 더 잘 문다 (좋은 미끼).
  // favor: 낚시 대회 대상 어종은 네 배 잘 문다.
  const w = PLAIN.map((f) => FISH[f].weight * (FISH[f].season === season ? 3 : FISH[f].season ? 0.5 : 1) * (FISH[f].weight < 10 ? rareMul : 1) * (f === favor ? 4 : 1))
  return pickWeighted(PLAIN, w, rnd)
}
function pickWeighted<T>(items: T[], weights: number[], rnd: () => number): T {
  let r = rnd() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]
    if (r <= 0) return items[i]
  }
  return items[items.length - 1]
}
/** 걸린 물고기의 힘: 퍼덕일 때 장력이 오르는 빠르기 · 놓쳤을 때 도망가는 빠르기 (좋은 등급일수록 세다). */
export const fishPull = (rank: number) => 0.7 + Math.min(10, rank) * 0.08
/** 퍼덕이는 시간 (ms): 좋은 등급일수록 오래. */
export const struggleMs = (rank: number): [number, number] => [500, 800 + Math.min(10, rank) * 150]
/** 물고기 그림자 크기 칸 (0 작음 ~ 4 아주 큼): 일반 · 고급 · 최상급 · 희귀 · 전설 이상 (gradeRank 기준). */
export const shadowSize = (rank: number) => (rank <= 0 ? 0 : rank <= 2 ? 1 : rank <= 7 ? 2 : rank <= 9 ? 3 : 4)

/** 낚시터: 부두 · 왼쪽 물가 · 오른쪽 물가. 날마다 한 곳이 물때가 좋다 (좋은 등급 1.5배, 판타지 물고기 조금 더, 빨리 문다). */
export type SpotId = 'dock' | 'west' | 'east'
export const SPOT_IDS: SpotId[] = ['dock', 'west', 'east']
export const SPOT_NAME: Record<SpotId, string> = { dock: '부두', west: '갈대 물가', east: '바위 물가' }
export const hotSpot = (day: number): SpotId => SPOT_IDS[(day * 7 + 3) % SPOT_IDS.length]
export const HOT_LUCK = 1.5
export const HOT_MAGIC = 0.04

/* ---------- 크기 기록 ---------- */

/** 어종마다 크기 범위 (cm). 인어는 키. */
export const FISH_SIZE: Record<FishId, [number, number]> = {
  carp: [18, 45], trout: [25, 62], salmon: [50, 105], smelt: [8, 16], goldfish: [8, 22], catfish: [40, 130],
  eel: [40, 115], puffer: [15, 42], seahorse: [8, 22], jellyfish: [15, 55], octopus: [40, 160], ray: [60, 220],
  angler: [40, 120], sunfish: [100, 320], shark: [100, 420], merfish: [30, 65], seadrake: [60, 220], mermaid: [120, 185],
}
/** 낚은 한 마리의 크기: 좋은 등급일수록 큰 쪽으로 치우친다. */
export function rollSize(fish: FishId, rank: number, rnd: () => number = Math.random) {
  const [lo, hi] = FISH_SIZE[fish]
  const u = rnd() ** (1 / (1 + Math.min(10, rank) * 0.35))
  return Math.round(lo + (hi - lo) * u)
}

/* ---------- 낚시 대회 ---------- */

/** 7일마다 낚시 대회: 대상 어종 하나를 가장 크게 낚은 사람이 이긴다. 다음 날 아침 상을 준다. */
export const TOURNEY_EVERY = 7
export const isTourneyDay = (day: number) => day % TOURNEY_EVERY === 0
export type Tourney = { day: number; fish: FishId; rivals: { who: string; size: number }[]; best: number }
const RIVALS = ['낚시꾼 바우', '그물장이 미라', '막내 광부 콩이']
/** 대회 상: 1 · 2 · 3등, 그 밖은 참가상 (한 마리라도 낚았을 때). */
export const TOURNEY_PRIZES: { gold: number; diamonds: number; label: string }[] = [
  { gold: 600, diamonds: 5, label: '1등' },
  { gold: 300, diamonds: 0, label: '2등' },
  { gold: 150, diamonds: 0, label: '3등' },
  { gold: 40, diamonds: 0, label: '참가상' },
]
/** 그날의 대회 열기: 대상은 그 철에 잘 무는 (흔함 · 가끔) 어종 중 하나, 경쟁자 셋의 기록도 정해 둔다. */
export function makeTourney(day: number, season: string, rnd: () => number = Math.random): Tourney {
  const pool = PLAIN.filter((f) => FISH[f].weight >= 4 && (!FISH[f].season || FISH[f].season === season))
  const fish = pool[Math.floor(rnd() * pool.length)]
  const rivals = RIVALS.map((who) => ({ who, size: rollSize(fish, Math.floor(rnd() * 4), rnd) })).sort((a, b) => b.size - a.size)
  return { day, fish, rivals, best: 0 }
}
/** 내 기록의 순위 (0 = 1등). 한 마리도 못 낚았으면 -1. */
export const tourneyRank = (t: Tourney) => (t.best <= 0 ? -1 : t.rivals.filter((r) => r.size > t.best).length)
