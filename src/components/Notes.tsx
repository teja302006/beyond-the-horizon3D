import { useMemo, useRef, useState } from 'react'
import { notes } from '../content'
import { useScrollProgress } from '../lib/hooks'
import { clamp, smoothstep } from '../lib/env'
import { mulberry32, randInt } from '../lib/rng'
import { getLenis } from '../lib/lenis'

interface MiniConst {
  pts: Array<{ x: number; y: number; r: number }>
  edges: Array<[number, number]>
}

function makeConstellation(seed: number): MiniConst {
  const rng = mulberry32(seed * 4129 + 19)
  const count = randInt(rng, 5, 8)
  const pts: Array<{ x: number; y: number; r: number }> = []
  for (let i = 0; i < count; i++) {
    pts.push({
      x: 18 + rng() * 124,
      y: 18 + rng() * 124,
      r: rng() > 0.7 ? 2.8 : 1.7 + rng() * 0.9,
    })
  }
  const edges: Array<[number, number]> = []
  const used = new Set<number>([0])
  while (used.size < pts.length) {
    let bestA = 0
    let bestB = 0
    let bestD = Infinity
    for (const a of used) {
      for (let b = 0; b < pts.length; b++) {
        if (used.has(b)) continue
        const d = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y)
        if (d < bestD) {
          bestD = d
          bestA = a
          bestB = b
        }
      }
    }
    edges.push([bestA, bestB])
    used.add(bestB)
  }
  if (count >= 6 && rng() > 0.4) {
    edges.push([0, count - 1])
  }
  return { pts, edges }
}

const CARD_STEP_DEG = 13.5

