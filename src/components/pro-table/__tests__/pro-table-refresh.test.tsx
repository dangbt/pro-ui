import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ProTable } from '../pro-table'
import type { ProColumnType } from '../types'

interface Row { id: string; name: string }
const columns: ProColumnType<Row>[] = [{ title: 'Name', dataIndex: 'name' }]
const rows: Row[] = [{ id: '1', name: 'Alice' }]

describe('ProTable refresh button', () => {
  it('client mode + onRefresh: shows button and calls onRefresh', () => {
    const onRefresh = vi.fn()
    render(<ProTable<Row> columns={columns} dataSource={rows} rowKey="id" search={false} onRefresh={onRefresh} />)
    fireEvent.click(screen.getByLabelText('Refresh'))
    expect(onRefresh).toHaveBeenCalledTimes(1)
  })

  it('request mode without onRefresh: shows button and reloads', async () => {
    const request = vi.fn().mockResolvedValue({ data: rows, total: 1, success: true })
    render(<ProTable<Row> columns={columns} request={request} rowKey="id" search={false} />)
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1))
    await waitFor(() => expect((screen.getByLabelText('Refresh') as HTMLButtonElement).disabled).toBe(false))
    fireEvent.click(screen.getByLabelText('Refresh'))
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2))
  })

  it('client mode without onRefresh: no button', () => {
    render(<ProTable<Row> columns={columns} dataSource={rows} rowKey="id" search={false} />)
    expect(screen.queryByLabelText('Refresh')).toBeNull()
  })

  it('spins and disables while the onRefresh promise is pending', async () => {
    let resolve!: () => void
    const onRefresh = vi.fn(() => new Promise<void>(r => { resolve = r }))
    render(<ProTable<Row> columns={columns} dataSource={rows} rowKey="id" search={false} onRefresh={onRefresh} />)
    const btn = screen.getByLabelText('Refresh') as HTMLButtonElement
    fireEvent.click(btn)
    await waitFor(() => expect(btn.disabled).toBe(true))
    expect(btn.querySelector('svg')?.getAttribute('class')).toContain('animate-spin')
    await act(async () => { resolve() })
    await waitFor(() => expect(btn.disabled).toBe(false))
  })

  it('refreshing prop controls the spinner', () => {
    render(<ProTable<Row> columns={columns} dataSource={rows} rowKey="id" search={false} onRefresh={() => {}} refreshing />)
    const btn = screen.getByLabelText('Refresh') as HTMLButtonElement
    expect(btn.disabled).toBe(true)
    expect(btn.querySelector('svg')?.getAttribute('class')).toContain('animate-spin')
  })
})
