import { useEffect, useRef, useState, type RefObject } from 'react'
import { onTick } from './ticker'
import { clamp } from './env'

export interface ScrollInfo {
  /** 0 when section top hits viewport top, 1 when section bottom hits viewport bottom (for pinned sections) */
  p: number
  /** 0 when section top enters viewport bottom, 1 when section bottom leaves viewport top */
  v: number
  rect: DOMRect
  vh: number
}

/**
 * Drives a scroll-linked section every frame via the shared ticker.
 * Writes `--p` on the element automatically unless disabled.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onUpdate: (info: ScrollInfo) => void,
  opts: { cssVar?: string | false } = {},
) {
  const cbRef = useRef(onUpdate)
  cbRef.current = onUpdate

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const cssVar = opts.cssVar === undefined ? '--p' : opts.cssVar
    let lastP = -1
    let lastV = -1

    const step = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const pinnedSpan = Math.max(1, rect.height - vh)
      const p = clamp(-rect.top / pinnedSpan, 0, 1)
      const v = clamp((vh - rect.top) / (rect.height + vh), 0, 1)

      if (Math.abs(p - lastP) > 0.0002 || Math.abs(v - lastV) > 0.0002 || lastP < 0) {
        lastP = p
        lastV = v
        if (cssVar) el.style.setProperty(cssVar, p.toFixed(5))
        cbRef.current({ p, v, rect, vh })
      }
    }

    step()
    return onTick(step)
  }, [ref])
}

export function useInView(ref: RefObject<HTMLElement | null>, threshold = 0.2): boolean {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold, seen])
  return seen
}
