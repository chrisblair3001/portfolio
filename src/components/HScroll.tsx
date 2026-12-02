import { useRef, type ReactNode } from 'react'
import { useEdgeFade } from '../hooks/useEdgeFade'

// A horizontal slider whose ends fade out while there is more to scroll to. For rows of screens
// that are too wide to fit, where the deck would simply run them off the slide.
export default function HScroll({ children, className = '' }: { children: ReactNode; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  useEdgeFade(rootRef, scrollRef, [])

  return (
    <div ref={rootRef} className="relative">
      <div ref={scrollRef} className={`no-scrollbar edge-fade flex gap-6 overflow-x-auto pb-2 ${className}`}>
        {children}
      </div>
    </div>
  )
}
