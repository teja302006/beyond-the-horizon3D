import Lenis from 'lenis'
import { onTick } from './ticker'
import { prefersReducedMotion } from './env'

let instance: Lenis | null = null
let unsub: (() => void) | null = null

export function startLenis(): Lenis {
  if (instance) return instance
  const reduced = prefersReducedMotion()
  instance = new Lenis({
    lerp: reduced ? 1 : 0.09,
    smoothWheel: !reduced,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.1,
  })
  unsub = onTick((t) => {
    instance?.raf(t * 1000)
  })
  return instance
}

export function getLenis(): Lenis | null {
  return instance
}

export function destroyLenis() {
  unsub?.()
  unsub = null
  instance?.destroy()
  instance = null
}

export function scrollToHref(href: string) {
  const el = document.querySelector(href)
  if (!el) return
  if (instance) {
    instance.scrollTo(el as HTMLElement, { offset: 0, duration: prefersReducedMotion() ? 0 : 1.1 })
  } else {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}
