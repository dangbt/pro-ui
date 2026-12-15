import { useState, useRef } from 'react'
import { Pin, PinOff } from 'lucide-react'
import type { Column } from '@tanstack/react-table'
import { cn } from '../../lib/cn'
import { PortalMenu } from './portal-menu'

export function PinMenu<T>({ column }: { column: Column<T, unknown> }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const pinned = column.getIsPinned()

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation()
    setOpen(v => !v)
  }

  return (
    <div className="relative opacity-0 group-hover:opacity-100 transition-opacity">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        className={cn(
          'flex items-center rounded p-0.5 transition-colors',
          pinned
            ? 'text-primary hover:text-primary-600'
            : 'text-fg-disabled hover:text-fg-2',
        )}
        title={pinned ? 'Pinned' : 'Pin column'}
      >
        {pinned ? <Pin className="w-3 h-3" /> : <PinOff className="w-3 h-3" />}
      </button>
      <PortalMenu
        open={open}
        onClose={() => setOpen(false)}
        triggerRef={triggerRef}
        anchor="left"
        className="min-w-[120px] rounded-[var(--base-radius)] border border-border bg-surface shadow-lg py-1"
      >
        {pinned !== 'left' && (
          <button
            type="button"
            onClick={() => { column.pin('left'); setOpen(false) }}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-fg-2 hover:bg-surface-subtle text-left"
          >
            <Pin className="w-3 h-3 rotate-45" /> Pin left
          </button>
        )}
        {pinned !== 'right' && (
          <button
            type="button"
            onClick={() => { column.pin('right'); setOpen(false) }}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-fg-2 hover:bg-surface-subtle text-left"
          >
            <Pin className="w-3 h-3 -rotate-45" /> Pin right
          </button>
        )}
        {pinned && (
          <button
            type="button"
            onClick={() => { column.pin(false); setOpen(false) }}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-fg-2 hover:bg-surface-subtle text-left"
          >
            <PinOff className="w-3 h-3" /> Unpin
          </button>
        )}
      </PortalMenu>
    </div>
  )
}

export function getPinnedStyle(column: Column<unknown, unknown>) {
  const pinned = column.getIsPinned()
  if (!pinned) return undefined
  return {
    left: pinned === 'left' ? `${column.getStart('left')}px` : undefined,
    right: pinned === 'right' ? `${column.getAfter('right')}px` : undefined,
  }
}

export function getPinnedCls(column: Column<unknown, unknown>, bg: string) {
  const pinned = column.getIsPinned()
  if (!pinned) return ''
  // Edge shadow on the column that borders the scrolling area, shown only while
  // columns are hidden on that side (data-overflow-* set by useScrollShadow on
  // the `group/pt-scroll` container).
  const edgeLeft = pinned === 'left' && column.getIsLastColumn('left')
  const edgeRight = pinned === 'right' && column.getIsFirstColumn('right')
  return cn(
    `sticky z-[1] ${bg}`,
    (edgeLeft || edgeRight) &&
      'after:pointer-events-none after:absolute after:inset-y-0 after:w-3 after:opacity-0 after:transition-opacity after:duration-150 after:content-[""]',
    edgeLeft &&
      'after:right-0 after:translate-x-full after:shadow-[inset_10px_0_8px_-8px_rgba(0,0,0,0.16)] group-data-[overflow-left]/pt-scroll:after:opacity-100',
    edgeRight &&
      'after:left-0 after:-translate-x-full after:shadow-[inset_-10px_0_8px_-8px_rgba(0,0,0,0.16)] group-data-[overflow-right]/pt-scroll:after:opacity-100',
  )
}
