import { useEffect, useRef } from 'react'
import type { CaseStudyVideo as Video } from '../data/caseStudyTypes'

// A short, silent demo clip. It plays while it is on screen and pauses when it scrolls away, so a
// page with several clips stays light. Someone who prefers reduced motion gets the poster frame
// and can press play. A click or tap pauses and resumes it.
export default function CaseStudyVideo({ video }: { video: Video }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.35 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const toggle = () => {
    const el = ref.current
    if (!el) return
    if (el.paused) void el.play().catch(() => {})
    else el.pause()
  }

  return (
    <figure className="flex flex-col gap-4">
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        aria-label={video.alt}
        muted
        loop
        playsInline
        preload="metadata"
        onClick={toggle}
        style={{ aspectRatio: video.aspect ?? 1512 / 980 }}
        className="w-full cursor-pointer rounded-xl border border-hairline bg-[#181716]"
      />
      {video.caption && <figcaption className="text-sm text-muted">{video.caption}</figcaption>}
    </figure>
  )
}
