import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ProTable } from '../pro-table'
import { RowActions, type RowActionDef } from '../row-actions'
import type { ProColumnType } from '../types'

interface Row {
  id: string
  name: string
}

const icon = <svg data-testid="i" />

function acts(onPress = vi.fn(), n = 2): RowActionDef[] {
  return Array.from({ length: n }, (_, i) => ({
    key: `a${i}`,
    label: `Action ${i}`,
    icon,
    onPress: () => onPress(`a${i}`),
  }))
}

describe('RowActions', () => {
  it('renders icon-only buttons named by label (tooltip / aria-label), no visible text', () => {
    const onPress = vi.fn()
    render(<RowActions actions={acts(onPress)} />)
    const btn = screen.getByRole('button', { name: 'Action 0' })
    expect(btn.textContent).toBe('')
    fireEvent.click(btn)
    expect(onPress).toHaveBeenCalledWith('a0')
  })

  it('keeps all actions inline up to maxInline', () => {
    render(<RowActions actions={acts(vi.fn(), 3)} />)
    expect(screen.getAllByRole('button')).toHaveLength(3)
    expect(screen.queryByRole('button', { name: 'More actions' })).toBeNull()
  })

  it('overflows into "⋯" menu past maxInline, keeping the slot count', () => {
    const onPress = vi.fn()
    render(<RowActions actions={acts(onPress, 5)} moreLabel="Thêm" />)
    // 2 inline + ⋯ = 3 slots
    expect(screen.getAllByRole('button')).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Action 1' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Action 2' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Thêm' }))
    const item = screen.getByRole('menuitem', { name: 'Action 4' })
    fireEvent.click(item)
    expect(onPress).toHaveBeenCalledWith('a4')
  })

  it('drops hidden actions and renders nothing when none remain', () => {
    const { container } = render(
      <RowActions actions={acts().map(a => ({ ...a, hidden: true }))} />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('does not bubble clicks to the row', () => {
    const onRow = vi.fn()
    render(
      <div onClick={onRow}>
        <RowActions actions={acts()} />
      </div>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Action 0' }))
    expect(onRow).not.toHaveBeenCalled()
  })
})

describe('ProTable — column.actions', () => {
  const data: Row[] = [{ id: '1', name: 'Alice' }]

  it('renders RowActions per row, right-aligned, with texts.moreActions', () => {
    const onEdit = vi.fn()
    const columns: ProColumnType<Row>[] = [
      { title: 'Name', dataIndex: 'name' },
      {
        title: 'Actions',
        key: 'actions',
        valueType: 'option',
        actionsMaxInline: 1,
        actions: r => [
          { key: 'edit', label: `Edit ${r.name}`, icon, onPress: () => onEdit(r.id) },
          { key: 'del', label: 'Delete', icon, danger: true, onPress: vi.fn() },
        ],
      },
    ]
    render(
      <ProTable<Row>
        columns={columns}
        dataSource={data}
        rowKey="id"
        search={false}
        texts={{ moreActions: 'Thêm' }}
      />,
    )
    const more = screen.getByRole('button', { name: 'Thêm' })
    const td = more.closest('td')!
    expect(td.className).toContain('text-right')
    fireEvent.click(more)
    fireEvent.click(within(screen.getByRole('menu')).getByRole('menuitem', { name: 'Edit Alice' }))
    expect(onEdit).toHaveBeenCalledWith('1')
  })
})
