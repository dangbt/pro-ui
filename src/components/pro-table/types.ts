import type { ReactNode } from 'react'
import type { Size } from '../../lib/size'
import type { RowActionDef } from './row-actions'

export type { Size }

export interface BulkActionDef<T extends object = object> {
  label: ReactNode
  onClick: (selectedKeys: string[], selectedRows: T[]) => void
  danger?: boolean
}

export type ValueType =
  | 'text'
  | 'number'
  | 'date'
  | 'dateRange'
  | 'select'
  | 'money'
  | 'custom'
  /** Action column — auto-hidden from search form and column toggle, render bypasses renderValue */
  | 'option'

export type ValueEnumItem =
  | string
  | { text: string; color?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' }

export type ValueEnum = Record<string, ValueEnumItem>

/**
 * Imperative handle exposed via `actionRef` for programmatic table control.
 */
export interface ProTableActions {
  /**
   * Re-fetch data on the current page, preserving sort, search, and params.
   * No-op in client mode.
   */
  reload: () => void
  /**
   * Re-fetch data and reset to page 1, preserving sort, search, and params.
   * No-op in client mode.
   */
  reloadAndReset: () => void
  /**
   * Clear search form values and reset to page 1 (re-fetches in server mode).
   */
  reset: () => void
  /**
   * Clear row selection state (calls `onChange` with empty selection).
   */
  clearSelected: () => void
}

/**
 * Configuration for the search form behavior and text.
 */
export interface SearchConfig {
  /** Start collapsed when more than `collapsedRows` rows. @default true */
  defaultCollapsed?: boolean
  /** Number of rows to show when collapsed. @default 1 */
  collapsedRows?: number
  /** Number of fields that must exist before collapse toggle appears. @default 3 */
  collapseThreshold?: number
  /** Explicit number of fields to show when collapsed (overrides collapsedRows × 4). */
  visibleFields?: number
  /** Text for the search button. @default 'Search' */
  searchText?: string
  /** Text for the reset button. @default 'Reset' */
  resetText?: string
  /** Text for "expand" link when collapsed. @default 'Expand' */
  expandText?: string
  /** Text for "collapse" link when expanded. @default 'Collapse' */
  collapseText?: string
}

/**
 * Customizable text strings for i18n support across ProTable.
 * All keys are optional — defaults are English strings.
 */
export interface ProTableTexts {
  // Search form
  search?: string
  reset?: string
  expand?: string
  collapse?: string
  /** Placeholder prefix for select fields, e.g. "All" → "All Status". @default 'All' */
  all?: string
  // Toolbar
  columns?: string
  refresh?: string
  // Pagination
  /** Template for total, use {total} as placeholder. @default 'Total {total} records' */
  total?: string
  /** Template for page size selector. @default '{size} / page' */
  pageSize?: string
  // Empty state
  noData?: string
  loading?: string
  /** Tooltip / label of the "⋯" overflow button in `column.actions`. @default 'More actions' */
  moreActions?: string
  failedToLoad?: string
  retry?: string
  // Bulk actions
  /** Template for selection count, use {count} as placeholder. @default '{count} selected' */
  selected?: string
  clear?: string
}

export interface ProColumnType<T> {
  /**
   * Column header. Can be a string or ReactNode. For column toggle functionality,
   * a string `key` or `dataIndex` is used as the display label when `title` is a ReactNode.
   */
  title: ReactNode
  dataIndex?: keyof T & string
  key?: string
  valueType?: ValueType
  valueEnum?: ValueEnum
  /** hide from search form */
  hideInSearch?: boolean
  /** hide from table by default */
  hideInTable?: boolean
  /** prevent this column from being hidden via the column toggle */
  disableHiding?: boolean
  /** allow this column to be pinned left/right */
  pinnable?: boolean
  /**
   * Pin this column by default (sticky while scrolling horizontally).
   * Typical use: `fixed: 'right'` on the trailing actions column.
   * Independent of `pinnable` — a fixed column needs no pin menu.
   */
  fixed?: 'left' | 'right'
  /**
   * Row actions for the trailing action column — the standard pattern: icon
   * buttons with tooltip, overflowing into a "⋯" menu (see `RowActions`).
   * Prefer this over a `render` that hand-builds text buttons.
   * Ignored when `render` is set.
   * @example
   * { title: '', key: 'actions', valueType: 'option', fixed: 'right',
   *   actions: row => [
   *     { key: 'edit', label: 'Edit', icon: <Pencil />, onPress: () => edit(row) },
   *     { key: 'delete', label: 'Delete', icon: <Trash2 />, danger: true, onPress: () => del(row) },
   *   ] }
   */
  actions?: (record: T, index: number) => RowActionDef[]
  /** Max icon slots for `actions`, the "⋯" button included. @default 3 */
  actionsMaxInline?: number
  /** custom cell renderer — overrides valueType */
  render?: (value: unknown, record: T, index: number) => ReactNode
  sortable?: boolean
  width?: number | string
  align?: 'left' | 'center' | 'right'
  /**
   * Truncate cell content with CSS text-overflow: ellipsis.
   * When enabled, hovering shows the full value in a native title tooltip.
   */
  ellipsis?: boolean
  /**
   * Custom tooltip content shown next to the column header title.
   * Useful for explaining what the column means or how values are calculated.
   */
  tooltip?: ReactNode
}

export interface QueryParams {
  current: number
  pageSize: number
  sort?: string
  order?: 'asc' | 'desc'
  [key: string]: unknown
}

export interface RequestResult<T> {
  data: T[]
  total: number
  success: boolean
}

/**
 * Sort state for the table.
 */
export interface SortState {
  /** The column's dataIndex or key to sort by. */
  field: string
  /** Sort direction. */
  order: 'asc' | 'desc'
}

export interface ProTableProps<T extends object> {
  /**
   * Column definitions for the table. ProTable internally memoizes the built column
   * structure by *value* (not reference identity), so passing an inline array literal
   * on every render is cheap and does **not** cause cell remounts.
   *
   * **Do not** wrap `columns` in `useMemo` or declare it at module scope if any column's
   * `render` function closes over component state or props. A frozen array means frozen
   * closures — cells will read stale values forever. This is the only remaining cause of
   * the "render doesn't see updated state" symptom.
   *
   * A module-scope or `useMemo(…, [])` array is safe only when no `render` reads anything
   * from the component's scope.
   */
  columns: ProColumnType<T>[]
  /**
   * Server-side data fetcher. Mutually exclusive with `dataSource`.
   * Called on every page/sort/search change, and whenever `params` changes.
   *
   * The function itself is held in a ref, so replacing it does **not** refetch — filters
   * that live outside the table must be passed through `params`, not captured in a closure.
   */
  request?: (params: QueryParams) => Promise<RequestResult<T>>
  /**
   * External filters owned by the page (search box, tabs, date range, URL query).
   * Merged into the argument passed to `request`, and a refetch is triggered whenever
   * their values change — resetting to the first page, since a new filter means a new
   * result set. Compared by value, so an inline object literal is safe.
   *
   * Ignored in client-side (`dataSource`) mode.
   */
  params?: Record<string, unknown>
  /**
   * Refetch the page the user is on whenever this value changes — unlike `params`, it does
   * not send them back to page 1, because the result set is the same one, just newer.
   *
   * This is the "reload what I'm looking at" input: bump it after a mutation, on a poll
   * tick, or from a cache-invalidation signal. Restricted to a primitive on purpose —
   * compared with `Object.is`, so an object literal would refetch on every render.
   *
   * Ignored in client-side (`dataSource`) mode.
   */
  refreshToken?: string | number
  /**
   * Client-side static data. Mutually exclusive with `request`.
   * Pagination, sorting, and filtering run in-browser.
   */
  dataSource?: T[]
  rowKey: keyof T | ((record: T) => string)
  headerTitle?: string
  toolBarRender?: () => ReactNode[]
  /**
   * Configure or disable the search form.
   * - `false`: hide search form entirely
   * - `true`: show search form with defaults (backward-compatible)
   * - `object`: customize collapse behavior and button text
   */
  search?: boolean | SearchConfig
  /** override loading state (applies to request mode) */
  loading?: boolean
  /**
   * Called when the toolbar Refresh button is pressed. Passing it shows the button in every mode
   * (including `dataSource` client mode, where it is otherwise hidden). In request mode the
   * default is the internal `reload()`; supplying `onRefresh` replaces it. If it returns a
   * Promise, the button shows a spinner and is disabled until it settles.
   */
  onRefresh?: () => void | Promise<unknown>
  /**
   * Externally controlled refreshing state (spinning icon + disabled button). Overrides the
   * Promise tracking of `onRefresh` and, in request mode, the internal loading state.
   */
  refreshing?: boolean
  pagination?: {
    defaultPageSize?: number
    /**
     * Page to open on, 1-based. Read once on mount — later changes are ignored, so the
     * table keeps owning its own paging afterwards and can't be yanked back mid-browse.
     *
     * Use it to restore a page persisted elsewhere (typically the URL) on reload.
     */
    defaultCurrent?: number
    pageSizeOptions?: number[]
    /**
     * Fires after the user changes page or page size — never on mount, so mirroring the
     * values straight back into `defaultCurrent`/`defaultPageSize` doesn't loop.
     * `page` is 1-based.
     */
    onChange?: (page: number, pageSize: number) => void
  }
  rowSelection?: {
    onChange?: (selectedKeys: string[], selectedRows: T[]) => void
    /**
     * Controlled selected row keys. When provided, the component becomes controlled
     * for selection — you must update this array via `onChange` to reflect changes.
     * When undefined, the component manages selection state internally (uncontrolled).
     */
    selectedRowKeys?: string[]
    /**
     * Preserve selected row keys even when they disappear from the current page.
     * Useful for server-side pagination where selecting items across pages should
     * persist until explicitly cleared. Default is false — selection resets when
     * the underlying data changes.
     */
    preserveSelectedRowKeys?: boolean
  }
  bulkActions?: BulkActionDef<T>[]
  /**
   * Persist column visibility (show/hide toggles) to `localStorage`.
   * - `true` (default): persist under an auto-derived key based on the table's
   *   title and column keys.
   * - `false`: don't persist; visibility resets on every mount.
   * - `string`: persist under this explicit key (use it to share/scope state
   *   across remounts or to avoid collisions between similar tables).
   */
  persistColumnVisibility?: boolean | string
  /** render additional content below a row when expanded; row becomes clickable to toggle */
  expandedRowRender?: (record: T) => ReactNode
  /** add CSS classes to a row based on the record */
  rowClassName?: (record: T, index: number) => string
  /** row event handlers */
  onRow?: (record: T, index: number) => {
    onClick?: React.MouseEventHandler<HTMLTableRowElement>
    onDoubleClick?: React.MouseEventHandler<HTMLTableRowElement>
    onContextMenu?: React.MouseEventHandler<HTMLTableRowElement>
  }
  size?: Size
  /**
   * BCP-47 locale tag used to format `date` and `number`/`money` columns.
   * Defaults to `'vi-VN'`, preserving the output for existing consumers. Set it to
   * match your audience (e.g. `'en-US'`, `'de-DE'`) instead of writing a custom
   * `render` per column.
   */
  locale?: string
  /**
   * ISO-4217 currency code used by `valueType: 'money'`. Defaults to `'VND'`.
   * Pair it with `locale` to control both the currency and its formatting
   * (e.g. `locale="en-US" currency="USD"`).
   */
  currency?: string
  /**
   * Make the table header sticky relative to the nearest scroll container.
   * - `true`: sticky relative to the page scroll (top: 0). No horizontal scroll
   *   (uses `overflow-x: clip` so the header tracks the page).
   * - `{ offsetTop: number }`: sticky with a top offset (e.g. for a fixed navbar).
   * - `{ maxHeight }`: the table scrolls INSIDE a height-limited box → the header
   *   stays stuck (within the box) AND horizontal scroll is restored for wide
   *   tables. Accepts:
   *   - a number (px) or a CSS string (e.g. `'70vh'`, `'calc(100vh - 15rem)'`);
   *   - `'fit'`: auto-computes a height so the table **fits the screen** (fills from
   *     the table's position down to the bottom of the viewport), updating on
   *     resize/layout changes.
   * - `{ windowScroll: true, offsetTop?: number }`: the header sticks to **window
   *   scroll** AND horizontal scroll is still allowed. No fixed table height — the
   *   table auto-fits its content. Uses an IntersectionObserver to detect the sticky
   *   state; the header clone is `position: fixed` and syncs `scrollLeft` with the
   *   wrapper.
   */
  sticky?: boolean | { offsetTop?: number; maxHeight?: number | string; windowScroll?: boolean }
  /**
   * Imperative handle for programmatic table control. Use with `useRef<ProTableActions>()`.
   * Provides: `reload()`, `reloadAndReset()`, `reset()`, `clearSelected()`.
   *
   * @example
   * ```tsx
   * const actionRef = useRef<ProTableActions>(null)
   * // ...
   * <ProTable actionRef={actionRef} ... />
   * // ...
   * actionRef.current?.reload()
   * ```
   */
  actionRef?: React.Ref<ProTableActions>
  /**
   * Initial sort state. Applied on mount; subsequent sorting is controlled by the table.
   * For controlled sorting, combine with `onSortChange` to persist/restore sort state.
   */
  defaultSort?: SortState
  /**
   * Called when the user changes the sort order. Receives the new sort state,
   * or `undefined` when sorting is cleared.
   */
  onSortChange?: (sort: SortState | undefined) => void
  /**
   * Custom empty state content. Replaces the default "No data" message.
   * Can be a string or any ReactNode.
   */
  emptyText?: ReactNode
  /**
   * Customizable text strings for i18n support across the table UI.
   * All keys are optional — defaults are English strings.
   */
  texts?: ProTableTexts
}