export default function Notes() {
  const secRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const wheelKRef = useRef(0)
  const dragRef = useRef<{ active: boolean; startX: number; startScroll: number }>({
    active: false,
    startX: 0,
    startScroll: 0,
  })

  const total = notes.list.length
  const constellations = useMemo(
    () => notes.list.map((_, i) => makeConstellation(i + 1)),
    [],
  )

  const scrollToCard = (targetIdx: number) => {
    const el = secRef.current
    if (!el) return
    const clamped = clamp(targetIdx, 0, total - 1)
    const span = Math.max(1, el.offsetHeight - window.innerHeight)
    const wheelP = 0.16 + (clamped / (total - 1)) * 0.78
    const targetY = el.offsetTop + wheelP * span
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(targetY, { duration: 0.65 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }

  useScrollProgress(secRef, ({ p }) => {
    // Circle opens from Week frame center over first 18% of pinned scroll
    const openT = smoothstep(0.0, 0.18, p)
    const radiusPct = openT * 145
    secRef.current?.style.setProperty('--r', `${radiusPct.toFixed(2)}%`)
    setIsOpen(openT >= 0.995)

    // Wheel rotates through cards from p=0.16 to p=0.94 with gentle detent rests
    const raw = clamp((p - 0.16) / 0.78, 0, 1) * (total - 1)
    const base = Math.floor(raw)
    const frac = raw - base
    // Slight hold around each card index before snapping to the next
    const holdFrac = smoothstep(0.18, 0.82, frac)
    const k = clamp(base + holdFrac, 0, total - 1)
    wheelKRef.current = k
    secRef.current?.style.setProperty('--k', k.toFixed(4))

    const idx = clamp(Math.round(k), 0, total - 1)
    setActiveIdx(idx)

    for (let i = 0; i < total; i++) {
      const card = cardRefs.current[i]
      if (!card) continue
      const delta = i - k
      const absD = Math.abs(delta)
      const deg = delta * CARD_STEP_DEG
      const op = absD > 4.2 ? 0 : 1 - smoothstep(2.6, 4.2, absD)
      const scale = 1 - Math.min(0.16, absD * 0.04)
      card.style.opacity = op.toFixed(3)
      card.style.zIndex = String(20 - Math.round(absD))
      card.style.transform = `translate3d(-50%, 0, 0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(3)})`
    }
  })

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: window.scrollY,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !secRef.current) return
    const dx = dragRef.current.startX - e.clientX
    const span = Math.max(1, secRef.current.offsetHeight - window.innerHeight)
    const pxPerCard = (span * 0.78) / (total - 1)
    const nextY = dragRef.current.startScroll + (dx / 150) * pxPerCard
    window.scrollTo({ top: nextY, behavior: 'instant' as ScrollBehavior })
  }

  const onPointerUp = () => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    scrollToCard(Math.round(wheelKRef.current))
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      scrollToCard(activeIdx + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      scrollToCard(activeIdx - 1)
    }
  }

  const cur = notes.list[activeIdx]

  return (
    <section
      id="notes"
      ref={secRef}
      className="notes"
      tabIndex={0}
      aria-label="Guest field notes"
      onKeyDown={onKeyDown}
    >
      <div
        ref={pinRef}
        className={`notes__pin ${isOpen ? 'is-open' : ''}`}
      >
        <div className="notes__ghost" aria-hidden="true">{notes.ghost}</div>

        <div className="notes__hud">
          <blockquote key={activeIdx} className="notes__quote">
            “{cur.q}”
          </blockquote>

          <div className="notes__meta">
            <div className="notes__index">
              {String(activeIdx + 1).padStart(2, '0')}{' '}
              <span>of {String(total).padStart(2, '0')}</span>
            </div>
            <div className="notes__who">{cur.who}, {cur.from}</div>
            <div className="notes__trip">{cur.site} · {cur.month} {cur.year}</div>

            <div className="notes__controls">
              <button
                type="button"
                className="notes__arrow"
                aria-label="Previous note"
                disabled={activeIdx <= 0}
                onClick={() => scrollToCard(activeIdx - 1)}
              >
                ←
              </button>
              <button
                type="button"
                className="notes__arrow"
                aria-label="Next note"
                disabled={activeIdx >= total - 1}
                onClick={() => scrollToCard(activeIdx + 1)}
              >
                →
              </button>
            </div>
          </div>
        </div>

        <div
          className="notes__wheel-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {notes.list.map((note, i) => {
            const con = constellations[i]
            return (
              <div
                key={`${note.who}-${i}`}
                ref={(el) => { cardRefs.current[i] = el }}
                className={`notes__card ${i === activeIdx ? 'is-active' : ''}`}
                onClick={() => scrollToCard(i)}
                role="button"
                tabIndex={-1}
                aria-label={`Note ${i + 1} from ${note.who}`}
              >
                <div className="notes__card-top">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <span>{note.year}</span>
                </div>

                <svg className="notes__constellation" viewBox="0 0 160 160" fill="none" aria-hidden="true">
                  <circle cx="80" cy="80" r="68" stroke="rgba(246,221,214,0.08)" strokeDasharray="2 4" />
                  {con.edges.map(([a, b], ei) => (
                    <line
                      key={ei}
                      x1={con.pts[a].x.toFixed(1)}
                      y1={con.pts[a].y.toFixed(1)}
                      x2={con.pts[b].x.toFixed(1)}
                      y2={con.pts[b].y.toFixed(1)}
                      stroke={i === activeIdx ? 'rgba(227,67,47,0.85)' : 'rgba(246,221,214,0.34)'}
                      strokeWidth="1"
                    />
                  ))}
                  {con.pts.map((pt, pi) => (
                    <circle
                      key={pi}
                      cx={pt.x.toFixed(1)}
                      cy={pt.y.toFixed(1)}
                      r={pt.r}
                      fill={i === activeIdx && pi === 0 ? '#ff6a52' : '#f6ddd6'}
                    />
                  ))}
                </svg>

                <div className="notes__card-bot">
                  <strong>{note.who}</strong>
                  <span>{note.site}</span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="notes__drag-hint">Scroll, drag or use ← →</div>
      </div>
    </section>
  )
}
