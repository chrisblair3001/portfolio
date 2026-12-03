import { useReducedMotion } from 'framer-motion'
import ParticlePhrase from './ParticlePhrase'

// The fixed first half of the headline is plain text; only the phrase after it rotates.
const STATIC_HEADING = 'Design leadership for'
const PHRASES = ['the age of AI', 'shipping products', 'human beings', 'hard problems', 'taste & craft']

export default function Intro() {
  const reduceMotion = useReducedMotion()

  return (
    <h1
      aria-label={`${STATIC_HEADING} ${PHRASES.join(', ')}`}
      className="relative m-0 w-full text-center font-display text-[clamp(40px,8.3vw,107px)] leading-[0.92] font-bold tracking-[-0.045em] text-balance text-heading"
    >
      <span aria-hidden="true">
        {/* On big screens the fixed half keeps a line of its own, so only the phrase's line changes. */}
        <span className="lg:whitespace-nowrap">{STATIC_HEADING}</span> <br className="hidden lg:inline" />
        <ParticlePhrase phrases={PHRASES} animate={!reduceMotion} />
      </span>
    </h1>
  )
}
