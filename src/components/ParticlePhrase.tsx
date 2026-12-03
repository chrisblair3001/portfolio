import { useEffect, useRef } from 'react'

// The rotating phrase in the hero headline. Every few seconds the gradient words break into dust,
// the dust drifts, then pours into the next phrase and crossfades back to solid text. Hovering the
// words with a mouse dusts them locally. Tuned in the Whisper particle tuner.
const SETTINGS = {
  density: 1.75, // pixels between sampled dots
  size: 0.75, // dot radius relative to the spacing
  burst: 10, // outward kick when the phrase dissolves
  swirl: 0.1, // spin around the phrase's centre
  float: 0.95, // upward drift while loose (negative falls)
  noise: 0.63, // random wander, and a shimmer while re-forming
  scatter: 310, // ms the dust floats before re-forming
  pull: 0.07, // spring strength towards the new phrase
  damping: 0.665, // velocity kept per frame
  order: 1, // 0 keeps dots in order left to right, 1 sends each anywhere
  stagger: 1.15, // delay sweeping across the phrase while re-forming
  origin: 0, // where the stagger starts: 0 left, 0.5 centre, 1 right
  solid: 1200, // ms crossfade from dots to the solid text
  cursor: 1.1, // how hard the pointer pushes the dust
  hold: 3.2, // seconds each phrase stays
}

const G1 = [198, 244, 50] // --color-g1
const G2 = [53, 224, 196] // --color-g2
const BUCKETS = 12
const COLOURS = Array.from({ length: BUCKETS }, (_, z) => {
  const f = z / (BUCKETS - 1)
  return `rgb(${G1.map((c, i) => Math.round(c + (G2[i] - c) * f)).join(',')})`
})

// How far past the headline the dust may travel before it is cut off.
const BLEED = 140

type Dot = { x: number; y: number; b: number }
type Sample = { pts: Dot[]; left: number; right: number; top: number; bottom: number; cx: number; cy: number }
type Particle = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; b: number; act: number; r: number; die: boolean }

// Each word is its own nowrap span so the phrase only breaks between words, and each word carries a
// zero-size marker whose bottom edge is the text baseline.
function fill(el: HTMLElement, phrase: string) {
  el.replaceChildren()
  phrase.split(' ').forEach((word, i) => {
    if (i) el.append(' ')
    const w = document.createElement('span')
    w.dataset.word = word
    w.style.whiteSpace = 'nowrap'
    w.append(word)
    const base = document.createElement('span')
    base.style.cssText = 'display:inline-block;width:0;height:0'
    w.append(base)
    el.append(w)
  })
}

