import { useEffect, useRef, useState } from 'react'
import { brand, loader as copy } from '../content'
import { isCapture, prefersReducedMotion, clamp, lerp } from '../lib/env'
import { intro, resetIntro } from '../lib/intro'
import { onTick } from '../lib/ticker'

interface LoaderProps {
  onDone: () => void
}

export default function Loader({ onDone }: LoaderProps) {
  const [pct, setPct] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(false)
  const fillRef = useRef<HTMLDivElement>(null)
  const doneRef = useRef(false)

  useEffect(() => {
    resetIntro()
    const reduced = prefersReducedMotion()
    let realReady = false
    let started = !isCapture
    let phase: 'bar' | 'zoom' | 'done' = 'bar'
    let bar = 0
    let zoomElapsed = 0
    const zoomDur = reduced ? 0.4 : 1.7
    let loadStartedAt = performance.now()
    let lastRenderedPct = -1

    const markReady = () => {
      realReady = true
    }

    const fontsP = document.fonts?.ready ?? Promise.resolve()
    const winP = new Promise<void>((resolve) => {
      if (document.readyState === 'complete') resolve()
      else window.addEventListener('load', () => resolve(), { once: true })
    })
    Promise.all([fontsP, winP]).then(markReady)
    // Safety fallback in case font/load hangs offline
    const fallbackTimer = window.setTimeout(markReady, 4200)

    if (isCapture) {
      window.__go = () => {
        started = true
        loadStartedAt = performance.now()
      }
    }

    const unsub = onTick((_, dt) => {
      if (!started) return

      if (phase === 'bar') {
        const cap = realReady ? 1 : 0.9
        const speed = reduced ? 2.4 : realReady ? 0.92 : 0.68
        const elapsed = (performance.now() - loadStartedAt) / 1000
        const minWait = reduced ? 0.15 : 0.85
        const target = realReady && elapsed >= minWait ? 1 : Math.min(cap, bar + dt * speed)
        bar = realReady && elapsed >= minWait ? Math.min(1, lerp(bar, 1, clamp(dt * 6.5, 0, 1)) + dt * 0.45) : Math.min(cap, target)
        intro.progress = bar
        if (fillRef.current) {
          fillRef.current.style.transform = `scaleX(${bar.toFixed(4)})`
        }
        const rounded = Math.round(bar * 100)
        if (rounded !== lastRenderedPct) {
          lastRenderedPct = rounded
          setPct(rounded)
        }
        if (bar >= 0.998) {
          bar = 1
          intro.progress = 1
          if (fillRef.current) fillRef.current.style.transform = 'scaleX(1)'
          setPct(100)
          phase = 'zoom'
          setLeaving(true)
        }
      } else if (phase === 'zoom') {
        zoomElapsed += dt
        const t = clamp(zoomElapsed / zoomDur, 0, 1)
        // Smooth cubic ease-out into hero frame
        intro.zoom = 1 - Math.pow(1 - t, 3)
        if (t >= 1 && !doneRef.current) {
          doneRef.current = true
          intro.zoom = 1
          intro.done = true
          phase = 'done'
          setDone(true)
          onDone()
        }
      }
    })

    return () => {
      window.clearTimeout(fallbackTimer)
      unsub()
      if (isCapture) delete window.__go
    }
  }, [])

  const bortle = Math.round(lerp(copy.from, copy.to, pct / 100))

  return (
    <div className={`loader ${leaving ? 'is-leaving' : ''} ${done ? 'is-done' : ''}`} aria-hidden={done}>
      <div className="loader__top">
        <span className="loader__brand">
          <span style={{ color: 'var(--red)' }}>{brand.mark}</span>
          {brand.name}
        </span>
        <span className="loader__bortle">
          <span>{copy.caption}</span>
          <strong>{bortle}</strong>
        </span>
      </div>

      <div className="loader__bottom">
        <div className="loader__meta">
          <span>{copy.line}</span>
          <span className="loader__pct">{pct}%</span>
        </div>
        <div className="loader__bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div ref={fillRef} className="loader__fill" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
    </div>
  )
}
