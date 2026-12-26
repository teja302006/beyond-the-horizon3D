export type TickFn = (timeSec: number, dtSec: number) => void

const listeners = new Set<TickFn>()
let rafId: number | null = null
let lastMs = 0
let startMs = 0

function loop(nowMs: number) {
  if (!startMs) {
    startMs = nowMs
    lastMs = nowMs
  }
  const dt = Math.min(0.05, Math.max(0.0001, (nowMs - lastMs) / 1000))
  lastMs = nowMs
  const t = (nowMs - startMs) / 1000

  listeners.forEach((fn) => fn(t, dt))

  if (listeners.size > 0) {
    rafId = requestAnimationFrame(loop)
  } else {
    rafId = null
  }
}

export function onTick(fn: TickFn): () => void {
  listeners.add(fn)
  if (rafId === null) {
    lastMs = performance.now()
    rafId = requestAnimationFrame(loop)
  }
  return () => {
    listeners.delete(fn)
    if (listeners.size === 0 && rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }
}
