import { Link } from 'react-router-dom'
import { PAGE } from '../components/pageWidth'

export default function NotFound() {
  return (
    <div className={`${PAGE} flex min-h-screen flex-col items-start justify-center gap-6`}>
      <p className="font-display text-[clamp(32px,5vw,48px)] leading-[0.95] font-bold tracking-[-0.045em] text-heading">Page not found</p>
      <Link to="/" className="text-sm font-bold text-accent uppercase">
        ← Back home
      </Link>
    </div>
  )
}
