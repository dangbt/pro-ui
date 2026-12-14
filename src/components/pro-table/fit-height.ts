/** Min height of the scroll box in `maxHeight: 'fit'` mode, so a tiny viewport still shows a few rows. */
export const FIT_MIN_HEIGHT = 160
/** Breathing room between the table's last element (pagination) and the bottom edge. */
export const FIT_GAP = 8

const px = (v: string | null | undefined) => parseFloat(v ?? '') || 0
const isOutOfFlow = (el: Element) => {
  const pos = getComputedStyle(el).position
  return pos === 'absolute' || pos === 'fixed'
}

/** Height of the in-flow siblings after `node` (content the page renders below it). */
function followingHeight(node: Element): number {
  let total = 0
  for (let s = node.nextElementSibling; s; s = s.nextElementSibling) {
    if (isOutOfFlow(s)) continue
    const cs = getComputedStyle(s)
    total += (s as HTMLElement).offsetHeight + px(cs.marginTop) + px(cs.marginBottom)
  }
  return total
}

/**
 * Max height for the scroll box so the WHOLE table — scroll box, pagination, borders,
 * bulk bar — plus whatever the layout puts under it (padding, footer) fits above the
 * bottom of the viewport, or of the nearest scrolling ancestor (app shells that scroll
 * a <main> instead of the window).
 */
export function computeFitHeight(scrollEl: HTMLElement, root: HTMLElement): number {
  const top = scrollEl.getBoundingClientRect().top
  // Everything of the table itself below the scroll box: pagination, wrapper border, bulk bar…
  let below = root.getBoundingClientRect().bottom - scrollEl.getBoundingClientRect().bottom
  below += px(getComputedStyle(root).marginBottom) + followingHeight(root)

  let limit = window.innerHeight
  for (let n = root.parentElement; n && n !== document.documentElement; n = n.parentElement) {
    const cs = getComputedStyle(n)
    below += px(cs.paddingBottom) + px(cs.borderBottomWidth)
    // A scrolling ancestor (app shell <main>) bounds the table instead of the window. Only
    // when it actually scrolls: a content-sized `overflow-x-auto` box also computes
    // overflow-y:auto, and its bottom just follows the table (would never let it grow).
    if (/(auto|scroll)/.test(cs.overflowY) && n !== document.body && n.scrollHeight > n.clientHeight + 1) {
      limit = Math.min(limit, n.getBoundingClientRect().bottom)
      break
    }
    below += px(cs.marginBottom) + followingHeight(n)
  }

  return Math.max(FIT_MIN_HEIGHT, Math.round(limit - top - below - FIT_GAP))
}
