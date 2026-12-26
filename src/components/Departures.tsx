import { useEffect, useMemo, useRef, useState } from 'react'
import { brand, departures, skies } from '../content'
import { moonForRange } from '../lib/moon'
import { formatRange, clamp } from '../lib/env'
import { onTick } from '../lib/ticker'
import MoonIcon from './MoonIcon'
import Ph from './Ph'

export default function Departures() {
  const [hoveredSite, setHoveredSite] = useState<string | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const mouse = useRef({ x: -1000, y: -1000, tx: -1000, ty: -1000, vx: 0 })

  const skyMap = useMemo(() => {
    const m = new Map<string, (typeof skies.list)[number]>()
    for (const s of skies.list) m.set(s.id, s)
    return m
  }, [])

  const rows = useMemo(
    () =>
      departures.list.map((d) => ({
        ...d,
        sky: skyMap.get(d.site),
        moon: moonForRange(d.start, d.end),
        range: formatRange(d.start, d.end),
      })),
    [skyMap],
  )

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.tx = e.clientX
      mouse.current.ty = e.clientY
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const unsub = onTick((_, dt) => {
      const el = previewRef.current
      if (!el) return
      const m = mouse.current
      const prevX = m.x
      const k = clamp(dt * 9.5, 0, 1)
      m.x += (m.tx - m.x) * k
      m.y += (m.ty - m.y) * k
      const vx = (m.x - prevX) / Math.max(0.008, dt)
      m.vx = m.vx * 0.8 + vx * 0.2
      const tilt = clamp(m.vx * 0.012, -9, 9)
      const ox = m.x + 28
      const oy = m.y - 150
      el.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`
    })

    return () => {
      window.removeEventListener('pointermove', onMove)
      unsub()
    }
  }, [])

  const activeSky = hoveredSite ? skyMap.get(hoveredSite) : null

  return (
    <section id="departures" className="departures">
      <div className="departures__inner">
        <div className="departures__head">
          <div>
            <div className="eyebrow">04 · Departures</div>
            <h2 className="display departures__title">
              <span>{departures.title[0]}</span>
              <span>{departures.title[1]}</span>
            </h2>
          </div>
          <p className="departures__sub">{departures.subtitle}</p>
        </div>

        <div
          className="dep-table"
          onPointerLeave={() => setHoveredSite(null)}
        >
          {rows.map((row) => {
            const full = row.seats <= 0
            return (
              <div
                key={`${row.start}-${row.site}`}
                className="dep-row"
                onPointerEnter={() => setHoveredSite(row.site)}
              >
                <div className="dep-row__dates">
                  <strong>{row.range.dates}</strong>
                  <span>{row.range.year} · 7 nights</span>
                </div>

                <div className="dep-row__site">
                  <strong>{row.sky?.name ?? row.site}</strong>
                  <span>{row.sky?.country} · {full ? 'Waitlist' : `${row.seats} bunks left`}</span>
                </div>

                <div className="dep-row__moon">
                  <MoonIcon phase={row.moon.phase} size={26} />
                  <div className="dep-row__moon-text">
                    <strong>{row.moon.pct}% lit</strong>
                    <span>{row.moon.label}</span>
                  </div>
                </div>

                <div className="dep-row__price">{row.price}</div>

                <div className="dep-row__action">
                  <a
                    href={`mailto:${brand.email}?subject=${encodeURIComponent(
                      `${full ? 'Waitlist' : 'Reserve'} — ${row.sky?.name ?? row.site} (${row.range.dates} ${row.range.year})`,
                    )}`}
                    className={`dep-link ${full ? 'dep-link--wait' : ''}`}
                  >
                    {full ? 'Join list' : 'Reserve'}
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div
        ref={previewRef}
        className={`dep-preview ${activeSky ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
        {activeSky && (
          <>
            <Ph spec={activeSky.ph} alt={activeSky.name} eager />
            <span className="dep-preview__tag">{activeSky.name}</span>
          </>
        )}
      </div>
    </section>
  )
}
