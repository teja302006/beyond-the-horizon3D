import { useMemo } from 'react'
import { mulberry32, randRange, randInt } from '../lib/rng'

interface StarDiskProps {
  seed: number
  label: string
  coords: string
}

interface StarPt {
  x: number
  y: number
  r: number
  op: number
  warm: boolean
}

export default function StarDisk({ seed, label, coords }: StarDiskProps) {
  const { stars, lines, grooves } = useMemo(() => {
    const rng = mulberry32(seed * 9973 + 42)
    const cx = 200
    const cy = 200

    // Concentric vinyl grooves
    const g: number[] = []
    for (let rad = 56; rad <= 186; rad += 6) {
      g.push(rad)
    }

    // Seeded star field weighted across the disk
    const s: StarPt[] = []
    for (let i = 0; i < 150; i++) {
      const angle = rng() * Math.PI * 2
      const dist = Math.sqrt(rng()) * 136 + 52
      const x = cx + Math.cos(angle) * dist
      const y = cy + Math.sin(angle) * dist
      const bright = rng()
      s.push({
        x,
        y,
        r: bright > 0.94 ? randRange(rng, 1.9, 2.7) : bright > 0.72 ? randRange(rng, 1.1, 1.7) : randRange(rng, 0.55, 1.0),
        op: bright > 0.85 ? randRange(rng, 0.78, 1) : randRange(rng, 0.25, 0.65),
        warm: bright > 0.88 && rng() > 0.55,
      })
    }

    // A few constellation stick figures linking nearby bright stars
    const anchors = s.filter((pt) => pt.r >= 1.25)
    const l: Array<[StarPt, StarPt]> = []
    const clusters = randInt(rng, 3, 5)
    for (let c = 0; c < clusters && anchors.length > 3; c++) {
      let cur = anchors[Math.floor(rng() * anchors.length)]
      const hops = randInt(rng, 2, 4)
      for (let h = 0; h < hops; h++) {
        let best: StarPt | null = null
        let bestD = 72
        for (const cand of anchors) {
          if (cand === cur) continue
          const d = Math.hypot(cand.x - cur.x, cand.y - cur.y)
          if (d > 18 && d < bestD) {
            bestD = d
            best = cand
          }
        }
        if (!best) break
        l.push([cur, best])
        cur = best
      }
    }

    return { stars: s, lines: l, grooves: g }
  }, [seed])

  return (
    <div className="stardisk" aria-hidden="true">
      <svg className="stardisk__svg" viewBox="0 0 400 400" fill="none">
        <defs>
          <radialGradient id={`disk-sheen-${seed}`} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#261614" />
            <stop offset="55%" stopColor="#0f0909" />
            <stop offset="100%" stopColor="#060303" />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="196" fill={`url(#disk-sheen-${seed})`} stroke="rgba(246,221,214,0.22)" strokeWidth="1" />

        {/* Grooves */}
        {grooves.map((r) => (
          <circle
            key={r}
            cx="200"
            cy="200"
            r={r}
            stroke="rgba(246,221,214,0.065)"
            strokeWidth={r % 18 === 0 ? 0.9 : 0.45}
          />
        ))}

        {/* Meridian crosshairs */}
        <line x1="200" y1="8" x2="200" y2="392" stroke="rgba(246,221,214,0.08)" strokeDasharray="2 5" />
        <line x1="8" y1="200" x2="392" y2="200" stroke="rgba(246,221,214,0.08)" strokeDasharray="2 5" />

        {/* Constellation lines */}
        {lines.map(([a, b], i) => (
          <line
            key={`l-${i}`}
            x1={a.x.toFixed(1)}
            y1={a.y.toFixed(1)}
            x2={b.x.toFixed(1)}
            y2={b.y.toFixed(1)}
            stroke="rgba(227, 67, 47, 0.55)"
            strokeWidth="0.9"
          />
        ))}

        {/* Stars */}
        {stars.map((st, i) => (
          <circle
            key={`s-${i}`}
            cx={st.x.toFixed(1)}
            cy={st.y.toFixed(1)}
            r={st.r.toFixed(2)}
            fill={st.warm ? '#ff6a52' : '#f6ddd6'}
            opacity={st.op.toFixed(2)}
          />
        ))}

        {/* Center vinyl label */}
        <circle cx="200" cy="200" r="46" fill="#e3432f" />
        <circle cx="200" cy="200" r="39" stroke="rgba(7,4,4,0.28)" strokeWidth="0.8" />
        <text
          x="200"
          y="186"
          textAnchor="middle"
          fill="#070404"
          fontSize="7"
          fontWeight="700"
          letterSpacing="1.6"
          fontFamily="Inter Variable, Inter, sans-serif"
        >
          {label.toUpperCase()}
        </text>
        <text
          x="200"
          y="222"
          textAnchor="middle"
          fill="#070404"
          fontSize="5.6"
          fontWeight="600"
          letterSpacing="0.8"
          fontFamily="Inter Variable, Inter, sans-serif"
        >
          {coords}
        </text>
        <circle cx="200" cy="200" r="6" fill="#070404" />
      </svg>
    </div>
  )
}
