import { useMemo, useState } from 'react'
import type { ColumnPinningState } from '@tanstack/react-table'
import type { ProColumnType } from './types'

function colKey<T>(c: ProColumnType<T>): string {
  return (c.key ?? c.dataIndex ?? c.title) as string
}

function defaultPinning<T>(columnDefs: ProColumnType<T>[]): ColumnPinningState {
  const left: string[] = []
  const right: string[] = []
  for (const c of columnDefs) {
    if (c.fixed === 'left') left.push(colKey(c))
    else if (c.fixed === 'right') right.push(colKey(c))
  }
  return { left, right }
}

/**
 * Column pinning state seeded from `column.fixed`. Users can still change it
 * via the pin menu; the state re-seeds only when the column structure changes.
 */
export function useColumnPinning<T>(
  columnDefs: ProColumnType<T>[],
  columnsSignature: string,
) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on structure, not array identity
  const seed = useMemo(() => defaultPinning(columnDefs), [columnsSignature])
  const [pinning, setPinning] = useState<ColumnPinningState>(seed)
  const [prevSeed, setPrevSeed] = useState(seed)
  if (prevSeed !== seed) {
    setPrevSeed(seed)
    setPinning(seed)
  }
  return [pinning, setPinning] as const
}
