import { useRef } from 'react'
import { hero } from '../content'
import { useScrollProgress } from '../lib/hooks'
import { smoothstep } from '../lib/env'
import BlackHole from './BlackHole'

interface HeroProps {
  ready: boolean
}

export default function Hero({ ready }: HeroProps) {
  const secRef = useRef<HTMLElement>(null)
  const scrollRef = useRef(0)
  const visibleRef = useRef(true)

  useScrollProgress(secRef, ({ p, rect, vh }) => {
    scrollRef.current = p
    visibleRef.current = rect.bottom > -80 && rect.top < vh + 80
    const flood = smoothstep(0.76, 0.985, p)
    secRef.current?.style.setProperty('--flood', flood.toFixed(4))
  })

  return (
    <section id="top" ref={secRef} className={`hero ${ready ? 'is-ready' : ''}`}>
      <div className="hero__pin">
        <BlackHole scrollRef={scrollRef} visibleRef={visibleRef} />
        <div className="hero__scrim" aria-hidden="true" />
        <div className="hero__flood" aria-hidden="true" />

        <div className="hero__ui">
          <h1 className="display hero__title">
            <span className="hero__line">
              <span>{hero.titleTop}</span>
            </span>
            <span className="hero__line hero__line--2">
              <span>{hero.titleBottom}</span>
            </span>
          </h1>

          <div className="hero__foot">
            <p className="hero__body">{hero.body}</p>
            <div className="hero__scroll">
              <span>{hero.scrollHint}</span>
              <span className="hero__pulse" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
