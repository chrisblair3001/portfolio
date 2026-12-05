import { useEffect, useRef } from 'react'

// Text that changes by turning to dust. Every few seconds the current item breaks into dots in its
// own colours, the dust drifts, then pours into the next item and crossfades back to solid text.
// Hovering it with a mouse dusts it locally. Used for the hero phrase and the About quotes. The
// default motion was tuned in the Whisper particle tuner.
//
// Every item is also rendered invisibly in the same grid cell, so the block is always as big as the
// biggest item and nothing around it moves when the text changes.

export const WHISPER = {
  density: 1.75, // pixels between sampled dots
  size: 0.75, // dot radius relative to the spacing
  burst: 10, // outward kick when the text dissolves
  swirl: 0.1, // spin around the text's centre
  float: 0.95, // upward drift while loose (negative falls)
  noise: 0.63, // random wander, and a shimmer while re-forming
  scatter: 220, // ms the dust floats before re-forming
  pull: 0.09, // spring strength towards the new text
  damping: 0.665, // velocity kept per frame
  order: 1, // 0 keeps dots in order left to right, 1 sends each anywhere
  stagger: 0.75, // delay sweeping across the text while re-forming
  origin: 0, // where the stagger starts: 0 left, 0.5 centre, 1 right
  solid: 800, // ms crossfade from dots to the solid text
  fade: 120, // ms the solid text takes to give way to the dust
  cursor: 1.1, // how hard the pointer pushes the dust
  hold: 3.2, // seconds each item stays
}
export type ParticleSettings = typeof WHISPER

/**
 * One run of text in an item. A className can change its colour, e.g. a quote mark in the accent.
 * A fixed piece leads every item and never dissolves: it is drawn once, solid, over its place.
 */
export type Piece = { text: string; className?: string; fixed?: boolean }

// Text with no colour of its own (a gradient clipped to the text) gets dots from this gradient. It
// matches DRIFT_GRADIENT below: a radial gradient on a background SIZE times the text's width, whose
// position drifts from 0% to 100%. Each dot takes the colour under it in the live drift, frame by
// frame.
const G1 = [241, 252, 247]
const G2 = [142, 228, 188]
const G3 = [198, 171, 242]
const SIZE = 1.4
// The ellipse's centre and radii, as fractions of the background (keep in step with DRIFT_GRADIENT).
// On phones the phrase box is the full screen width and two lines tall while the words stop short
// of its right edge, so there the ellipse is narrower, sits higher, and reaches down to the second
// line, so the lilac still lands on the text.
const ELLIPSE = { cx: 0.32, cy: 0.3, rx: 0.6, ry: 1.2 }
const ELLIPSE_PHONE = { cx: 0.34, cy: 0.2, rx: 0.55, ry: 0.9 }
const PHONE = '(max-width: 639px)'
const STOPS: [number, number[]][] = [
  [0, G1],
  [0.36, G2],
  [0.6, G2],
  [0.9, G3],
  [1, G3],
]
const BUCKETS = 24
const GRADIENT = Array.from({ length: BUCKETS }, (_, z) => {
  const f = z / (BUCKETS - 1)
  const k = Math.max(1, STOPS.findIndex(([s]) => s >= f))
  const [s0, from] = STOPS[k - 1]
  const [s1, to] = STOPS[k]
  const t = s1 > s0 ? (f - s0) / (s1 - s0) : 0
  return `rgb(${from.map((c, i) => Math.round(c + (to[i] - c) * t)).join(',')})`
})

/**
 * Mostly mint: a near-white glow off to the upper left of centre, mint through the middle, and
 * lavender around the far edge of the ellipse as an accent. The background is wider than the text
 * and slides slowly back and forth under it (the gradient-drift keyframes in index.css) unless the
 * visitor prefers reduced motion, so the glow wanders and the lavender comes and goes at the end.
 */
export const DRIFT_GRADIENT =
  'bg-[radial-gradient(ellipse_60%_120%_at_32%_30%,var(--color-g1)_0%,var(--color-g2)_36%,var(--color-g2)_60%,var(--color-g3)_90%)] max-sm:bg-[radial-gradient(ellipse_55%_90%_at_34%_20%,var(--color-g1)_0%,var(--color-g2)_36%,var(--color-g2)_60%,var(--color-g3)_90%)] bg-[length:140%_100%] bg-[position:50%_0%] motion-safe:animate-[gradient-drift_4s_ease-in-out_-2s_infinite_alternate] bg-clip-text text-transparent [-webkit-background-clip:text]'

