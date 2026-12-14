import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import type { ProTableProps } from './types'
import { computeFitHeight } from './fit-height'

type StickyProp = ProTableProps<object>['sticky']

interface UseStickyOptions {
  sticky: StickyProp
}

export function useSticky({ sticky }: UseStickyOptions) {
  const stickyEnabled = !!sticky
  const stickyOffsetTop = typeof sticky === 'object' ? (sticky.offsetTop ?? 0) : 0
  const stickyWindowScroll = typeof sticky === 'object' && !!sticky.windowScroll

  // maxHeight mode
  const stickyMaxHeight =
    typeof sticky === 'object' && sticky.maxHeight != null
      ? typeof sticky.maxHeight === 'number'
        ? `${sticky.maxHeight}px`
        : sticky.maxHeight
      : undefined

  // `maxHeight: 'fit'` → auto-compute height to fill viewport
  const fitEnabled = stickyMaxHeight === 'fit'
  const scrollRef = useRef<HTMLDivElement>(null)
  /** Outermost element of the ProTable — measured so pagination/borders/layout padding stay visible. */
  const rootRef = useRef<HTMLDivElement>(null)
  const [fitMaxHeight, setFitMaxHeight] = useState<string>()

  useLayoutEffect(() => {
    if (!fitEnabled) return
    const compute = () => {
      const el = scrollRef.current
      const root = rootRef.current
      if (!el || !root) return
      const next = `${computeFitHeight(el, root)}px`
      setFitMaxHeight((prev) => (prev === next ? prev : next))
    }
    compute()
    window.addEventListener('resize', compute)
    const ro = new ResizeObserver(compute)
    ro.observe(document.body)
    // Pagination mounts / wraps after data loads, the search form collapses… — none of it
    // resizes <body> in an app shell that scrolls <main>, so watch the table itself too.
    if (rootRef.current) ro.observe(rootRef.current)
    if (rootRef.current?.parentElement) ro.observe(rootRef.current.parentElement)
    return () => {
      window.removeEventListener('resize', compute)
      ro.disconnect()
    }
  }, [fitEnabled])

  const effectiveMaxHeight = fitEnabled ? fitMaxHeight : stickyMaxHeight

  // ─── Window-scroll sticky mode ───
  const wsSentinelRef = useRef<HTMLDivElement>(null)
  const wsWrapperRef = useRef<HTMLDivElement>(null)
  const wsTableRef = useRef<HTMLTableElement>(null)
  const [wsIsSticky, setWsIsSticky] = useState(false)
  const [wsScrollLeft, setWsScrollLeft] = useState(0)
  const [wsStyle, setWsStyle] = useState<React.CSSProperties>({})
  const [wsTableWidth, setWsTableWidth] = useState<number>()

  // IntersectionObserver: detect when sentinel leaves viewport
  useEffect(() => {
    if (!stickyWindowScroll) return
    const sentinel = wsSentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      ([entry]) => setWsIsSticky(!entry.isIntersecting),
      { threshold: 0, rootMargin: `-${stickyOffsetTop}px 0px 0px 0px` },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [stickyWindowScroll, stickyOffsetTop])

  // Sync fixed header position with wrapper bounds
  const wsSyncPosition = useCallback(() => {
    const wrapper = wsWrapperRef.current
    if (!wrapper) return
    const rect = wrapper.getBoundingClientRect()
    setWsStyle({
      position: 'fixed',
      top: stickyOffsetTop,
      left: rect.left,
      width: rect.width,
      zIndex: 50,
      overflow: 'hidden',
      pointerEvents: 'none',
    })
    const table = wsTableRef.current
    if (table) {
      const width = table.offsetWidth
      setWsTableWidth((prev) => (prev === width ? prev : width))
    }
  }, [stickyOffsetTop])

  // When sticky active: listen to resize/scroll to keep position synced, and observe
  // the table so the cloned header width tracks the real table (from state, not a ref
  // read during render). useLayoutEffect (like the fit-height effect above) so the
  // width and fixed-position style are committed before paint, avoiding a flash of the
  // clone at the wrong width / without `position: fixed` on its first frame.
  useLayoutEffect(() => {
    if (!stickyWindowScroll || !wsIsSticky) return
    wsSyncPosition()
    window.addEventListener('resize', wsSyncPosition)
    window.addEventListener('scroll', wsSyncPosition)
    const table = wsTableRef.current
    let ro: ResizeObserver | undefined
    if (table) {
      ro = new ResizeObserver(wsSyncPosition)
      ro.observe(table)
    }
    return () => {
      window.removeEventListener('resize', wsSyncPosition)
      window.removeEventListener('scroll', wsSyncPosition)
      ro?.disconnect()
    }
  }, [stickyWindowScroll, wsIsSticky, wsSyncPosition])

  // Track horizontal scroll of wrapper
  const wsHandleScroll = useCallback(() => {
    const wrapper = wsWrapperRef.current
    if (!wrapper) return
    setWsScrollLeft(wrapper.scrollLeft)
    if (wsIsSticky) wsSyncPosition()
  }, [wsIsSticky, wsSyncPosition])

  return {
    stickyEnabled,
    stickyOffsetTop,
    stickyWindowScroll,
    stickyMaxHeight,
    effectiveMaxHeight,
    scrollRef,
    rootRef,
    wsSentinelRef,
    wsWrapperRef,
    wsTableRef,
    wsIsSticky,
    wsScrollLeft,
    wsTableWidth,
    wsStyle,
    wsHandleScroll,
  }
}
