import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Wizard } from '../wizard'

const ITEMS = [
  { id: 'account', title: 'Account', content: <p>Account content</p> },
  { id: 'profile', title: 'Profile', content: <p>Profile content</p> },
  { id: 'confirm', title: 'Confirm', content: <p>Confirm content</p> },
]

describe('Wizard', () => {
  it('renders a labelled step list', () => {
    render(<Wizard items={ITEMS} stepListLabel="Sign up" />)
    expect(screen.getByRole('tablist', { name: 'Sign up' })).toBeDefined()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('selects the first step by default and shows its panel', () => {
    render(<Wizard items={ITEMS} />)
    expect(screen.getByRole('tab', { name: /Account/ }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Account content')).toBeDefined()
  })

  it('disables Back on the first step', () => {
    render(<Wizard items={ITEMS} />)
    expect(screen.getByRole('button', { name: 'Back' }).hasAttribute('disabled')).toBe(true)
  })

  it('advances to the next step when Next is pressed', () => {
    render(<Wizard items={ITEMS} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('tab', { name: /Profile/ }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Profile content')).toBeDefined()
  })

  it('shows Finish instead of Next on the last step and fires onComplete', () => {
    const onComplete = vi.fn()
    render(<Wizard items={ITEMS} onComplete={onComplete} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('calls onSelectionChange when the step changes', () => {
    const onSelectionChange = vi.fn()
    render(<Wizard items={ITEMS} onSelectionChange={onSelectionChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onSelectionChange).toHaveBeenCalledWith('profile')
  })

  it('does not select a disabled step', () => {
    const items = ITEMS.map((it, i) => (i === 1 ? { ...it, disabled: true } : it))
    render(<Wizard items={items} />)
    const profile = screen.getByRole('tab', { name: /Profile/ })
    expect(profile.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(profile)
    expect(profile.getAttribute('aria-selected')).toBe('false')
  })

  it('hides the built-in buttons when showButtons is false', () => {
    render(<Wizard items={ITEMS} showButtons={false} />)
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
  })

  it('supports vertical orientation', () => {
    render(<Wizard items={ITEMS} orientation="vertical" />)
    expect(screen.getByRole('tablist').className).toContain('flex-col')
  })
})
