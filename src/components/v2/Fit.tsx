import { useLayoutEffect, useEffect, useRef, type ReactNode, type CSSProperties } from 'react'

/* A fixed-size design box (w × h) scaled down to fit its column, like the
   handoff's data-fit boxes: compositions keep their exact geometry and
   simply shrink on narrow screens. */
const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function Fit({ w, h, children, style, className }: { w: number; h: number; children: ReactNode; style?: CSSProperties; className?: string }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  useIso(() => {
    const el = outer.current, box = inner.current
    if (!el || !box) return
    const fit = () => {
      const cw = el.clientWidth
      if (!cw) return
      const s = Math.min(1, cw / w)
      el.style.height = Math.round(h * s) + 'px'
      box.style.transform = `scale(${s})`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h])

  return (
    <div ref={outer} className={className ? `fit ${className}` : 'fit'} style={{ maxWidth: w, height: h, ...style }}>
      <div ref={inner} className="fit__inner" style={{ width: w, height: h }}>
        {children}
      </div>
    </div>
  )
}
