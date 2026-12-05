import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import beachPhoto from '../assets/about-beach.webp'
import bassPhoto from '../assets/about-bass.webp'
import concertPhoto from '../assets/about-concert.webp'
import chrisPortrait from '../assets/chris-portrait.jpg'
import ParticleText, { type Piece } from './ParticleText'

const EMAIL = 'chrblair@gmail.com'
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from chrisblair.design')}`
const LINKEDIN = 'https://www.linkedin.com/in/chris-blair-5526a16'
const QUOTE_SECONDS = 8
const QUOTE_MOTION = { hold: QUOTE_SECONDS }

const QUOTES = [
  {
    text: 'The health of his team is always his priority, and he excels in keeping everyone happy and thriving.',
    name: 'Ben Wooten',
    role: 'Senior Product Designer',
  },
  {
    text: 'He consistently turned ideas into working features fast. I’d jump at the chance to work with him again.',
    name: 'Alan Roberts',
    role: 'Director of Product, Airia',
  },
]

// Each quote as particle text, with its marks in the accent colour.
const QUOTE_ITEMS: Piece[][] = QUOTES.map((q) => [
  { text: '“', className: 'text-accent' },
  { text: q.text },
  { text: '”', className: 'text-accent' },
])

// The prints, back to front. `stack` is the resting pile and `fan` is the spread on hover, as an
// offset from the centre of the collage and a rotation.
const PRINTS = [
  { src: beachPhoto, alt: 'Chris and his wife on the beach', stack: [-26, 6, -7], fan: [-150, 26, -16] },
  { src: concertPhoto, alt: 'Chris and his daughter at a concert', stack: [-9, 0, -2], fan: [-62, 4, -6] },
  { src: bassPhoto, alt: 'Playing bass at home', stack: [9, 2, 4], fan: [22, 6, 8] },
  { src: chrisPortrait, alt: 'Chris Blair', stack: [0, 0, 1], fan: [100, 24, 13], position: '50% 18%' },
]

const MONO = 'font-mono text-[13px] font-medium tracking-[0.06em] uppercase'
const PILL =
  'rounded-full border border-border bg-bg px-6 py-3 text-center text-[13px] font-semibold whitespace-nowrap text-ink transition-colors duration-200 hover:bg-ink hover:text-bg max-sm:flex-1 max-sm:px-2'
const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)'

export default function Bio() {
  const reduceMotion = useReducedMotion()
  const [quote, setQuote] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const narrow = useNarrow()
  const collage = useRef<HTMLDivElement>(null)
  const seen = useSeen(collage)
  // Phones have no hover, and a closed stack hides most of the photos, so there the stack fans out
  // by itself the first time it scrolls into view, and stays open (at once with reduced motion).
  const fanned = hovered || (narrow && (seen || !!reduceMotion))
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  // The prints drift a few pixels with the pointer, each a little more than the one beneath it.
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 2 - 1
    const y = ((e.clientY - r.top) / r.height) * 2 - 1
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => setPointer({ x, y }))
  }

  const onPointerLeave = () => {
    cancelAnimationFrame(frame.current)
    setPointer({ x: 0, y: 0 })
  }

  return (
    <section
      className="flex w-full flex-col gap-16 overflow-x-clip"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <h2 className={`${MONO} text-label`}>// About</h2>

      {/* The quotes turn to dust and re-form as the next one. Hovering or focusing a quote holds
          it, and reduced motion keeps the first. Every quote and caption also sits invisibly in the
          same place, so the block is as tall as the longest and nothing below it jumps. */}
      <figure
        className="-mt-6 m-0 flex flex-col gap-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <blockquote
          aria-label={QUOTES.map((q) => `“${q.text}” ${q.name}, ${q.role}`).join(' ')}
          className="m-0 max-w-[1000px] font-display text-[clamp(32px,4.6vw,48px)] leading-[1.08] font-bold tracking-[-0.04em] text-pretty text-heading"
        >
          <span aria-hidden="true">
            <ParticleText
              items={QUOTE_ITEMS}
              animate={!reduceMotion}
              settings={QUOTE_MOTION}
              paused={paused}
              onIndex={setQuote}
              block
            />
          </span>
        </blockquote>
        <figcaption aria-hidden="true" className={`${MONO} grid text-muted`}>
          {QUOTES.map((q, i) => (
            <span
              key={i === quote ? `current-${quote}` : q.name}
              className={`[grid-area:1/1] ${i === quote ? '' : 'invisible'}`}
              style={i === quote && !reduceMotion ? { animation: 'fade-in 0.6s ease 0.5s both' } : undefined}
            >
              <span className="text-ink">{q.name}</span> · {q.role}
            </span>
          ))}
        </figcaption>
      </figure>

      {/* Side by side on wide screens. Stacked, the photos come first, between the quotes and the bio. */}
      <div className="flex flex-col gap-12 border-t border-hairline pt-12 xl:flex-row xl:items-center xl:gap-20">
        <div className="flex min-w-0 flex-col gap-6 xl:flex-1">
          <div className="flex flex-col gap-1">
            <p className="text-[18px] font-bold text-heading">Chris Blair</p>
            <p className={`${MONO} text-label`}>Design leader · Atlanta</p>
          </div>
          <p className="text-[18px] leading-[1.6] text-pretty text-body">
            I lead design teams, and I still love doing the work myself. Staying hands-on keeps me close to
            the craft and to the people doing it. My favorite work happens alongside product and
            engineering, figuring things out together. And I make sure leadership sees the thinking behind
            the work, not just the pixels.
          </p>
          {/* On phones the three share one row equally instead of wrapping. */}
          <div className="flex gap-3 max-sm:gap-2">
            <a href={MAILTO} className={PILL}>
              Email me
            </a>
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className={PILL}>
              LinkedIn →
            </a>
            <Link to="/resume" className={PILL}>
              Resume →
            </Link>
          </div>
        </div>

        {/* On phones the collage is drawn at 60% and shifted to centre the open fan. */}
        <div className="relative flex h-[250px] min-w-0 justify-center max-xl:order-first sm:h-[360px] xl:flex-1">
          <div
            ref={collage}
            className="absolute top-1/2 left-1/2 h-[360px] w-[440px] shrink-0 -translate-1/2 max-sm:translate-x-[calc(-50%+16px)] max-sm:scale-[0.6]"
            onPointerEnter={(e) => !reduceMotion && e.pointerType === 'mouse' && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
          >
            {PRINTS.map((p, n) => {
              const [x, y, r] = fanned ? p.fan : p.stack
              const dx = pointer.x * (n + 1) * 3
              const dy = pointer.y * (n + 1) * 2
              return (
                <img
                  key={p.alt}
                  src={p.src}
                  alt={p.alt}
                  className="absolute top-[60px] left-[calc(50%-90px)] block h-[224px] w-[180px] rounded-md border-8 border-ink object-cover"
                  style={{
                    objectPosition: p.position,
                    transform: `translate(${x + dx}px, ${y + dy}px) rotate(${r}deg)`,
                    // The scroll-in fan on phones is slower and deals the prints out one after another.
                    transition: narrow
                      ? `transform 1.1s ${EASE} ${fanned ? n * 90 : 0}ms`
                      : `transform 0.6s ${EASE}`,
                  }}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

// Whether an element has been well into view (half of it on screen) at least once.
function useSeen(ref: React.RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, seen])
  return seen
}

// Whether the screen is phone-sized (below Tailwind's sm breakpoint).
function useNarrow() {
  const query = '(max-width: 639px)'
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setNarrow(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return narrow
}
