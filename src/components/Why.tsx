import { useMemo, useRef, useState } from 'react'
import { why } from '../content'
import { useScrollProgress } from '../lib/hooks'
import { clamp, smoothstep } from '../lib/env'
import Ph from './Ph'
import Odometer from './Odometer'

interface WordUnit {
  type: 'word' | 'img' | 'count'
  text?: string
  img?: { tone: 'city'; label: string; src?: string }
  count?: number
  unit?: string
  index: number
}

interface TunnelItem {
  id: number
  src?: string
  tone: (typeof why.photos)[number]['tone']
  label: string
  angle: number
  radiusX: number
  radiusY: number
  rot: number
  pass: number
  offset: number
}

export default function Why() {
  const stmtRef = useRef<HTMLDivElement>(null)
  const tunnelRef = useRef<HTMLDivElement>(null)
  const frameEls = useRef<Array<HTMLDivElement | null>>([])
  const [litIdx, setLitIdx] = useState(-1)
  const [kmLit, setKmLit] = useState(false)
  const [activeFrameLabel, setActiveFrameLabel] = useState('01 / 20')

  const tokens = useMemo<WordUnit[]>(() => {
    const out: WordUnit[] = []
    let idx = 0
    for (const tok of why.statement) {
      if (typeof tok === 'string') {
        const words = tok.split(/\s+/).filter(Boolean)
        for (const w of words) {
          out.push({ type: 'word', text: w, index: idx++ })
        }
      } else if ('img' in tok) {
        out.push({ type: 'img', img: { ...tok.img, tone: 'city' }, index: idx++ })
      } else if ('count' in tok) {
        out.push({ type: 'count', count: tok.count, unit: tok.unit, index: idx++ })
      }
    }
    return out
  }, [])

  // Ten frames appear twice on opposite sides of the viewport
  const tunnelItems = useMemo<TunnelItem[]>(() => {
    const list: TunnelItem[] = []
    const base = why.photos
    const n = base.length
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const ph = base[i]
        const globalIdx = pass * n + i
        // Opposite sides between pass 0 and pass 1
        const side = (i % 2 === 0 ? 1 : -1) * (pass === 0 ? 1 : -1)
        const laneY = ((i % 3) - 1) * 0.42 + (pass === 1 ? -0.14 : 0.14)
        list.push({
          id: globalIdx,
          src: ph.src,
          tone: ph.tone,
          label: ph.label,
          angle: Math.atan2(laneY, side * 0.85),
          radiusX: side * (0.48 + (i % 3) * 0.08),
          radiusY: laneY * 0.72,
          rot: side * (3 + (i % 4) * 2.1),
          pass,
          offset: globalIdx / (n * 2),
        })
      }
    }
    return list
  }, [])

  // Statement word-by-word scroll lighting
  useScrollProgress(
    stmtRef,
    ({ rect, vh }) => {
      const start = vh * 0.88
      const end = vh * 0.24
      const t = clamp((start - rect.top) / Math.max(1, start - end + rect.height * 0.35), 0, 1)
      const count = Math.floor(t * (tokens.length + 1)) - 1
      setLitIdx(count)
      const countPos = tokens.find((tok) => tok.type === 'count')?.index ?? tokens.length
      if (count >= countPos - 1) setKmLit(true)
    },
    { cssVar: false },
  )

  // Tunnel 460vh animation
  useScrollProgress(tunnelRef, ({ p }) => {
    const total = tunnelItems.length
    const lifeSpan = 0.24
    let nearest = 0
    let bestMid = 99
    const vw = window.innerWidth
    const vh = window.innerHeight

    for (let i = 0; i < total; i++) {
      const el = frameEls.current[i]
      if (!el) continue
      const item = tunnelItems[i]
      // Map global scroll p (0..1) to each frame's own flight window (0..1)
      const bornAt = item.offset * (1 - lifeSpan)
      const local = (p - bornAt) / lifeSpan

      if (local <= 0 || local >= 1) {
        el.style.opacity = '0'
        el.style.transform = 'translate3d(-50%, -50%, 0) scale(0.05)'
        continue
      }

      const ease = Math.pow(local, 1.38)
      const x = item.radiusX * vw * (0.14 + ease * 1.15)
      const y = item.radiusY * vh * (0.14 + ease * 1.08)
      const scale = 0.14 + ease * 1.28
      const rot = item.rot * (0.35 + ease * 1.1)

      const fadeIn = smoothstep(0.0, 0.2, local)
      const fadeOut = 1 - smoothstep(0.68, 0.98, local)
      const op = fadeIn * fadeOut

      el.style.opacity = op.toFixed(3)
      el.style.zIndex = String(Math.round(local * 10) + 1)
      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`

      const dMid = Math.abs(local - 0.5)
      if (dMid < bestMid) {
        bestMid = dMid
        nearest = i
      }
    }

    const num = String(nearest + 1).padStart(2, '0')
    setActiveFrameLabel(`${num} / ${total}`)
  })

  return (
    <section id="why" className="why">
      <div ref={stmtRef} className="why__statement-wrap">
        <div className="eyebrow why__eyebrow">01 · Why we leave</div>
        <p className="why__statement">
          {tokens.map((tok) => {
            const lit = tok.index <= litIdx
            if (tok.type === 'img' && tok.img) {
              return (
                <span key={tok.index} className={`why__chip ${lit ? 'is-lit' : ''}`}>
                  <Ph spec={tok.img} alt={tok.img.label} />
                </span>
              )
            }
            if (tok.type === 'count' && tok.count !== undefined) {
              const display = kmLit ? String(tok.count).padStart(5, '0') : '00000'
              return (
                <span key={tok.index} className="why__count">
                  <Odometer value={display} />
                  <span className="why__count-unit">{tok.unit}</span>
                </span>
              )
            }
            return (
              <span key={tok.index} className={`why__word ${lit ? 'is-lit' : ''}`}>
                {tok.text}
              </span>
            )
          })}
        </p>
      </div>

      <div ref={tunnelRef} className="tunnel">
        <div className="tunnel__pin">
          <div className="tunnel__stage" aria-hidden="true">
            {tunnelItems.map((item, i) => (
              <div
                key={item.id}
                ref={(el) => { frameEls.current[i] = el }}
                className="tunnel__frame"
              >
                <Ph spec={{ tone: item.tone, label: item.label, src: item.src }} alt={item.label} />
              </div>
            ))}
          </div>

          <div className="tunnel__copy">
            <p className="tunnel__text">
              <strong>{why.scatterIntro}</strong>
              {why.scatterBody}
            </p>
            <div className="tunnel__caption">Roll 04 · Frame {activeFrameLabel}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
