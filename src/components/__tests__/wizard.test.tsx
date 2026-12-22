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

  it('shows Finish on the last enabled step when trailing steps are disabled', () => {
    const onComplete = vi.fn()
    const items = ITEMS.map((it, i) => (i === 2 ? { ...it, disabled: true } : it))
    render(<Wizard items={items} onComplete={onComplete} />)
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('treats trailing disabledKeys like disabled items', () => {
    render(<Wizard items={ITEMS} disabledKeys={['confirm']} defaultSelectedKey="profile" />)
    expect(screen.getByRole('button', { name: 'Finish' })).toBeDefined()
  })

  it('disables Finish when the wizard is disabled', () => {
    const onComplete = vi.fn()
    render(<Wizard items={ITEMS} isDisabled defaultSelectedKey="confirm" onComplete={onComplete} />)
    const finish = screen.getByRole('button', { name: 'Finish' })
    expect(finish.hasAttribute('disabled')).toBe(true)
    fireEvent.click(finish)
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('shows a focus ring on steps', () => {
    render(<Wizard items={ITEMS} />)
    expect(screen.getByRole('tab', { name: /Account/ }).className).toContain('focus-visible:ring-2')
  })

  it('keeps field values between steps with shouldForceMount', () => {
    const items = [{ id: 'form', title: 'Form', content: <input aria-label="Name" /> }, ...ITEMS]
    render(<Wizard items={items} shouldForceMount />)
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'hello' } })
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByLabelText('Name').closest('[data-inert]')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('hello')
  })

  it('supports vertical orientation', () => {
    render(<Wizard items={ITEMS} orientation="vertical" />)
    expect(screen.getByRole('tablist').className).toContain('flex-col')
  })
})
