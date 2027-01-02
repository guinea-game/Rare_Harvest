import { memo, useLayoutEffect, useMemo, useRef, type ComponentType } from 'react'

/** 한 단계 얕게 같은지 (배열 · 객체는 안쪽 값을 === 로). */
const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i])
  if (a && b && typeof a === 'object' && typeof b === 'object' && !('$$typeof' in a)) {
    const ka = Object.keys(a)
    return ka.length === Object.keys(b).length && ka.every((k) => (a as Record<string, unknown>)[k] === (b as Record<string, unknown>)[k])
  }
  return false
}

/**
 * 부모가 다시 그려져도 값이 안 바뀌었으면 다시 그리지 않는 컴포넌트.
 * 함수 prop 은 늘 같은 대리 함수로 넘기고, 불리는 순간 최신 함수를 부른다 (묵은 값을 쓰지 않는다).
 * 매 렌더 새로 만드는 스타일 · 작은 객체도 안쪽 값이 같으면 같다고 본다.
 */
export function live<P extends object>(C: ComponentType<P>) {
  const Inner = memo(C, (p, n) => (Object.keys({ ...p, ...n }) as (keyof P)[]).every((k) => same(p[k], n[k])))
  function Live(props: P) {
    const latest = useRef(props)
    useLayoutEffect(() => {
      latest.current = props
    })
    const rec = props as Record<string, unknown>
    const fnKeys = Object.keys(rec)
      .filter((k) => typeof rec[k] === 'function')
      .join(',')
    const proxies = useMemo(
      () =>
        Object.fromEntries(
          fnKeys
            .split(',')
            .filter(Boolean)
            .map((k) => [k, (...a: unknown[]) => (latest.current as Record<string, (...x: unknown[]) => unknown>)[k]?.(...a)]),
        ),
      [fnKeys],
    )
    return <Inner {...props} {...proxies} />
  }
  Live.displayName = `Live(${C.displayName ?? C.name})`
  return Live
}
