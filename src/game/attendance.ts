// 매일 출석: 실제 날짜로 하루 한 번 보상. 이어서 오면 다음 칸, 하루라도 빠지면 처음부터. 7일째는 다이아 5개.

export type Reward = { gold?: number; diamonds?: number }
export const ATTEND_REWARDS: Reward[] = [{ gold: 100 }, { gold: 200 }, { diamonds: 1 }, { gold: 300 }, { diamonds: 2 }, { gold: 500 }, { diamonds: 5 }]

/** last: 마지막으로 받은 날 (YYYY-MM-DD), day: 그날 받은 칸 (1~7), streak: 빠짐없이 이어 온 날 수. */
export type Attendance = { last: string | null; day: number; streak?: number }
/** 21일 연속 출석할 때마다 (21 · 42 · 63…) 출석으로만 받는 씨앗. */
export const STREAK_SEED = { every: 21, crop: 'melon', n: 5 } as const
/** 오늘 받으면 몇 일째 연속인지 (옛 세이브는 이어 온 칸 수부터 센다). */
export const nextStreak = (a: Attendance, today: string) => (a.last === yesterdayOf(today) ? (a.streak ?? a.day) + 1 : 1)
/** 지금까지 이어 온 연속 출석 (어제나 오늘 받지 않았으면 0). */
export const currentStreak = (a: Attendance, today: string) => (a.last === today || a.last === yesterdayOf(today) ? (a.streak ?? a.day) : 0)
export const emptyAttendance = (): Attendance => ({ last: null, day: 0 })

const pad = (n: number) => String(n).padStart(2, '0')
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayKey = () => dateKey(new Date())
const yesterdayOf = (today: string) => {
  const [y, m, d] = today.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d - 1))
}
export const canAttend = (a: Attendance, today: string) => a.last !== today
/** 오늘 받을 칸 (1~7): 어제 받았으면 이어서, 아니면 처음부터. */
export const nextAttendDay = (a: Attendance, today: string) => (a.last === yesterdayOf(today) ? (a.day % 7) + 1 : 1)
export const rewardText = (r: Reward) => [r.gold ? `${r.gold}G` : '', r.diamonds ? `다이아 ${r.diamonds}개` : ''].filter(Boolean).join(' · ')
