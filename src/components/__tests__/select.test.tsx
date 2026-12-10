import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Select } from '../select'

const LONG = 'ord_gateway — US · 60007, US · 60018, US · 60106, US · 60131, US · 60176 +2'

describe('Select trigger', () => {
  it('keeps a long selected value on one line, cut with an ellipsis', () => {
    render(<Select aria-label="group" defaultSelectedKey="g" options={[{ value: 'g', label: LONG }]} />)
    const value = screen.getByRole('button').querySelector('span') as HTMLElement
    expect(value.textContent).toBe(LONG)
    for (const cls of ['truncate', 'min-w-0', 'flex-1', 'text-left']) expect(value.className).toContain(cls)
  })
})
