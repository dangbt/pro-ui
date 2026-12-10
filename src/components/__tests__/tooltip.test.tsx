import { render, screen, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Button } from 'react-aria-components'
import { Tooltip } from '../tooltip'

async function openTooltip() {
  const trigger = screen.getByRole('button', { name: 'Trigger' })
  await act(async () => {
    trigger.focus()
  })
  return screen.findByRole('tooltip')
}

describe('Tooltip colors', () => {
  it('uses theme-inverted text so dark mode is not white on white', async () => {
    render(
      <Tooltip content="Hint" delay={0}>
        <Button>Trigger</Button>
      </Tooltip>,
    )
    const tooltip = await openTooltip()
    expect(tooltip.className).toContain('bg-fg')
    expect(tooltip.className).toContain('text-canvas')
    expect(tooltip.className).not.toContain('text-white')
  })

  it('still lets callers override the classes', async () => {
    render(
      <Tooltip content="Hint" delay={0} className="text-danger">
        <Button>Trigger</Button>
      </Tooltip>,
    )
    const tooltip = await openTooltip()
    expect(tooltip.className).toContain('text-danger')
    expect(tooltip.className).not.toContain('text-canvas')
  })
})
