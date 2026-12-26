import type { PhSpec } from '../content'
import { isCapture } from '../lib/env'

interface PhProps {
  spec: PhSpec
  className?: string
  alt?: string
  eager?: boolean
}

export default function Ph({ spec, className = '', alt, eager = false }: PhProps) {
  const loadMode = eager || isCapture ? 'eager' : 'lazy'
  if (spec.src) {
    return (
      <span className={`ph ph--${spec.tone} ${className}`}>
        <img src={spec.src} alt={alt ?? spec.label} loading={loadMode} decoding="async" />
      </span>
    )
  }

  return (
    <span className={`ph ph--fallback ph--${spec.tone} ${className}`} role="img" aria-label={alt ?? spec.label}>
      <svg className="ph__noise" aria-hidden="true">
        <filter id={`noise-${spec.tone}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#noise-${spec.tone})`} />
      </svg>
      <span className="ph__label">{spec.label}</span>
    </span>
  )
}
