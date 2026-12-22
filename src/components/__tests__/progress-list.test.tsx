import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ProgressList } from '../progress-list'

const ITEMS = [
  { id: 'cart', title: 'Cart', description: 'Your items' },
  { id: 'shipping', title: 'Shipping' },
  { id: 'payment', title: 'Payment' },
  { id: 'review', title: 'Review' },
]

describe('ProgressList', () => {
  it('renders an ordered list with one item per step', () => {
    render(<ProgressList aria-label="Checkout" items={ITEMS} selectedKey="payment" />)
    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('marks the current step with aria-current and data-current', () => {
    render(<ProgressList aria-label="Checkout" items={ITEMS} selectedKey="payment" />)
    const current = screen.getByText('Payment').closest('li')!
    expect(current.getAttribute('aria-current')).toBe('step')
    expect(current.hasAttribute('data-current')).toBe(true)
  })

  it('marks earlier steps as completed', () => {
    render(<ProgressList aria-label="Checkout" items={ITEMS} selectedKey="payment" />)
    const cart = screen.getByText('Cart').closest('li')!
    const shipping = screen.getByText('Shipping').closest('li')!
    const review = screen.getByText('Review').closest('li')!
    expect(cart.hasAttribute('data-completed')).toBe(true)
    expect(shipping.hasAttribute('data-completed')).toBe(true)
    expect(review.hasAttribute('data-completed')).toBe(false)
  })

  it('shows step numbers for upcoming steps and a check for completed ones', () => {
    render(<ProgressList aria-label="Checkout" items={ITEMS} selectedKey="payment" />)
    const review = screen.getByText('Review').closest('li')!
    expect(review.textContent).toContain('4')
    const cart = screen.getByText('Cart').closest('li')!
    expect(cart.querySelector('svg')).not.toBeNull()
  })

  it('renders descriptions', () => {
    render(<ProgressList aria-label="Checkout" items={ITEMS} selectedKey="payment" />)
    expect(screen.getByText('Your items')).toBeDefined()
  })

  it('updates state when selectedKey changes', () => {
    const { rerender } = render(
      <ProgressList aria-label="Checkout" items={ITEMS} selectedKey="cart" />,
    )
    expect(screen.getByText('Cart').closest('li')!.getAttribute('aria-current')).toBe('step')
    rerender(<ProgressList aria-label="Checkout" items={ITEMS} selectedKey="review" />)
    expect(screen.getByText('Review').closest('li')!.getAttribute('aria-current')).toBe('step')
    expect(screen.getByText('Cart').closest('li')!.hasAttribute('data-completed')).toBe(true)
  })

  it('supports vertical direction', () => {
    render(
      <ProgressList aria-label="Checkout" items={ITEMS} selectedKey="payment" direction="vertical" />,
    )
    expect(screen.getByRole('list').className).toContain('flex-col')
  })
})
