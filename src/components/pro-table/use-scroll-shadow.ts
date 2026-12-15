import { useEffect, type RefObject } from 'react'

/**
 * Marks the horizontal scroll container with `data-overflow-left` /
 * `data-overflow-right` while columns are hidden past that edge. Pinned
 * columns read these (via `group-data-*`) to show an edge shadow, so users can
 * tell there is more content scrolled underneath. Writes attributes directly
 * — no React state, no re-render on scroll.
 */
export function useScrollShadow(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      // 1px slack: fractional widths can leave scrollLeft a hair short of max
      el.toggleAttribute('data-overflow-left', el.scrollLeft > 1)
      el.toggleAttribute('data-overflow-right', max - el.scrollLeft > 1)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(el)
    const table = el.firstElementChild
    if (table) ro?.observe(table)
    return () => {
      el.removeEventListener('scroll', update)
      ro?.disconnect()
    }
  }, [ref])
}
