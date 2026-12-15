import { useState, useMemo, useCallback, useImperativeHandle } from 'react'
import { createPortal } from 'react-dom'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  type Column,
} from '@tanstack/react-table'
import { cn } from '../../lib/cn'
import { SearchForm } from './search-form'
import { Toolbar, buildColumnToggles } from './toolbar'
import { Pagination } from './pagination'
import { BulkActions } from './bulk-actions'
import { TableHeader } from './table-header'
import { TableBody } from './table-body'
import { useBuiltColumns } from './use-built-columns'
import { useSpecialColumns } from './use-special-columns'
import { useColumnVisibility } from './use-column-visibility'
import { useColumnPinning } from './use-column-pinning'
import { useExpandedRows } from './use-expanded-rows'
import { useRowSelectionState, useSelectionChange } from './use-row-selection'
import { useSticky } from './use-sticky'
import { useScrollShadow } from './use-scroll-shadow'
import { useProTableData } from './use-pro-table-data'
import { PAGE_SIZE_OPTIONS } from './constants'
import type { ProTableProps, SearchConfig, ProColumnType } from './types'

export function ProTable<T extends object>({
  columns: columnDefs,
  request,
  dataSource,
  params,
  refreshToken,
  rowKey,
  headerTitle,
  toolBarRender,
  search = true,
  loading: loadingProp,
  onRefresh: onRefreshProp,
  refreshing: refreshingProp,
  pagination: paginationConfig,
  rowSelection,
  bulkActions,
  expandedRowRender,
  rowClassName,
  onRow,
  size = 'sm',
  persistColumnVisibility = true,
  sticky = false,
  locale,
  currency,
  actionRef,
  defaultSort,
  onSortChange,
  emptyText,
  texts,
}: ProTableProps<T>) {
  // ─── Search config parsing ───
  const showSearch = search !== false
  const searchConfig: SearchConfig | undefined =
    typeof search === 'object' ? search : undefined
  // ─── Sticky ───
  const {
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
  } = useSticky({ sticky })
  useScrollShadow(scrollRef)

  // ─── Data ───
  const {
    isClientMode,
    tableData,
    serverTotal,
    loading: loadingData,
    fetchError,
    sorting,
    setSorting,
    pagination,
    setPagination,
    handleSearch,
    handleReset,
    formResetKey,
    reload,
    reloadAndReset,
    dataIdentity,
  } = useProTableData({
    request,
    dataSource,
    params,
    refreshToken,
    rowKey,
    defaultPageSize: paginationConfig?.defaultPageSize ?? 10,
    defaultCurrent: paginationConfig?.defaultCurrent,
    onPaginationChange: paginationConfig?.onChange,
    defaultSort,
    onSortChange,
  })

  const loading = loadingProp ?? loadingData

  // ─── Refresh button ───
  // Shown when the caller passes onRefresh (any mode) or in request mode (default reload()).
  const [refreshPending, setRefreshPending] = useState(false)
  const handleRefresh = useCallback(() => {
    if (!onRefreshProp) return reload()
    const result = onRefreshProp()
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      setRefreshPending(true)
      const done = () => setRefreshPending(false)
      ;(result as Promise<unknown>).then(done, done)
    }
  }, [onRefreshProp, reload])
  const showRefresh = !!onRefreshProp || !isClientMode
  const refreshing = refreshingProp ?? (onRefreshProp ? refreshPending : loadingData)

  // ─── Built columns (load-bearing memo machinery — see use-built-columns.ts) ───
  const { builtColumns, columnsSignature } = useBuiltColumns(columnDefs, locale, currency, texts?.moreActions)

  // ─── Column visibility persistence ───
  const [columnVisibility, setColumnVisibility] = useColumnVisibility<T>({
    columnDefs,
    columnsSignature,
    persistColumnVisibility,
    headerTitle,
  })
  const [columnPinning, setColumnPinning] = useColumnPinning<T>(columnDefs, columnsSignature)

  // ─── Row key (needed early for row selection) ───
  const getRowKey = useCallback((record: T, index: number): string => {
    if (typeof rowKey === 'function') return rowKey(record)
    const val = (record as Record<string, unknown>)[rowKey as string]
    return val != null ? String(val) : String(index)
  }, [rowKey])

  // ─── Row selection ───
  const {
    state: rowSelectionState,
    handleRowSelectionChange,
    clearSelection,
    isControlled: isSelectionControlled,
    selectedRowsCacheRef,
  } = useRowSelectionState<T>({
    dataIdentity,
    rowSelection,
    getRowKey,
    tableData,
  })

  // ─── Imperative handle (actionRef) ───
  useImperativeHandle(actionRef, () => ({
    reload,
    reloadAndReset,
    reset: handleReset,
    clearSelected: clearSelection,
  }), [reload, reloadAndReset, handleReset, clearSelection])

  // ─── Expand ───
  const { expandedKeys, toggleExpand } = useExpandedRows()

  // ─── Leading expand / selection columns (stable identity) ───
  const hasExpand = !!expandedRowRender
  const hasSelection = !!rowSelection
  const specialColumns = useSpecialColumns<T>({
    hasExpand,
    hasSelection,
    expandedKeys,
    getRowKey,
  })

  // ─── Merged columns array ───
  const columns = useMemo(
    () => [...specialColumns, ...builtColumns],
    [specialColumns, builtColumns],
  )

  // ─── Table instance ───
  const table = useReactTable({
    data: tableData,
    columns,
    state: { sorting, pagination, rowSelection: rowSelectionState, columnVisibility, columnPinning },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: handleRowSelectionChange,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
    // Server mode: manualSorting prevents client re-sorting server-ordered data.
    // Client mode: sort in-browser.
    ...(isClientMode
      ? { getSortedRowModel: getSortedRowModel() }
      : { manualSorting: true }),
    ...(isClientMode
      ? { getPaginationRowModel: getPaginationRowModel() }
      : { manualPagination: true, rowCount: serverTotal }),
    enableRowSelection: !!rowSelection,
    // Use rowKey for row identity so selection state keys match the record's key,
    // not the row's index in the current page.
    getRowId: (row, index) => getRowKey(row, index),
  })

  // ─── Selection derived state ───
  const { selectedKeys, selectedOriginals } = useSelectionChange<T>({
    table,
    rowSelectionState,
    rowSelection,
    getRowKey,
    isControlled: isSelectionControlled,
    selectedRowsCacheRef,
  })

  const columnToggles = buildColumnToggles(
    table.getAllLeafColumns() as Column<unknown, unknown>[],
    // Filter out 'option' columns from toggle menu
    columnDefs as ProColumnType<unknown>[],
  )
  const pageSizeOptions = paginationConfig?.pageSizeOptions ?? PAGE_SIZE_OPTIONS

  // ─── Render ───
  return (
    <div ref={rootRef} className="space-y-3">
      {showSearch && (
        <SearchForm
          key={formResetKey}
          columns={columnDefs}
          onSearch={handleSearch}
          onReset={handleReset}
          size={size}
          config={searchConfig}
          texts={texts}
        />
      )}

      {/* Table wrapper */}
      <div>
      <div className={cn(
        'bg-surface border border-border rounded-[var(--base-radius)]',
        stickyEnabled && !stickyMaxHeight && !stickyWindowScroll ? 'overflow-x-clip' : 'overflow-hidden',
      )}>
        <Toolbar
          title={headerTitle}
          actions={toolBarRender?.()}
          columnToggles={columnToggles}
          onRefresh={showRefresh ? handleRefresh : undefined}
          refreshing={showRefresh ? refreshing : undefined}
          texts={texts ? { columns: texts.columns, refresh: texts.refresh } : undefined}
        />

        {/* Sentinel for window-scroll sticky detection */}
        {stickyWindowScroll && <div ref={wsSentinelRef as unknown as React.Ref<HTMLDivElement>} className="h-0 w-full" />}

        {/* Fixed header clone for window-scroll sticky mode */}
        {stickyWindowScroll && wsIsSticky && createPortal(
          <div style={wsStyle} aria-hidden="true">
            <table
              className="w-full text-sm bg-surface-subtle border-b border-border"
              style={{
                width: wsTableWidth,
                transform: `translateX(-${wsScrollLeft}px)`,
              }}
            >
              <TableHeader
                table={table}
                theadClassName="bg-surface-subtle border-b border-border shadow-[0_2px_4px_rgba(0,0,0,0.08)]"
                // The clone lives in its own <table>; it needs explicit column
                // widths to stay aligned with the real one. No PinMenu: the
                // wrapper is aria-hidden + pointer-events:none, so it'd be dead.
                withExplicitWidths
                // The wrapper is pointer-events:none; re-enable hit-testing on
                // the header text so clicking the stuck clone still sorts.
                interactiveOverlay
              />
            </table>
          </div>,
          document.body,
        )}

        {/* Table scroll container */}
        <div
          ref={(el) => {
            (scrollRef as React.MutableRefObject<HTMLDivElement | null>).current = el
            if (stickyWindowScroll) (wsWrapperRef as React.MutableRefObject<HTMLDivElement | null>).current = el
          }}
          className={cn('group/pt-scroll',
            stickyWindowScroll
              ? 'relative overflow-x-auto'
              : stickyMaxHeight
                ? 'relative overflow-auto'
                : stickyEnabled
                  ? 'relative overflow-x-clip'
                  : 'relative overflow-x-auto',
          )}
          style={effectiveMaxHeight ? { maxHeight: effectiveMaxHeight } : undefined}
          onScroll={stickyWindowScroll ? wsHandleScroll : undefined}
        >
          <table ref={stickyWindowScroll ? wsTableRef as unknown as React.Ref<HTMLTableElement> : undefined} className="w-full text-sm">
            <TableHeader
              table={table}
              theadClassName={cn(
                'bg-surface-subtle border-b border-border',
                stickyEnabled && !stickyWindowScroll && 'sticky z-[3]',
              )}
              theadStyle={stickyEnabled && !stickyWindowScroll ? { top: stickyOffsetTop } : undefined}
              // Real header: interactive PinMenu is reachable here.
              withPinMenu
            />

            <TableBody
              table={table}
              size={size}
              loading={loading}
              fetchError={fetchError}
              onRetry={reload}
              getRowKey={getRowKey}
              expandedKeys={expandedKeys}
              toggleExpand={toggleExpand}
              expandedRowRender={expandedRowRender}
              rowClassName={rowClassName}
              onRow={onRow}
              emptyText={emptyText}
              texts={texts ? { loading: texts.loading, failedToLoad: texts.failedToLoad, retry: texts.retry, noData: texts.noData } : undefined}
            />
          </table>
        </div>

        {/* Pagination */}
        <Pagination
          table={table}
          pagination={pagination}
          setPagination={setPagination}
          serverTotal={serverTotal}
          size={size}
          pageSizeOptions={pageSizeOptions}
          texts={texts ? { total: texts.total, pageSize: texts.pageSize } : undefined}
        />
      </div>

      {/* Bulk action bar */}
      {rowSelection && (
        <BulkActions
          selectedKeys={selectedKeys}
          selectedOriginals={selectedOriginals}
          bulkActions={bulkActions}
          onClear={clearSelection}
          texts={texts ? { selected: texts.selected, clear: texts.clear } : undefined}
        />
      )}
      </div>
    </div>
  )
}
