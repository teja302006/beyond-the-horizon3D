export interface MoonInfo {
  /** 0 = New Moon, 0.25 = First Quarter, 0.5 = Full Moon, 0.75 = Last Quarter */
  phase: number
  /** Fraction illuminated (0..1) */
  illumination: number
  /** Rounded integer percentage (0..100) */
  pct: number
  waxing: boolean
  label: string
  middleIso: string
}

const SYNODIC_MS = 29.530588853 * 86400 * 1000
// Known astronomical New Moon: 2000-01-06 18:14 UTC
const EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0)

function toUtcMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d, 0, 0, 0)
}

export function moonForRange(startIso: string, endIso: string): MoonInfo {
  const midMs = (toUtcMs(startIso) + toUtcMs(endIso)) / 2
  const midDate = new Date(midMs)
  const middleIso = midDate.toISOString().slice(0, 10)
  return moonAt(midMs, middleIso)
}

export function moonAt(ms: number, middleIso = new Date(ms).toISOString().slice(0, 10)): MoonInfo {
  let phase = ((ms - EPOCH_MS) % SYNODIC_MS) / SYNODIC_MS
  if (phase < 0) phase += 1
  const illumination = 0.5 * (1 - Math.cos(2 * Math.PI * phase))
  const pct = Math.round(illumination * 100)
  const waxing = phase <= 0.5

  let label = 'New moon'
  if (phase >= 0.03 && phase < 0.22) label = 'Waxing crescent'
  else if (phase >= 0.22 && phase < 0.28) label = 'First quarter'
  else if (phase >= 0.28 && phase < 0.47) label = 'Waxing gibbous'
  else if (phase >= 0.47 && phase < 0.53) label = 'Full moon'
  else if (phase >= 0.53 && phase < 0.72) label = 'Waning gibbous'
  else if (phase >= 0.72 && phase < 0.78) label = 'Last quarter'
  else if (phase >= 0.78 && phase < 0.97) label = 'Waning crescent'

  return { phase, illumination, pct, waxing, label, middleIso }
}
