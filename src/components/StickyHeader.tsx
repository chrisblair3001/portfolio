import { useEffect, useState } from 'react'
import Header from './Header'
import { PAGE } from './pageWidth'

// The header sits in the same page column as every route's content, so it doesn't shift between pages.
export default function StickyHeader() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? 'border-hairline bg-bg/90 backdrop-blur-sm' : 'border-transparent bg-transparent'
      }`}
    >
      <div className={`${PAGE} py-4 sm:py-5`}>
        <Header />
      </div>
    </div>
  )
}
