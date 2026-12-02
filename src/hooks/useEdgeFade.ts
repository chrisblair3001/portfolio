import { useEffect, type RefObject } from 'react'

// The longest the fade gets, and the share of the row's width it may take on a narrow screen.
const FADE_MAX_PX = 72
const FADE_MAX_SHARE = 0.16

// Drives the `.edge-fade` mask on a horizontal scroller. It writes --fade-l and --fade-r on the
// wrapper (which the scroller inherits): how much of the fade each side is showing right now.
// Writing them straight to the element keeps scrolling smooth, with no React re-render per scroll
// event. Each side fades in over one fade length of scrolling and out again at the far end.
export function useEdgeFade(
  rootRef: RefObject<HTMLElement | null>,
  scrollRef: RefObject<HTMLElement | null>,
  deps: unknown[],
) {
  useEffect(() => {
    const root = rootRef.current
    const el = scrollRef.current
    if (!root || !el) return

    const update = () => {
      const full = Math.min(FADE_MAX_PX, el.clientWidth * FADE_MAX_SHARE)
      const maxScroll = el.scrollWidth - el.clientWidth
      const left = Math.min(Math.max(el.scrollLeft, 0), full)
      const right = Math.min(Math.max(maxScroll - el.scrollLeft, 0), full)
      root.style.setProperty('--fade-l', `${left}px`)
      root.style.setProperty('--fade-r', `${right}px`)
    }

    update()
    el.addEventListener('scroll', update, { passive: true })
    // Images change the row's width as they load, so watch each one as well as the row.
    const resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(el)
    Array.from(el.children).forEach((child) => resizeObserver.observe(child))

    return () => {
      el.removeEventListener('scroll', update)
      resizeObserver.disconnect()
    }
  }, deps)
}
