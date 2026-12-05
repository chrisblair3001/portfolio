import { useReducedMotion } from 'framer-motion'
import ParticleText, { DRIFT_GRADIENT, type Piece } from './ParticleText'

// The fixed first half of the headline is plain text; only the phrase after it rotates.
const STATIC_HEADING = 'Design leadership for'
const PHRASES = ['the age of AI', 'shipping products', 'human beings', 'hard problems', 'taste & craft']

// On phones "for" leads the phrase's first line, so long phrases wrap under it instead of leaving
// "for" alone on a line, but it stays solid while the phrase changes. From sm up it belongs to the
// fixed half instead, so there it is hidden here.
const ITEMS: Piece[][] = PHRASES.map((text) => [{ text: 'for ', className: 'text-heading sm:hidden', fixed: true }, { text }])

// A gentler change than the quotes: the dust breaks away softly, floats a little longer, and eases
// into the next phrase without snapping, then fades back to solid text slowly.
const MOTION = { burst: 4, fade: 320, scatter: 520, pull: 0.045, damping: 0.72, noise: 0.45, stagger: 1, solid: 1100 }

export default function Intro() {
  const reduceMotion = useReducedMotion()

  // The fixed half always has its own line(s) and the phrase block below is sized for the longest
  // phrase, so the headline keeps its shape while the phrase changes. Phones get a bigger,
  // left-aligned stack: "Design / leadership / for <phrase>".
  return (
    <h1
      aria-label={`${STATIC_HEADING} ${PHRASES.join(', ')}`}
      className="relative m-0 w-full text-center font-display text-[clamp(40px,8.3vw,107px)] leading-[0.92] font-bold tracking-[-0.045em] text-balance text-heading max-sm:text-left max-sm:text-[16vw] max-sm:leading-[0.88] max-sm:tracking-[-0.05em]"
    >
      <span aria-hidden="true">
        <span className="lg:whitespace-nowrap">
          Design
          <br className="sm:hidden" /> leadership<span className="max-sm:hidden"> for</span>
        </span>
        <br />
        <ParticleText
          items={ITEMS}
          animate={!reduceMotion}
          settings={MOTION}
          className={DRIFT_GRADIENT}
          wrapClassName="max-sm:grid"
          justify="justify-self-center max-sm:justify-self-start"
        />
      </span>
    </h1>
  )
}
