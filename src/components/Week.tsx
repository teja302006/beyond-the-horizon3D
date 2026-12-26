import { useEffect, useRef, useState } from 'react'
import { week } from '../content'
import { onTick } from '../lib/ticker'
import Ph from './Ph'

export default function Week() {
  const [activeIdx, setActiveIdx] = useState(0)
  const stepRefs = useRef<Array<HTMLElement | null>>([])

  useEffect(() => {
    const step = () => {
      const mid = window.innerHeight * 0.5
      let bestIdx = 0
      let bestDist = Infinity
      for (let i = 0; i < week.steps.length; i++) {
        const el = stepRefs.current[i]
        if (!el) continue
        const r = el.getBoundingClientRect()
        const center = r.top + r.height * 0.5
        const d = Math.abs(center - mid)
        if (d < bestDist) {
          bestDist = d
          bestIdx = i
        }
      }
      setActiveIdx(bestIdx)
    }
    step()
    return onTick(step)
  }, [])

  return (
    <section id="week" className="week">
      <div className="week__inner">
        <div className="week__head">
          <div className="eyebrow">03 · The week</div>
          <h2 className="display week__title">
            <span>{week.title[0]}</span>
            <span>{week.title[1]}</span>
          </h2>
        </div>

        <div className="week__grid">
          <div className="week__sticky">
            <div className="week__frame brackets">
              <span className="b-bl" aria-hidden="true" />
              <span className="b-br" aria-hidden="true" />
              <div className="week__viewport">
                {week.steps.map((s, i) => (
                  <div
                    key={s.n}
                    className={`week__layer ${i === activeIdx ? 'is-active' : ''}`}
                    aria-hidden={i !== activeIdx}
                  >
                    <Ph spec={s.ph} alt={s.title} />
                  </div>
                ))}
              </div>
            </div>
            <div className="week__frame-meta">
              <span>Phase <strong>{week.steps[activeIdx].n}</strong> / 0{week.steps.length}</span>
              <span>{week.steps[activeIdx].title}</span>
            </div>
          </div>

          <div className="week__steps">
            {week.steps.map((s, i) => (
              <article
                key={s.n}
                ref={(el) => { stepRefs.current[i] = el }}
                className={`week__step ${i === activeIdx ? 'is-active' : ''}`}
              >
                <div className="week__step-n">{s.n} — 0{week.steps.length}</div>
                <h3 className="display week__step-title">{s.title}</h3>
                <div className="week__mobile-ph">
                  <Ph spec={s.ph} alt={s.title} />
                </div>
                <p className="week__step-text">{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
