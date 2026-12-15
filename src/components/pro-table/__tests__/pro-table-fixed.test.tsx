import { render, screen } from '@testing-library/react'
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
