import { useEffect, useRef, useState } from 'react'
import { skies } from '../content'
import Ph from './Ph'
import StarDisk from './StarDisk'
import Odometer from './Odometer'

export default function Skies() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [sliding, setSliding] = useState(false)
  const timerRef = useRef<number | null>(null)
  const active = skies.list[activeIdx]

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const selectSky = (i: number) => {
    if (i === activeIdx) return
    setActiveIdx(i)
    setSliding(true)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setSliding(false), 180)
  }

  return (
    <section id="skies" className="skies">
      <div className="skies__inner">
        <div className="skies__head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 14 }}>02 · Certified reserves</div>
            <h2 className="display skies__title">
              <span>{skies.title[0]}</span>
              <span>{skies.title[1]}</span>
            </h2>
          </div>

          <div className="skies__tabs" role="tablist" aria-label="Dark-sky reserves">
            {skies.list.map((sky, i) => (
              <button
                key={sky.id}
                role="tab"
                type="button"
                aria-selected={i === activeIdx}
                className={`chip ${i === activeIdx ? 'is-active' : ''}`}
                onClick={() => selectSky(i)}
              >
                {sky.name}
              </button>
            ))}
          </div>
        </div>

        <div className="skies__grid">
          <div className={`skies__visual ${sliding ? 'is-sliding' : ''}`}>
            <div className="skies__card brackets">
              <span className="b-bl" aria-hidden="true" />
              <span className="b-br" aria-hidden="true" />
              <div key={active.id} className="skies__card-inner">
                <Ph spec={active.ph} alt={`${active.name} dark sky`} />
              </div>
              <span className="skies__coords">{active.coords}</span>
            </div>

            <StarDisk seed={active.seed} label={active.name} coords={active.coords} />
          </div>

          <div className="skies__info">
            <div className="skies__meta">
              <span>{String(activeIdx + 1).padStart(2, '0')} / {String(skies.list.length).padStart(2, '0')}</span>
              <span>·</span>
              <span>{active.country}</span>
            </div>

            <h3 className="display skies__name">{active.name}</h3>
            <p className="skies__text">{active.text}</p>

            <div className="skies__stats">
              <div className="skies__stat">
                <div className="skies__stat-val">
                  <Odometer value={String(active.bortle)} />
                </div>
                <div className="skies__stat-label">Bortle class</div>
              </div>

              <div className="skies__stat">
                <div className="skies__stat-val">
                  <Odometer value={active.sqm.toFixed(1)} />
                  <span className="skies__stat-unit">mag/arcsec²</span>
                </div>
                <div className="skies__stat-label">Sky magnitude</div>
              </div>

              <div className="skies__stat">
                <div className="skies__stat-val">
                  <Odometer value={String(active.alt)} />
                  <span className="skies__stat-unit">m</span>
                </div>
                <div className="skies__stat-label">Altitude</div>
              </div>

              <div className="skies__stat">
                <div className="skies__stat-val">
                  <Odometer value={String(active.nights)} />
                  <span className="skies__stat-unit">nights</span>
                </div>
                <div className="skies__stat-label">Residency length</div>
              </div>
            </div>

            <div className="skies__season">
              <span>Prime window</span>
              <span>{active.season}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
