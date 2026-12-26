import { useEffect, useRef, useState } from 'react'
import { brand, closing, footer } from '../content'
import { useScrollProgress } from '../lib/hooks'
import { smoothstep } from '../lib/env'
import { scrollToHref } from '../lib/lenis'
import Eclipse from './Eclipse'

export default function Closing() {
  const secRef = useRef<HTMLElement>(null)
  const progressRef = useRef(0)
  const visibleRef = useRef(false)

  useScrollProgress(secRef, ({ p, rect, vh }) => {
    progressRef.current = p
    visibleRef.current = rect.bottom > -80 && rect.top < vh + 80
    const end = smoothstep(0.76, 0.96, p)
    secRef.current?.style.setProperty('--end', end.toFixed(4))
  })

  return (
    <section id="closing" ref={secRef} className="closing">
      <div className="closing__pin">
        <Eclipse progressRef={progressRef} visibleRef={visibleRef} />

        <div className="closing__content">
          <div className="closing__dict">
            <div className="closing__word-row">
              <span className="closing__word">{closing.word}</span>
              <span className="closing__ipa">{closing.ipa}</span>
              <span className="closing__pos">{closing.pos}</span>
            </div>
            <p className="closing__def">{closing.def}</p>
          </div>

          <div className="closing__final">
            <h2 className="display closing__title">
              <span>{closing.titleTop}</span>
              <span>{closing.titleBottom}</span>
            </h2>
            <p className="closing__body">{closing.body}</p>
            <a href={`mailto:${brand.email}`} className="pill pill--red">
              {closing.cta}
            </a>
          </div>
        </div>

        <div className="closing__hint">{closing.hint}</div>
      </div>
    </section>
  )
}

function formatClock(now: Date, tz: string): string {
  return now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: tz,
  })
}

export function Footer() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <div>
            <a
              href="#top"
              className="footer__brand"
              onClick={(e) => {
                e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <span>{brand.mark}</span>
              {brand.name}
            </a>
            <div>
              <a href={`mailto:${brand.email}`} className="footer__email">
                {brand.email}
              </a>
            </div>
          </div>

          <div className="footer__clocks">
            {footer.clocks.map((c) => (
              <div key={c.tz} className="footer__clock">
                <span className="footer__clock-label">{c.label}</span>
                <span className="footer__clock-time">{formatClock(now, c.tz)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <div className="footer__links">
            {footer.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToHref(l.href)
                }}
              >
                {l.label}
              </a>
            ))}
          </div>
          <span>{footer.note}</span>
        </div>
      </div>
    </footer>
  )
}