export default function ParticlePhrase({ phrases, animate }: { phrases: string[]; animate: boolean }) {
  const phraseRef = useRef<HTMLSpanElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = phraseRef.current
    const canvas = canvasRef.current
    if (!el) return
    fill(el, phrases[0])
    if (!animate || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const p = SETTINGS
    const dpr = Math.min(2, window.devicePixelRatio || 1)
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

    // Draw each word of the phrase in its exact font and position, then keep a dot wherever it inked.
    const sample = (): Sample => {
      const c0 = canvas.getBoundingClientRect()
      const pr = el.getBoundingClientRect()
      const pts: Dot[] = []
      const gl = pr.left - c0.left
      const gw = pr.width || 1
      for (const word of el.querySelectorAll<HTMLElement>('[data-word]')) {
        const text = word.dataset.word ?? ''
        const cs = getComputedStyle(word)
        const fs = parseFloat(cs.fontSize) || 100
        const wr = word.getBoundingClientRect()
        const br = (word.lastElementChild as HTMLElement).getBoundingClientRect()
        const pad = fs * 0.5
        const W = Math.ceil(wr.width + pad * 2)
        const H = Math.ceil(fs * 1.6)
        const by = fs * 1.15
        const off = document.createElement('canvas')
        off.width = W
        off.height = H
        const g = off.getContext('2d', { willReadFrequently: true })
        if (!g) continue
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
        if ('letterSpacing' in g && cs.letterSpacing !== 'normal') g.letterSpacing = cs.letterSpacing
        g.textBaseline = 'alphabetic'
        g.fillStyle = '#fff'
        g.fillText(text, pad, by)
        const data = g.getImageData(0, 0, W, H).data
        const ox = wr.left - c0.left - pad
        const oy = br.bottom - c0.top - by
        const step = p.density
        for (let y = 0; y < H; y += step) {
          for (let x = 0; x < W; x += step) {
            const jx = Math.min(W - 1, Math.max(0, Math.round(x + (Math.random() - 0.5) * step)))
            const jy = Math.min(H - 1, Math.max(0, Math.round(y + (Math.random() - 0.5) * step)))
            if (data[(jy * W + jx) * 4 + 3] > 110) {
              const X = ox + jx
              const f = Math.min(1, Math.max(0, (X - gl) / (gw * 0.6)))
              pts.push({ x: X, y: oy + jy, b: Math.round(f * (BUCKETS - 1)) })
            }
          }
        }
      }
      const left = pr.left - c0.left
      const top = pr.top - c0.top
      return { pts, left, right: left + pr.width, top, bottom: top + pr.height, cx: left + pr.width / 2, cy: top + pr.height / 2 }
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
        const o: Particle = { x: q.x, y: q.y, vx: 0, vy: 0, tx: q.x, ty: q.y, b: q.b, act: 0, r: 0.7 + Math.random() * 0.6, die: false }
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
      setSolid(0, poke ? 90 : 120)
      mode = poke ? 'poke' : 'scatter'
      phaseAt = t
      nearAt = t
    }

    // Swap in the next phrase and send every dot to a point on it. Dots left over fade out.
    const switchPhrase = (t: number) => {
      idx = (idx + 1) % phrases.length
      fill(el, phrases[idx])
      const S = (cur = sample())
      if (!S.pts.length) return
      const tg = S.pts.slice()
      while (parts.length < tg.length) {
        const s = parts[Math.floor(Math.random() * parts.length)] ?? { x: S.cx, y: S.cy, vx: 0, vy: 0 }
        parts.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, tx: 0, ty: 0, b: 0, act: 0, r: 0.7 + Math.random() * 0.6, die: false })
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
        q.b = g.b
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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const dieA = mode === 'form' ? Math.max(0, 1 - (t - phaseAt) / 700) : 0
      for (let pass = 0; pass < 2; pass++) {
        ctx.globalAlpha = pass ? partOp * dieA : partOp
        if (ctx.globalAlpha <= 0.01) continue
        for (let b = 0; b < BUCKETS; b++) {
          ctx.fillStyle = COLOURS[b]
          ctx.beginPath()
          for (const q of parts) {
            if (q.b !== b || q.die !== !!pass) continue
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
        if (!visible) {
          nextAt = Math.max(nextAt, t + 600)
          return
        }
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
      if (mode === 'scatter' && since >= p.scatter) switchPhrase(t)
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
    const start = () => {
      cur = null
      frame = requestAnimationFrame(tick)
    }
    let cancelled = false
    ;(document.fonts?.ready ?? Promise.resolve()).then(() => !cancelled && start(), () => !cancelled && start())

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      el.style.opacity = ''
      el.style.transition = ''
    }
  }, [phrases, animate])

  return (
    <>
      <span
        ref={phraseRef}
        className="-mx-[0.14em] -my-[0.2em] inline-block px-[0.14em] py-[0.2em] bg-[linear-gradient(93deg,var(--color-g1)_0%,var(--color-g2)_60%)] bg-clip-text text-transparent [-webkit-background-clip:text]"
      />
      {animate && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{ inset: -BLEED, width: `calc(100% + ${BLEED * 2}px)`, height: `calc(100% + ${BLEED * 2}px)` }}
        />
      )}
    </>
  )
}
