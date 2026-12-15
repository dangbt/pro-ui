import type { ReactNode } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '../button'
import { Tooltip } from '../tooltip'
import { Menu, type MenuItemDef } from '../menu'
import { cn } from '../../lib/cn'

/**
 * One row action. `label` is required even though inline actions render as
 * icons: it is the tooltip, the accessible name, and the text in the overflow menu.
 */
export interface RowActionDef {
  key: string
  label: string
  icon: ReactNode
  onPress: () => void
  /** Destructive action — red icon inline, red item in the overflow menu. */
  danger?: boolean
  disabled?: boolean
  /** Drop the action for this row (e.g. no permission / wrong status). */
  hidden?: boolean
}

export interface RowActionsProps {
  actions: RowActionDef[]
  /**
   * Max icon slots in the cell, the "⋯" button included. With more actions
   * than this, the first `maxInline - 1` stay inline and the rest go into "⋯",
   * so the column width never grows past `maxInline` icons.
   * @default 3
   */
  maxInline?: number
  /** Tooltip / accessible name of the "⋯" button. @default 'More actions' */
  moreLabel?: string
  className?: string
}

const iconBtnCls = '!px-0 w-[var(--sz)] text-fg-muted hover:text-fg'

/**
 * The standard row-actions cell for ProTable: icon buttons with a tooltip,
 * overflowing into a "⋯" menu (icon + text). Use it — or `column.actions` —
 * instead of ad-hoc text buttons so every table's action column looks the same.
 */
export function RowActions({
  actions,
  maxInline = 3,
  moreLabel = 'More actions',
  className,
}: RowActionsProps) {
  const visible = actions.filter(a => !a.hidden)
  if (visible.length === 0) return null

  const slots = Math.max(1, maxInline)
  const overflowing = visible.length > slots
  const inline = overflowing ? visible.slice(0, slots - 1) : visible
  const rest = overflowing ? visible.slice(slots - 1) : []

  const menuItems: MenuItemDef[] = rest.map(a => ({
    id: a.key,
    label: a.label,
    icon: a.icon,
    danger: a.danger,
    disabled: a.disabled,
  }))

  return (
    <div
      className={cn('inline-flex items-center justify-end gap-0.5', className)}
      onClick={e => e.stopPropagation()}
    >
      {inline.map(a => (
        <Tooltip key={a.key} content={a.label} placement="top">
          <Button
            variant="ghost"
            size="sm"
            aria-label={a.label}
            isDisabled={a.disabled}
            onPress={a.onPress}
            className={cn(iconBtnCls, a.danger && 'text-danger-600 hover:text-danger-600 hover:bg-danger-50')}
          >
            <span className="inline-flex h-4 w-4 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">
              {a.icon}
            </span>
          </Button>
        </Tooltip>
      ))}
      {rest.length > 0 && (
        <Menu
          aria-label={moreLabel}
          items={menuItems}
          onAction={key => rest.find(a => a.key === key)?.onPress()}
          trigger={
            <Tooltip content={moreLabel} placement="top">
              <Button variant="ghost" size="sm" aria-label={moreLabel} className={iconBtnCls}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </Tooltip>
          }
        />
      )}
    </div>
  )
}
