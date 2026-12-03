import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import beachPhoto from '../assets/about-beach.webp'
import bassPhoto from '../assets/about-bass.webp'
import concertPhoto from '../assets/about-concert.webp'
import chrisPortrait from '../assets/chris-portrait.jpg'

const EMAIL = 'chrblair@gmail.com'
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from chrisblair.design')}`
const LINKEDIN = 'https://www.linkedin.com/in/chris-blair-5526a16'
const QUOTE_SECONDS = 8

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
  'rounded-full border border-border bg-bg px-6 py-3 text-[13px] font-semibold text-ink transition-colors duration-200 hover:bg-ink hover:text-bg'
const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)'

export default function Bio() {
  const reduceMotion = useReducedMotion()
  const [quote, setQuote] = useState(0)
  const [paused, setPaused] = useState(false)
  const [fanned, setFanned] = useState(false)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const frame = useRef(0)

  // Rotate the quotes. Hovering or focusing a quote holds it, and reduced motion keeps the first.
  useEffect(() => {
    if (reduceMotion || paused) return
    const id = window.setInterval(() => setQuote((q) => (q + 1) % QUOTES.length), QUOTE_SECONDS * 1000)
    return () => window.clearInterval(id)
  }, [reduceMotion, paused])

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

      {/* Every quote sits in the same grid cell, so the block is as tall as the longest one and
          nothing below it jumps when they change. Only the current one is visible. */}
      <div
        className="-mt-6 grid"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {QUOTES.map((q, i) => {
          const current = i === quote
          return (
            <figure
              key={current ? `current-${quote}` : q.name}
              aria-hidden={!current}
              className={`m-0 flex flex-col gap-8 [grid-area:1/1] ${current ? '' : 'invisible'}`}
            >
              <blockquote
                className="m-0 max-w-[1000px] font-display text-[clamp(32px,4.6vw,48px)] leading-[1.08] font-bold tracking-[-0.04em] text-pretty text-heading"
                style={current && !reduceMotion ? { animation: `wipe-in 0.9s cubic-bezier(0.65, 0, 0.35, 1) both` } : undefined}
              >
                <span className="text-accent">“</span>
                {q.text}
                <span className="text-accent">”</span>
              </blockquote>
              <figcaption
                className={`${MONO} text-muted`}
                style={current && !reduceMotion ? { animation: 'fade-in 0.5s ease 0.6s both' } : undefined}
              >
                <span className="text-ink">{q.name}</span> · {q.role}
              </figcaption>
            </figure>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-20 gap-y-12 border-t border-hairline pt-12">
        <div className="flex flex-[1_1_420px] flex-col gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-[18px] font-bold text-heading">Chris Blair</p>
            <p className={`${MONO} text-label`}>Design leader · Atlanta</p>
          </div>
          <p className="text-[18px] leading-[1.6] text-pretty text-body">
            I’ve never stopped designing, and I don’t plan to. Staying hands-on keeps my feedback specific
            and keeps me honest about what’s actually hard. I’d rather sit next to a designer and work a
            problem through than send notes from a distance. The best leaders I’ve had could still do the
            job, and that’s the kind of leader I try to be.
          </p>
          <div className="flex flex-wrap gap-3">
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

        <div className="flex flex-[1_1_420px] justify-center">
          <div
            className="relative h-[360px] w-[440px] max-w-full shrink-0"
            onPointerEnter={(e) => !reduceMotion && e.pointerType === 'mouse' && setFanned(true)}
            onPointerLeave={() => setFanned(false)}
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
                    transition: `transform 0.6s ${EASE}`,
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