// How far the background has slid right now, as a fraction of its width.
function driftOf(el: HTMLElement) {
  const pos = parseFloat(getComputedStyle(el).backgroundPositionX)
  const x = Number.isFinite(pos) ? pos / 100 : 0.5
  return ((SIZE - 1) * x) / SIZE
}

// The gradient bucket for a point at (u, v) on the background, before the drift.
const bucketAt = (u: number, v: number, drift: number, e: typeof ELLIPSE) =>
  Math.round(Math.min(1, Math.hypot((u + drift - e.cx) / e.rx, (v - e.cy) / e.ry)) * (BUCKETS - 1))

// How far past the text the dust may travel before it is cut off.
const BLEED = 140

// `c` is a fixed colour's index, or -1 for gradient text, whose colour comes from `gu` and `gv`: the
// dot's place on the gradient's background before the drift. `k` is the colour index it is drawn in.
type Dot = { x: number; y: number; c: number; gu: number; gv: number }
type Sample = { pts: Dot[]; left: number; right: number; top: number; bottom: number; cx: number; cy: number }
type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  c: number
  gu: number
  gv: number
  k: number
  act: number
  r: number
  die: boolean
}

// Each word is its own nowrap span (so lines only break between words) holding a span per piece,
// plus a zero-size marker whose bottom edge is the text baseline.
function fill(el: HTMLElement, item: Piece[]) {
  const words: Piece[][] = [[]]
  for (const piece of item) {
    piece.text.split(' ').forEach((part, i) => {
      if (i > 0) words.push([])
      if (part) words[words.length - 1].push({ text: part, className: piece.className })
    })
  }
  el.replaceChildren()
  words.filter((w) => w.length).forEach((word, i) => {
    if (i) el.append(' ')
    const w = document.createElement('span')
    w.dataset.word = ''
    w.style.whiteSpace = 'nowrap'
    for (const piece of word) {
      const s = document.createElement('span')
      s.dataset.piece = ''
      if (piece.className) s.className = piece.className
      if (piece.fixed) {
        s.dataset.fixed = ''
        s.style.visibility = 'hidden'
      }
      s.textContent = piece.text
      w.append(s)
    }
    const base = document.createElement('span')
    base.style.cssText = 'display:inline-block;width:0;height:0'
    w.append(base)
    el.append(w)
  })
}

const transparent = (colour: string) => colour === 'transparent' || /rgba\(.*,\s*0\)$/.test(colour)

