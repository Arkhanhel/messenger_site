import { useEffect, useRef } from 'react'
import MARKUP from './macbookPro3dMarkup'

/* ──────────────────────────────────────────────────────────────
   Home hero scene: CSS-3D MacBook Pro (Space Black) and two
   iPhone 17 Pro (Deep Blue), lit by the headline colours, with
   slow moving glints; follows the cursor (not touch).
   The markup is static (generated from the handoff file) so the
   scene is in the pre-rendered HTML; this component only fits it
   to the column, eases the follow and moves the glints.
   ────────────────────────────────────────────────────────────── */
const ANGLE = -39, TILT = 0

export default function MacBookPro3D({ label }: { label: string }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const h = host.current
    const el = h?.querySelector<HTMLElement>('[data-mb="root"]')
    const st = h?.querySelector<HTMLElement>('[data-mb="stage"]')
    const model = h?.querySelector<HTMLElement>('[data-mb="model"]')
    if (!el || !st || !model) return

    const fit = () => {
      const s = Math.min(1.3, el.clientWidth / 1400)
      el.style.height = Math.round(860 * s) + 'px'
      st.style.transform = `scale(${s})`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)

    // Lite mode (phones, weak devices) shows the flat phones instead; no loop.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || document.documentElement.classList.contains('lite')) return () => ro.disconnect()

    const cur = { x: 0, y: 0 }, tg = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      tg.y = (e.clientX / innerWidth - 0.5) * 8
      tg.x = (e.clientY / innerHeight - 0.5) * 3
    }
    addEventListener('pointermove', onMove, { passive: true })
    let vis = true
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting })
    io.observe(el)

    let raf = 0, lt = 0, fr = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!vis || document.hidden) return
      const dt = Math.min(0.05, (now - (lt || now)) / 1000); lt = now
      const k = 1 - Math.exp(-dt * 2.2)
      if (Math.abs(cur.x - tg.x) + Math.abs(cur.y - tg.y) > 0.003) {
        cur.x += (tg.x - cur.x) * k; cur.y += (tg.y - cur.y) * k
        model.style.transform = `rotateX(${(-TILT + cur.x).toFixed(2)}deg) rotateY(${(ANGLE + cur.y).toFixed(2)}deg)`
      }
      if (++fr % 6) return
      const s = now / 1000
      const gx = 50 + Math.sin(s * 0.23) * 38 + cur.y * 4, gp = 50 + Math.sin(s * 0.23 + 1.3) * 42 + cur.y * 5
      el.style.setProperty('--gx', Math.max(0, Math.min(100, gx)).toFixed(1) + '%')
      el.style.setProperty('--gp', Math.max(0, Math.min(100, gp)).toFixed(1) + '%')
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', onMove) }
  }, [])

  return <div ref={host} className="mbp3d" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: MARKUP }} />
}
