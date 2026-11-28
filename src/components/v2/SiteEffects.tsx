import { useEffect, useRef, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import type { SecretlyScene } from '../../lib/secretly-scene'
import type { LiquidGlass } from '../../lib/liquid-glass'

/* ──────────────────────────────────────────────────────────────
   Backdrop + site-wide motion for the v2 design.

   • 3D scene (three.js, own chunk) and the liquid-glass engine start
     only on the client, after hydration — the pre-rendered HTML is
     untouched and fully readable without JS.
   • Section tint: [data-tint] in the middle of the viewport recolours
     the scene.
   • Scroll reveal ([data-reveal="delay ms"]), tilt cards ([data-tilt])
     and spotlight cards ([data-spot]).
   ────────────────────────────────────────────────────────────── */

export const TINT_BY_ROUTE: Record<string, string> = {
  '/': 'violet', '/new': 'pink', '/features': 'violet', '/security': 'green',
  '/download': 'blue', '/pricing': 'peach', '/verify': 'green', '/compare': 'violet',
  '/teams': 'blue', '/about': 'peach', '/blog': 'pink', '/help': 'blue',
}

export default function SiteEffects({ rootRef }: { rootRef: RefObject<HTMLElement> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const scene = useRef<SecretlyScene | null>(null)
  const { pathname } = useLocation()
  const pathRef = useRef(pathname)
  pathRef.current = pathname
  const first = useRef(true)

  /* Scene, glass, scrim, tint, reveal, tilt, spotlight — once. */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = matchMedia('(pointer: fine)').matches
    let dead = false
    let glass: LiquidGlass | null = null

    // three.js + scene in a separate chunk, after first paint.
    const startScene = () => {
      import('../../lib/secretly-scene').then(async ({ SecretlyScene }) => {
        if (dead || !canvas.current) return
        const s = new SecretlyScene(canvas.current)
        s.setHero(pathRef.current === '/')
        s.setTint(TINT_BY_ROUTE[pathRef.current] ?? 'violet')
        await s.start()
        if (dead) { s.destroy(); return }
        scene.current = s
      }).catch(() => { /* WebGL unavailable: the gradient fallback stays */ })
    }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    if (idle) idle(startScene, { timeout: 1200 }); else setTimeout(startScene, 200)

    import('../../lib/liquid-glass').then(({ LiquidGlass }) => {
      if (dead) return
      glass = new LiquidGlass(root).start()
    })

    /* Scrim: darkens the scene as the home hero scrolls out. */
    let scrimV = 0.48, raf = 0, last = performance.now()
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (document.hidden) return
      const home = pathRef.current === '/'
      const target = home ? Math.min(1, scrollY / innerHeight) * 0.5 : 0.48
      scrimV += (target - scrimV) * Math.min(1, dt * 4)
      if (scrim.current) scrim.current.style.opacity = scrimV.toFixed(3)
    }
    if (pathRef.current === '/') scrimV = 0
    raf = requestAnimationFrame(tick)

    /* Tint follows the section in the middle of the viewport. */
    const tio = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        const t = (e.target as HTMLElement).dataset.tint
        if (t && scene.current) scene.current.setTint(t)
      }
    }, { rootMargin: '-45% 0px -45% 0px' })

    /* Scroll reveal: only for blocks that start below the fold. */
    const rio = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        const el = e.target as HTMLElement
        el.style.opacity = '1'; el.style.transform = 'none'
        rio.unobserve(el)
      }
    }, { rootMargin: '0px 0px -6% 0px' })

    const seenT = new WeakSet<Element>(), seenR = new WeakSet<Element>()
    const scan = () => {
      root.querySelectorAll('[data-tint]').forEach((el) => { if (!seenT.has(el)) { seenT.add(el); tio.observe(el) } })
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        if (seenR.has(el)) return
        seenR.add(el)
        if (reduce || el.getBoundingClientRect().top < innerHeight * 0.95) return
        const d = +(el.dataset.reveal || 0) || 0
        el.style.opacity = '0'
        el.style.transform = `translateY(46px) rotate(${(Math.random() * 2 - 1).toFixed(2)}deg) scale(0.96)`
        el.style.transition = `opacity .8s ease-out ${d}ms, transform 1.1s cubic-bezier(.34,1.42,.64,1) ${d}ms`
        rio.observe(el)
      })
    }
    scan()
    let mot = 0
    const mo = new MutationObserver(() => { clearTimeout(mot); mot = window.setTimeout(scan, 60) })
    mo.observe(root, { childList: true, subtree: true })

    /* Spotlight + tilt. */
    let sp: HTMLElement | null = null, tl: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      if (!fine) return
      const tg = e.target instanceof Element ? e.target : null
      const nsp = tg ? tg.closest<HTMLElement>('[data-spot]') : null
      if (sp && sp !== nsp) sp.style.setProperty('--sa', '0')
      sp = nsp
      if (sp) {
        const r = sp.getBoundingClientRect()
        sp.style.setProperty('--mx', (e.clientX - r.left) + 'px')
        sp.style.setProperty('--my', (e.clientY - r.top) + 'px')
        sp.style.setProperty('--sa', '0.16')
      }
      if (reduce) return
      const ntl = tg ? tg.closest<HTMLElement>('[data-tilt]') : null
      if (tl && tl !== ntl) {
        tl.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)'
        tl.style.transform = 'perspective(1400px) rotateX(0deg) rotateY(0deg)'
      }
      tl = ntl
      if (tl) {
        const r = tl.getBoundingClientRect()
        const ax = (e.clientX - r.left) / r.width - 0.5, ay = (e.clientY - r.top) / r.height - 0.5
        tl.style.transition = 'transform .25s ease-out'
        tl.style.transform = `perspective(1400px) rotateX(${(-ay * 6).toFixed(2)}deg) rotateY(${(ax * 8).toFixed(2)}deg)`
      }
    }
    addEventListener('pointermove', onMove, { passive: true })

    canvas.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, easing: 'ease-out' })

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      tio.disconnect(); rio.disconnect(); mo.disconnect(); clearTimeout(mot)
      scene.current?.destroy(); scene.current = null
      glass?.destroy()
    }
  }, [rootRef])

  /* Route change: hero mode, base tint and the camera "warp". */
  useEffect(() => {
    const s = scene.current
    if (first.current) { first.current = false; return }
    if (!s) return
    s.setHero(pathname === '/')
    s.setTint(TINT_BY_ROUTE[pathname] ?? 'violet')
    s.warp()
  }, [pathname])

  return (
    <>
      <div className="bd-fallback" aria-hidden="true" />
      <canvas ref={canvas} className="bd-canvas" aria-hidden="true" />
      <div ref={scrim} className="bd-scrim" aria-hidden="true" style={pathname === '/' ? { opacity: 0 } : undefined} />
      <div className="bd-vignette" aria-hidden="true" />
      <svg className="bd-grain" aria-hidden="true" focusable="false">
        <filter id="bd-grain-f"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /></filter>
        <rect width="100%" height="100%" filter="url(#bd-grain-f)" />
      </svg>
    </>
  )
}
