interface MoonIconProps {
  /** 0 = new moon, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter */
  phase: number
  size?: number
}

export default function MoonIcon({ phase, size = 24 }: MoonIconProps) {
  const p = ((phase % 1) + 1) % 1
  const r = 9.5
  const cx = 12
  const cy = 12
  // Cosine of phase angle: +1 at new, 0 at quarter, -1 at full
  const k = Math.cos(p * Math.PI * 2)
  const rx = Math.abs(k) * r
  const waxing = p <= 0.5

  let d = ''
  if (p > 0.004 && p < 0.996) {
    if (p > 0.496 && p < 0.504) {
      d = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`
    } else if (waxing) {
      // Right half lit; terminator curves right if crescent (k>0), left if gibbous (k<0)
      const sweepInner = k > 0 ? 0 : 1
      d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx.toFixed(3)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`
    } else {
      // Left half lit
      const sweepInner = k > 0 ? 1 : 0
      d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx.toFixed(3)} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx={cx} cy={cy} r={r} fill="#0e0808" stroke="rgba(246, 221, 214, 0.36)" strokeWidth="1" />
      {d && <path d={d} fill="#f6ddd6" />}
    </svg>
  )
}
