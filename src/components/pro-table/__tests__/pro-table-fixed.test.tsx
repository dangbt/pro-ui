import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ProTable } from '../pro-table'
import type { ProColumnType } from '../types'

interface Row {
  id: string
  name: string
}

const data: Row[] = [{ id: '1', name: 'Alice' }]

describe('ProTable — column.fixed', () => {
  it('pins a fixed: "right" column as sticky on header and body cells', () => {
    const columns: ProColumnType<Row>[] = [
      { title: 'Name', dataIndex: 'name' },
      { title: 'Actions', key: 'actions', valueType: 'option', fixed: 'right', render: () => <button>Edit</button> },
    ]
    render(<ProTable<Row> columns={columns} dataSource={data} rowKey="id" search={false} />)

    const th = screen.getAllByText('Actions').map(el => el.closest('th')).find(Boolean)!
    expect(th.className).toContain('sticky')
    expect(th.style.right).toBe('0px')

    const td = screen.getByText('Edit').closest('td')!
    expect(td.className).toContain('sticky')
    expect(td.style.right).toBe('0px')

    const nameTd = screen.getByText('Alice').closest('td')!
    expect(nameTd.className).not.toContain('sticky')
  })

  it('pins a fixed: "left" column', () => {
    const columns: ProColumnType<Row>[] = [
      { title: 'Name', dataIndex: 'name', fixed: 'left' },
      { title: 'Id', dataIndex: 'id' },
    ]
    render(<ProTable<Row> columns={columns} dataSource={data} rowKey="id" search={false} />)
    const td = screen.getByText('Alice').closest('td')!
    expect(td.className).toContain('sticky')
    expect(td.style.left).toBe('0px')
  })
})

describe('ProTable — pinned column edge shadow', () => {
  const columns: ProColumnType<Row>[] = [
    { title: 'Name', dataIndex: 'name' },
    { title: 'Id', dataIndex: 'id', fixed: 'right' },
    { title: 'Actions', key: 'actions', fixed: 'right', render: () => <button>Edit</button> },
  ]

  it('only the right-pinned column bordering the scroll area gets the shadow', () => {
    render(<ProTable<Row> columns={columns} dataSource={data} rowKey="id" search={false} />)
    const edge = screen.getByText('Edit').closest('tr')!.querySelectorAll('td')[1] as HTMLElement
    const outer = screen.getByText('Edit').closest('td')!
    expect(edge.className).toContain('group-data-[overflow-right]/pt-scroll:after:opacity-100')
    expect(outer.className).not.toContain('after:')
  })

  it('marks the scroll container while columns are hidden on the right', () => {
    const { container } = render(<ProTable<Row> columns={columns} dataSource={data} rowKey="id" search={false} />)
    const scroller = container.querySelector('.group\\/pt-scroll') as HTMLDivElement
    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 1000 })
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 400 })

    scroller.scrollLeft = 0
    fireEvent.scroll(scroller)
    expect(scroller.hasAttribute('data-overflow-right')).toBe(true)
    expect(scroller.hasAttribute('data-overflow-left')).toBe(false)

    scroller.scrollLeft = 600
    fireEvent.scroll(scroller)
    expect(scroller.hasAttribute('data-overflow-right')).toBe(false)
    expect(scroller.hasAttribute('data-overflow-left')).toBe(true)
  })
})
