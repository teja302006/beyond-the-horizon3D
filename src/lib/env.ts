export const isCapture: boolean =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('capture')

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' })
}

export function formatRange(start: string, end: string): { dates: string; year: string } {
  const s = formatShortDate(start)
  const e = formatShortDate(end)
  const year = start.slice(0, 4)
  return { dates: `${s} — ${e}`, year }
}
