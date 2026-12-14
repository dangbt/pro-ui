import { afterEach, describe, expect, it } from 'vitest'

import { computeFitHeight, FIT_GAP, FIT_MIN_HEIGHT } from '../fit-height'

const rect = (top: number, bottom: number) =>
  ({ top, bottom, left: 0, right: 0, width: 0, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect

function mockRect(el: HTMLElement, top: number, bottom: number) {
  el.getBoundingClientRect = () => rect(top, bottom)
}

function mockSize(el: HTMLElement, prop: 'offsetHeight' | 'scrollHeight' | 'clientHeight', value: number) {
  Object.defineProperty(el, prop, { configurable: true, value })
}

/** <shell><root><scroll/><pagination/></root></shell> with the viewport at 800px. */
function setup(shellStyle = '') {
  window.innerHeight = 800
  const shell = document.createElement('div')
  shell.setAttribute('style', shellStyle)
  const root = document.createElement('div')
  const scroll = document.createElement('div')
  const pagination = document.createElement('div')
  root.append(scroll, pagination)
  shell.append(root)
  document.body.append(shell)
  // scroll box starts at 200, pagination (48px + 1px border) under it
  mockRect(scroll, 200, 600)
  mockRect(root, 100, 649)
  return { shell, root, scroll }
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('computeFitHeight', () => {
  it('keeps the pagination under the scroll box on screen', () => {
    const { root, scroll } = setup()
    expect(computeFitHeight(scroll, root)).toBe(800 - 200 - 49 - FIT_GAP)
  })

  it('subtracts the layout padding below the table', () => {
    const { root, scroll } = setup('padding-bottom: 24px')
    expect(computeFitHeight(scroll, root)).toBe(800 - 200 - 49 - 24 - FIT_GAP)
  })

  it('subtracts content the page renders after the table', () => {
    const { shell, root, scroll } = setup()
    const footer = document.createElement('footer')
    mockSize(footer, 'offsetHeight', 40)
    shell.append(footer)
    expect(computeFitHeight(scroll, root)).toBe(800 - 200 - 49 - 40 - FIT_GAP)
  })

  it('ignores fixed/absolute siblings (overlays, toasts)', () => {
    const { shell, root, scroll } = setup()
    const overlay = document.createElement('div')
    overlay.style.position = 'fixed'
    mockSize(overlay, 'offsetHeight', 300)
    shell.append(overlay)
    expect(computeFitHeight(scroll, root)).toBe(800 - 200 - 49 - FIT_GAP)
  })

  it('is bounded by a scrolling app-shell <main> that ends above the viewport bottom', () => {
    const { shell, root, scroll } = setup('overflow-y: auto; padding-bottom: 16px')
    mockSize(shell, 'scrollHeight', 1200)
    mockSize(shell, 'clientHeight', 700)
    mockRect(shell, 0, 760)
    expect(computeFitHeight(scroll, root)).toBe(760 - 200 - 49 - 16 - FIT_GAP)
  })

  it('does not treat a content-sized overflow box as the bound', () => {
    const { shell, root, scroll } = setup('overflow-y: auto')
    mockSize(shell, 'scrollHeight', 649)
    mockSize(shell, 'clientHeight', 649)
    mockRect(shell, 100, 649)
    expect(computeFitHeight(scroll, root)).toBe(800 - 200 - 49 - FIT_GAP)
  })

  it('never goes below the minimum height', () => {
    const { root, scroll } = setup()
    window.innerHeight = 300
    expect(computeFitHeight(scroll, root)).toBe(FIT_MIN_HEIGHT)
  })
})
