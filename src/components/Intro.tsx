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
        {STATIC_HEADING} <ParticlePhrase phrases={PHRASES} animate={!reduceMotion} />
      </span>
    </h1>
  )
}