export default function ParticleText({
  items,
  animate,
  settings,
  paused = false,
  onIndex,
  className = '',
  block = false,
  wrapClassName = '',
  justify = 'justify-self-center',
}: {
  items: Piece[][]
  animate: boolean
  settings?: Partial<ParticleSettings>
  /** Holds the current item (e.g. while it's hovered). Dusting with the cursor still works. */
  paused?: boolean
  /** Called with the new item's index as each one forms. */
  onIndex?: (index: number) => void
  /** Classes for the text itself, e.g. a gradient. */
  className?: string
  /** A block that fills its line, instead of an inline block centred on it. */
  block?: boolean
  /** Extra classes for the wrapper, e.g. to make it a full-width block on small screens only. */
  wrapClassName?: string
  /** How the live text sits in its block when it isn't a full-width block. */
  justify?: string
}) {
  const textRef = useRef<HTMLSpanElement>(null)
  const leadRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  const onIndexRef = useRef(onIndex)
  useEffect(() => {
    pausedRef.current = paused
    onIndexRef.current = onIndex
  })

  useEffect(() => {
    const el = textRef.current
    const canvas = canvasRef.current
    if (!el) return
    fill(el, items[0])

    // Lay the solid copy of a fixed lead (e.g. "for") exactly over its hidden place in the text.
    const lead = leadRef.current
    const placeLead = () => {
      const spot = el.querySelector<HTMLElement>('[data-fixed]')
      const wrap = el.parentElement
      if (!lead || !spot || !wrap) return
      const a = spot.getBoundingClientRect()
      const b = wrap.getBoundingClientRect()
      lead.style.left = `${a.left - b.left}px`
      lead.style.top = `${a.top - b.top}px`
    }
    placeLead()
    const leadRo = new ResizeObserver(placeLead)
    if (lead && el.parentElement) leadRo.observe(el.parentElement)
    document.fonts?.ready.then(placeLead)

    if (!animate || !canvas) return () => leadRo.disconnect()
    const ctx = canvas.getContext('2d')
    if (!ctx) return () => leadRo.disconnect()

    const p = { ...WHISPER, ...settings }
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const colours = [...GRADIENT]
    const colourIndex = new Map<string, number>()
    const solid = (c: string) => {
      let i = colourIndex.get(c)
      if (i === undefined) {
        i = colours.push(c) - 1
        colourIndex.set(c, i)
      }
      return i
    }
    let w = 0
    let h = 0
    let idx = 0
    let mode: 'solid' | 'scatter' | 'form' | 'settle' | 'poke' = 'solid'
    let parts: Particle[] = []
    let cur: Sample | null = null
    let partOp = 0
    let phaseAt = 0
    let nearAt = 0
    let settleAt = 0
    let nextAt = performance.now() + p.hold * 1000
    let last = 0
    let px: number | null = null
    let py = 0
    let lastMove = 0
    let visible = true
    let dirty = false
    let frame = 0

    const size = () => {
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      cur = null
    }

    // Draw each word, piece by piece, in its exact font, colour and position, then keep a dot
    // wherever it inked.
    const sample = (): Sample => {
      const c0 = canvas.getBoundingClientRect()
      const tr = el.getBoundingClientRect()
      const pts: Dot[] = []
      const gl = tr.left - c0.left
      const gw = tr.width || 1
      const gt = tr.top - c0.top
      const gh = tr.height || 1
      for (const word of el.querySelectorAll<HTMLElement>('[data-word]')) {
        const wr = word.getBoundingClientRect()
        const br = (word.lastElementChild as HTMLElement).getBoundingClientRect()
        const fs = parseFloat(getComputedStyle(word).fontSize) || 100
        const pad = fs * 0.5
        const W = Math.ceil(wr.width + pad * 2)
        const H = Math.ceil(fs * 1.6)
        const by = fs * 1.15
        const off = document.createElement('canvas')
        off.width = W
        off.height = H
        const g = off.getContext('2d', { willReadFrequently: true })
        if (!g) continue
        const ox = wr.left - c0.left - pad
        const oy = br.bottom - c0.top - by
        for (const piece of word.querySelectorAll<HTMLElement>('[data-piece]:not([data-fixed])')) {
          const cs = getComputedStyle(piece)
          const pr = piece.getBoundingClientRect()
          g.clearRect(0, 0, W, H)
          g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
          if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
          g.textBaseline = 'alphabetic'
          g.fillStyle = '#fff'
          g.fillText(piece.textContent ?? '', pr.left - wr.left + pad, by)
          const own = transparent(cs.color) ? -1 : solid(cs.color)
          const data = g.getImageData(0, 0, W, H).data
          const step = p.density
          for (let y = 0; y < H; y += step) {
            for (let x = 0; x < W; x += step) {
              const jx = Math.min(W - 1, Math.max(0, Math.round(x + (Math.random() - 0.5) * step)))
              const jy = Math.min(H - 1, Math.max(0, Math.round(y + (Math.random() - 0.5) * step)))
              if (data[(jy * W + jx) * 4 + 3] > 110) {
                const X = ox + jx
                pts.push({ x: X, y: oy + jy, c: own, gu: (X - gl) / gw / SIZE, gv: (oy + jy - gt) / gh })
              }
            }
          }
        }
      }
      const left = tr.left - c0.left
      const top = tr.top - c0.top
      return { pts, left, right: left + tr.width, top, bottom: top + tr.height, cx: left + tr.width / 2, cy: top + tr.height / 2 }
    }

    const setSolid = (o: number, ms: number) => {
      el.style.transition = `opacity ${Math.round(ms)}ms ease`
      el.style.opacity = String(o)
    }

    const near = (S: Sample | null) =>
      !!S && px !== null && performance.now() - lastMove < 1200 &&
      px > S.left - 24 && px < S.right + 24 && py > S.top && py < S.bottom

    const dissolve = (t: number, poke: boolean) => {
      if (!cur) cur = sample()
      const S = cur
      if (!S.pts.length) {
        nextAt = t + 1000
        return
      }
      const hw = (S.right - S.left) / 2 || 1
      const hh = (S.bottom - S.top) / 2 || 1
      parts = S.pts.map((q) => {
        const o: Particle = { x: q.x, y: q.y, vx: 0, vy: 0, tx: q.x, ty: q.y, c: q.c, gu: q.gu, gv: q.gv, k: 0, act: 0, r: 0.7 + Math.random() * 0.6, die: false }
        if (!poke && p.burst > 0) {
          const dx = (q.x - S.cx) / hw
          const dy = (q.y - S.cy) / hh
          const dl = Math.hypot(dx, dy) || 1
          const a = Math.random() * Math.PI * 2
          const sp = p.burst * (0.35 + Math.random() * 0.9)
          o.vx = (Math.cos(a) * 0.55 + (dx / dl) * 0.45) * sp
          o.vy = (Math.sin(a) * 0.55 + (dy / dl) * 0.45) * sp
        }
        return o
      })
      partOp = 1
      setSolid(0, poke ? 90 : p.fade)
      mode = poke ? 'poke' : 'scatter'
      phaseAt = t
      nearAt = t
    }

    // Swap in the next item and send every dot to a point on it. Dots left over fade out.
    const switchItem = (t: number) => {
      idx = (idx + 1) % items.length
      fill(el, items[idx])
      placeLead()
      onIndexRef.current?.(idx)
      const S = (cur = sample())
      if (!S.pts.length) return
      const tg = S.pts.slice()
      while (parts.length < tg.length) {
        const s = parts[Math.floor(Math.random() * parts.length)] ?? { x: S.cx, y: S.cy, vx: 0, vy: 0 }
        parts.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, tx: 0, ty: 0, c: 0, gu: 0, gv: 0, k: 0, act: 0, r: 0.7 + Math.random() * 0.6, die: false })
      }
      parts.sort((a, b) => a.x - b.x)
      tg.sort((a, b) => a.x - b.x)
      for (let i = 0; i < tg.length; i++) {
        if (Math.random() < p.order) {
          const j = Math.floor(Math.random() * tg.length)
          ;[tg[i], tg[j]] = [tg[j], tg[i]]
        }
      }
      const span = S.right - S.left || 1
      const oc = S.left + span * p.origin
      const oR = Math.max(oc - S.left, S.right - oc) || 1
      const aim = (q: Particle, g: Dot, die: boolean) => {
        q.tx = g.x
        q.ty = g.y
        q.c = g.c
        q.gu = g.gu
        q.gv = g.gv
        q.die = die
        q.act = t + p.stagger * 900 * Math.min(1, Math.abs(g.x - oc) / oR)
      }
      const n = parts.length
      const L = tg.length
      const used = new Array<boolean>(n)
      for (let j = 0; j < L; j++) {
        const pi = Math.floor((j * n) / L)
        used[pi] = true
        aim(parts[pi], tg[j], false)
      }
      for (let k = 0; k < n; k++) if (!used[k]) aim(parts[k], tg[Math.floor(Math.random() * L)], true)
      mode = 'form'
      phaseAt = t
    }

    const settle = (t: number) => {
      mode = 'settle'
      settleAt = t
      parts = parts.filter((q) => !q.die)
      setSolid(1, p.solid)
    }

    const clear = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }

    const draw = (t: number) => {
      const base = Math.max(0.35, p.density * 0.5 * p.size)
      // Gradient dots take the colour under them in the live, drifting gradient, so the dust and the
      // solid text it hands over to always agree, and each phrase picks up where the last one was.
      const drift = driftOf(el)
      const e = window.matchMedia(PHONE).matches ? ELLIPSE_PHONE : ELLIPSE
      for (const q of parts) q.k = q.c >= 0 ? q.c : bucketAt(q.gu, q.gv, drift, e)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const dieA = mode === 'form' ? Math.max(0, 1 - (t - phaseAt) / 700) : 0
      for (let pass = 0; pass < 2; pass++) {
        ctx.globalAlpha = pass ? partOp * dieA : partOp
        if (ctx.globalAlpha <= 0.01) continue
        for (let c = 0; c < colours.length; c++) {
          ctx.fillStyle = colours[c]
          ctx.beginPath()
          for (const q of parts) {
            if (q.k !== c || q.die !== !!pass) continue
            const rad = base * q.r
            ctx.moveTo(q.x + rad, q.y)
            ctx.arc(q.x, q.y, rad, 0, Math.PI * 2)
          }
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const tick = (t: number) => {
      frame = requestAnimationFrame(tick)
      const k = (last ? Math.min(48, t - last) : 16.7) / 16.667
      last = t
      if (mode === 'solid') {
        if (!visible || pausedRef.current) nextAt = Math.max(nextAt, t + 600)
        if (!visible) return
        if (p.cursor > 0 && px !== null) {
          if (!cur) cur = sample()
          if (near(cur)) dissolve(t, true)
        }
        if (mode === 'solid' && t >= nextAt) dissolve(t, false)
        if (mode === 'solid') {
          if (dirty) {
            clear()
            dirty = false
          }
          return
        }
      }
      const S = cur
      const cx = S ? S.cx : w / 2
      const cy = S ? S.cy : h / 2
      const live = p.cursor > 0 && px !== null && performance.now() - lastMove < 1500
      const R = 60 + 40 * p.cursor
      const damp = Math.pow(p.damping, k)
      let err = 0
      let cnt = 0
      for (const q of parts) {
        const free = mode === 'scatter' || (mode === 'form' && t < q.act)
        if (free) {
          const dx = q.x - cx
          const dy = q.y - cy
          q.vx += (-dy * p.swirl * 0.0016 + (Math.random() - 0.5) * p.noise) * k
          q.vy += (dx * p.swirl * 0.0016 + (Math.random() - 0.5) * p.noise - p.float * 0.06) * k
        } else {
          q.vx += (q.tx - q.x) * p.pull * k
          q.vy += (q.ty - q.y) * p.pull * k
          if (p.noise > 0 && mode !== 'settle') {
            q.vx += (Math.random() - 0.5) * p.noise * 0.15 * k
            q.vy += (Math.random() - 0.5) * p.noise * 0.15 * k
          }
        }
        if (live && px !== null) {
          const ex = q.x - px
          const ey = q.y - py
          const d2 = ex * ex + ey * ey
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1
            const f = ((R - d) / R) * p.cursor * 1.5 * k
            q.vx += (ex / d) * f
            q.vy += (ey / d) * f
          }
        }
        q.vx *= damp
        q.vy *= damp
        q.x += q.vx * k
        q.y += q.vy * k
        if (!q.die) {
          err += Math.abs(q.tx - q.x) + Math.abs(q.ty - q.y)
          cnt++
        }
      }
      const avg = cnt ? err / cnt : 0
      const since = t - phaseAt
      if (mode === 'scatter' && since >= p.scatter) switchItem(t)
      else if (mode === 'form' && ((avg < 0.6 && since > 300 + p.stagger * 900) || since > 6000)) settle(t)
      else if (mode === 'poke') {
        if (near(S)) nearAt = t
        if (t - nearAt > 700 && avg < 0.6) settle(t)
      }
      if (mode === 'settle') {
        partOp = Math.max(0, 1 - (t - settleAt) / Math.max(1, p.solid))
        if (partOp <= 0) {
          mode = 'solid'
          parts = []
          nextAt = t + p.hold * 1000
          dirty = true
          clear()
          return
        }
      }
      draw(t)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = canvas.getBoundingClientRect()
      px = e.clientX - r.left
      py = e.clientY - r.top
      lastMove = performance.now()
    }
    const onLeave = () => {
      px = null
    }

    const ro = new ResizeObserver(size)
    ro.observe(canvas)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(canvas)
    window.addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    size()
    let cancelled = false
    const start = () => {
      if (cancelled) return
      cur = null
      frame = requestAnimationFrame(tick)
    }
    ;(document.fonts?.ready ?? Promise.resolve()).then(start, start)

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      ro.disconnect()
      leadRo.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      el.style.opacity = ''
      el.style.transition = ''
    }
  }, [items, animate, settings])

  // Padding with an equal negative margin keeps overhangs and descenders inside a clipped gradient.
  const text = `-mx-[0.14em] -my-[0.2em] px-[0.14em] py-[0.2em] [grid-area:1/1] ${className}`
  return (
    <span className={`relative ${block ? 'grid' : 'inline-grid'} ${wrapClassName}`}>
      {items.map((item, i) => (
        <span key={i} aria-hidden="true" className={`invisible ${text}`}>
          {item.map((piece, j) => (
            <span key={j} className={piece.className}>
              {piece.text}
            </span>
          ))}
        </span>
      ))}
      {items[0][0]?.fixed && (
        <span ref={leadRef} aria-hidden="true" className={`absolute whitespace-nowrap ${items[0][0].className ?? ''}`}>
          {items[0][0].text.trim()}
        </span>
      )}
      <span ref={textRef} className={`${text} ${block ? "" : justify} self-start`} />
      {animate && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ inset: -BLEED, width: `calc(100% + ${BLEED * 2}px)`, height: `calc(100% + ${BLEED * 2}px)` }}
        />
      )}
    </span>
  )
}
