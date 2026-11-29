import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pause, Play } from './icons'

/* ──────────────────────────────────────────────────────────────
   Delivery & encryption demo: two phones and a hand-drawn diagram.
   One message per loop, direction alternates. Stages (ms):
   0 typing · 1 locked · 2 → server · 3 at server · 4 → recipient
   · 5 opened · 6 read. Stops off-screen, in hidden tabs, when
   paused and with reduced motion (one static frame).
   ────────────────────────────────────────────────────────────── */

type Side = 'a' | 'b'
type Msg = { id: number; from: Side; text: string; st: number; recv: boolean; time: string }

const DUR = [1700, 1100, 1300, 1000, 1300, 1100, 1100]
const LAY = {
  wide: { W: 1160, H: 560, pa: { x: 36, y: 46 }, pb: { x: 290, y: 46 }, dg: { x: 560, y: 50 } },
  narrow: { W: 610, H: 1040, pa: { x: 58, y: 30 }, pb: { x: 316, y: 30 }, dg: { x: 10, y: 540 } },
}

export default function EncryptionPipeline() {
  const { t, i18n } = useTranslation()
  const root = useRef<HTMLDivElement>(null)
  const fitRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const typeA = useRef<HTMLSpanElement>(null)
  const typeB = useRef<HTMLSpanElement>(null)
  const refs = useRef<Record<string, SVGPathElement | SVGGElement | SVGTextElement | null>>({})
  const setRef = (k: string) => (el: SVGPathElement | SVGGElement | SVGTextElement | null) => { refs.current[k] = el }

  const name = useCallback((s: Side) => (s === 'a' ? t('v2.pipeline.nameA') : t('v2.pipeline.nameB')), [t])
  const msgsText = t('v2.pipeline.msgs', { returnObjects: true }) as string[]
  const seed = t('v2.pipeline.seed', { returnObjects: true }) as string[]

  const [wide, setWide] = useState(true)
  const [paused, setPaused] = useState(false)
  const [stage, setStage] = useState(0)
  const [dir, setDir] = useState<Side>('a')
  const [typing, setTyping] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>(() => [
    { id: 1, from: 'b', text: seed[0], st: 3, recv: true, time: '9:21' },
    { id: 2, from: 'a', text: seed[1], st: 3, recv: true, time: '9:22' },
  ])

  // Re-seed the conversation when the language changes.
  useEffect(() => {
    setMsgs([
      { id: 1, from: 'b', text: seed[0], st: 3, recv: true, time: '9:21' },
      { id: 2, from: 'a', text: seed[1], st: 3, recv: true, time: '9:22' },
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language])

  const live = useRef({ s: 0, e: 0, t: 0, idx: 0, cur: null as null | { from: Side; to: Side; text: string; id: number }, visible: true, paused: false })
  live.current.paused = paused

  const L = wide ? LAY.wide : LAY.narrow

  /* Fit the design box into the card width. */
  useEffect(() => {
    const el = root.current
    if (!el) return
    const fit = () => {
      const w = el.clientWidth
      if (!w) return
      const isWide = w >= 900
      setWide(isWide)
      const lay = isWide ? LAY.wide : LAY.narrow
      const s = Math.min(1, w / lay.W)
      if (fitRef.current) fitRef.current.style.height = Math.round(lay.H * s) + 'px'
      if (stageRef.current) stageRef.current.style.transform = `translate(${Math.max(0, (w - lay.W * s) / 2)}px, 0) scale(${s})`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [wide])

  /* The loop. */
  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const R = refs.current
    const st = live.current

    const hlInit = () => ['hlA', 'hlS', 'hlB'].forEach(k => {
      const p = R[k] as SVGPathElement | null
      if (!p) return
      const len = p.getTotalLength()
      p.style.strokeDasharray = String(len); p.style.strokeDashoffset = String(len)
      ;(p as SVGPathElement & { _L?: number })._L = len
    })
    const hl = (k: string | null) => ['hlA', 'hlS', 'hlB'].forEach(n => {
      const p = R[n] as (SVGPathElement & { _L?: number }) | null
      if (!p) return
      if (n === k) {
        p.style.transition = 'none'; p.style.strokeDashoffset = String(p._L); p.style.opacity = '0.9'
        p.getBoundingClientRect()
        p.style.transition = 'stroke-dashoffset 0.7s cubic-bezier(.4,0,.2,1)'; p.style.strokeDashoffset = '0'
      } else { p.style.transition = 'opacity 0.4s'; p.style.opacity = '0' }
    })
    const lock = (k: string, open: boolean) => { const p = R[k] as SVGPathElement | null; if (p) p.style.transform = open ? 'translate(-2px,-4px) rotate(-28deg)' : 'none' }
    const setText = (k: string, v: string) => { const n = R[k]; if (n) n.textContent = v }
    const now2 = () => '9:' + String(30 + (st.idx % 25)).padStart(2, '0')
    const setMsg = (patch: Partial<Msg>) => { const id = st.cur?.id; setMsgs(ms => ms.map(m => (m.id === id ? { ...m, ...patch } : m))) }

    const enter = (s: number) => {
      const c = st.cur
      if (s === 0) {
        const text = msgsText[st.idx % msgsText.length]
        const from: Side = st.idx % 2 === 0 ? 'a' : 'b'
        st.cur = { from, to: from === 'a' ? 'b' : 'a', text, id: Date.now() }
        lock('shA', true); lock('shB', false); hl(null)
        setText('tA', t('v2.pipeline.lockedOn', { name: name(from) }))
        setText('tK', t('v2.pipeline.onlyKey', { name: name(st.cur.to) }))
        setText('tB', t('v2.pipeline.openedOn', { name: name(st.cur.to) }))
        setDir(from); setTyping(true); setStage(0)
        return
      }
      if (!c) return
      if (s === 1) {
        const tEl = c.from === 'a' ? typeA.current : typeB.current
        if (tEl) tEl.textContent = ''
        lock('shA', false); hl('hlA')
        setTyping(false)
        setMsgs(ms => [...ms, { id: c.id, from: c.from, text: c.text, st: 0, recv: false, time: now2() }].slice(-8))
        setStage(1)
        return
      }
      if (s === 3) {
        hl('hlS'); setMsg({ st: 1 })
        const cl = R.cloud as SVGGElement | null
        cl?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.08, 0.94)' }, { transform: 'scale(0.97, 1.03)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' })
      }
      if (s === 5) { hl('hlB'); lock('shB', true); setMsg({ st: 2, recv: true }) }
      if (s === 6) setMsg({ st: 3 })
      setStage(s)
    }

    hlInit()
    st.s = 0; st.e = 0; st.t = 0; st.idx = 0
    enter(0)
    if (reduce) {
      // One meaningful static frame: the message has arrived and is read.
      const c = st.cur!
      setTyping(false)
      setMsgs(ms => [...ms, { id: c.id, from: c.from, text: c.text, st: 3, recv: true, time: '9:30' }])
      lock('shA', false); lock('shB', true); setStage(6)
      return
    }

    const io = new IntersectionObserver(es => { st.visible = es[0].isIntersecting }, { threshold: 0.02 })
    io.observe(el)

    let raf = 0, last = performance.now()
    const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (document.hidden || !st.visible || st.paused) return
      st.t += dt; st.e += dt * 1000
      const s = st.s, p = Math.min(1, st.e / DUR[s]), c = st.cur
      if (s === 0 && c) {
        const tEl = c.from === 'a' ? typeA.current : typeB.current
        if (tEl) tEl.textContent = c.text.slice(0, Math.ceil(Math.min(1, p * 1.15) * c.text.length))
      }
      const tok = R.tok as SVGGElement | null
      const arr1 = R.arr1 as SVGPathElement | null, arr2 = R.arr2 as SVGPathElement | null
      if (tok && arr1 && arr2) {
        let pt: { x: number; y: number } | null = null, ang = 0
        if (s === 2 || s === 4) {
          const path = s === 2 ? arr1 : arr2, len = path.getTotalLength(), e = ease(p)
          pt = path.getPointAtLength(e * len)
          const p2 = path.getPointAtLength(Math.min(len, e * len + 2))
          ang = Math.atan2(p2.y - pt.y, p2.x - pt.x) * 57.3 * 0.25
        } else if (s === 1) {
          pt = arr1.getPointAtLength(0)
        } else if (s === 3) {
          const a = arr1.getPointAtLength(arr1.getTotalLength()), b = arr2.getPointAtLength(0)
          pt = { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p + Math.sin(p * Math.PI) * -12 }
        }
        if (pt) {
          tok.setAttribute('opacity', s === 1 ? String(Math.min(1, p * 3)) : '1')
          tok.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${(ang + Math.sin(st.t * 5) * 4).toFixed(1)})`)
        } else tok.setAttribute('opacity', '0')
        ;[arr1, arr2].forEach((a, i) => {
          const on = (i === 0 && s === 2) || (i === 1 && s === 4)
          a.style.strokeDasharray = on ? '7 9' : 'none'
          a.style.strokeDashoffset = on ? String(-st.t * 40) : '0'
          a.setAttribute('opacity', on ? '0.95' : '0.45')
        })
      }
      if (st.e >= DUR[s]) {
        st.e = 0
        if (s === 6) st.idx++
        st.s = (s + 1) % 7
        enter(st.s)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i18n.language])

  /* Bubble pop-in for the newest message on each phone. */
  const lastIds = useRef<Record<Side, number | undefined>>({ a: undefined, b: undefined })
  const listA = useRef<HTMLDivElement>(null), listB = useRef<HTMLDivElement>(null)
  const listFor = (side: Side) => msgs.filter(m => m.from === side || m.recv).slice(-4)
  useEffect(() => {
    ;(['a', 'b'] as Side[]).forEach(side => {
      const ids = listFor(side).map(m => m.id), lastId = ids[ids.length - 1]
      if (lastIds.current[side] !== undefined && lastIds.current[side] !== lastId) {
        const list = side === 'a' ? listA.current : listB.current
        const b = list?.lastElementChild as HTMLElement | null
        b?.animate?.([{ transform: 'translateY(14px) scale(0.7)', opacity: 0 }, { transform: 'translateY(-2px) scale(1.03)', opacity: 1, offset: 0.65 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' })
      }
      lastIds.current[side] = lastId
    })
  })

  const from = dir
  const actA = stage === 1 || stage === 2, actS = stage === 3 || stage === 4, actB = stage >= 5
  const oA = actA || stage === 0 ? 1 : 0.42, oS = actS ? 1 : 0.42, oB = actB ? 1 : 0.42

  const renderPhone = (side: Side) => {
    const me = side
    const peer: Side = side === 'a' ? 'b' : 'a'
    const isTyping = typing && from === side
    const items = listFor(side)
    const pos = side === 'a' ? L.pa : L.pb
    return (
      <div className="pphone" style={{ left: pos.x, top: pos.y, transform: `perspective(1300px) rotateY(${side === 'a' ? 7 : -7}deg)` }} aria-hidden="true">
        <div className="pphone__back" style={{ background: '#15161a', transform: 'translateZ(-14px)' }} />
        <div className="pphone__back" style={{ background: 'linear-gradient(90deg, #9da2ad, #3a3d45 40%, #2a2c32 60%, #9da2ad)', transform: 'translateZ(-7px)' }} />
        <div className="pphone__frame">
          <div className="pphone__bezel">
            <div className="pphone__scr" style={{ background: side === 'a' ? 'radial-gradient(130% 70% at 20% 0%, #3a2168 0%, #140d26 55%, #0b0814 100%)' : 'radial-gradient(130% 70% at 80% 0%, #17336a 0%, #0d1226 55%, #080a14 100%)' }}>
              <div className="pphone__status"><span>9:41</span><span className="pphone__island" /><span className="pphone__batt" /></div>
              <div className="pphone__peer">
                <span className="pphone__ava" style={{ background: peer === 'b' ? 'linear-gradient(140deg, #ffb3d9, #9a6bff)' : 'linear-gradient(140deg, #ffd0a8, #7d6bff)' }}>{name(peer).slice(0, 1)}</span>
                <span className="pphone__who"><span className="pphone__name">{name(peer)}</span><span className="pphone__on">{t('v2.pipeline.online')}</span></span>
              </div>
              <div className="pphone__list" ref={side === 'a' ? listA : listB}>
                {items.map(m => {
                  const mine = m.from === me
                  const tick = mine ? (m.st === 0 ? '·' : m.st === 1 ? '✓' : '✓✓') : ''
                  return (
                    <div key={m.id} className={`bub ${mine ? 'bub--me' : 'bub--them'}`}>
                      <div>{m.text}</div>
                      <div className="bub__meta"><span>{m.time}</span><span className="bub__tick" style={{ color: m.st === 3 ? '#8fc1ff' : 'rgba(255,255,255,0.65)' }}>{tick}</span></div>
                    </div>
                  )
                })}
              </div>
              <div className="pphone__compose">
                <div className="pphone__input">
                  <span ref={side === 'a' ? typeA : typeB} />
                  <span className="pphone__caret" style={{ opacity: isTyping ? 1 : 0 }} />
                  {!isTyping && <span className="pphone__ph">{t('v2.pipeline.placeholder')}</span>}
                </div>
                <span className="pphone__send" style={{ background: isTyping ? '#3d8bff' : 'rgba(255,255,255,0.12)' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={root} className="pipe" data-glass role="group" aria-label={t('v2.pipeline.label')}>
      <button type="button" className={`pipe__pause${wide ? '' : ' pipe__pause--low'}`} onClick={() => setPaused(p => !p)} aria-label={paused ? t('v2.pipeline.play') : t('v2.pipeline.pause')} aria-pressed={paused}>
        {paused ? <Play /> : <Pause />}
      </button>
      <div ref={fitRef} className="pipe__fit" style={{ height: L.H }} aria-hidden="true">
        <div ref={stageRef} className="pipe__stage" style={{ width: L.W, height: L.H }}>
          {renderPhone('a')}
          {renderPhone('b')}
          <svg width="520" height="470" viewBox="0 0 520 470" style={{ position: 'absolute', left: L.dg.x, top: L.dg.y, overflow: 'visible' }} aria-hidden="true">
            <defs>
              <filter id="pl-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G" /></filter>
            </defs>
            <g filter="url(#pl-rough)" fill="none" stroke="#eee8fa" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <g opacity={oA} className="pipe__fade">
                <rect x="36" y="26" width="58" height="100" rx="14" />
                <path d="M56 38h18" />
                <rect x="52" y="78" width="26" height="20" rx="5" />
                <path ref={setRef('shA')} d="M57 78v-6a8 8 0 0 1 16 0v6" style={{ transition: 'transform 0.5s cubic-bezier(.34,1.56,.64,1)', transformOrigin: '73px 78px', transformBox: 'view-box' }} />
              </g>
              <path d="M302 92 L319 100 L315 81" opacity="0.5" />
              <g transform="translate(-40 0)">
                <g ref={setRef('cloud')} opacity={oS} className="pipe__fade" style={{ transformOrigin: '420px 140px', transformBox: 'view-box' }}>
                  <path d="M382 168 C 360 168, 356 138, 380 134 C 382 108, 418 100, 430 120 C 444 104, 474 114, 468 138 C 490 142, 488 170, 466 168 Z" />
                  <path d="M404 150 h30" opacity="0.6" />
                </g>
              </g>
              <path d="M184 340 L165 352 L183 364" opacity="0.5" />
              <g opacity={oB} className="pipe__fade">
                <rect x="92" y="330" width="58" height="100" rx="14" />
                <path d="M112 342h18" />
                <rect x="108" y="382" width="26" height="20" rx="5" />
                <path ref={setRef('shB')} d="M113 382v-6a8 8 0 0 1 16 0v6" style={{ transition: 'transform 0.5s cubic-bezier(.34,1.56,.64,1)', transformOrigin: '129px 382px', transformBox: 'view-box' }} />
              </g>
              <path ref={setRef('hlA')} d="M18 166 C 20 140, 230 136, 236 160 C 242 188, 24 196, 22 170" stroke="#FFB07A" opacity="0" />
              <path ref={setRef('hlS')} d="M366 216 C 366 190, 580 188, 582 212 C 584 240, 368 248, 370 220" stroke="#FFB07A" opacity="0" />
              <path ref={setRef('hlB')} d="M176 372 C 178 346, 404 344, 406 368 C 408 396, 180 402, 180 376" stroke="#FFB07A" opacity="0" />
            </g>
            <g style={{ fontSize: 26, fontWeight: 700 }} fill="#f3edff">
              <text ref={setRef('tA')} x="30" y="164" opacity={oA} className="pipe__fade" />
              <text ref={setRef('tK')} x="30" y="190" opacity={oA} fontSize="21" fontWeight="500" fill="#cfc6e4" className="pipe__fade" />
              <text x="380" y="212" opacity={oS} className="pipe__fade">{t('v2.pipeline.server1')}</text>
              <text x="380" y="238" opacity={oS} fontSize="21" fontWeight="500" fill="#cfc6e4" className="pipe__fade">{t('v2.pipeline.server2')}</text>
              <text ref={setRef('tB')} x="188" y="370" opacity={oB} className="pipe__fade" />
              <text x="188" y="396" opacity={oB} fontSize="21" fontWeight="500" fill="#cfc6e4" className="pipe__fade">{t('v2.pipeline.nowhere')}</text>
            </g>
            <g fill="none" stroke="#eee8fa" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path ref={setRef('arr1')} d="M108 70 C 170 20, 260 26, 318 98" opacity="0.5" />
              <path ref={setRef('arr2')} d="M352 182 C 330 262, 270 324, 166 352" opacity="0.5" />
            </g>
            <g ref={setRef('tok')} opacity="0" fill="none" stroke="#FFB07A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="-16" y="-11" width="32" height="22" rx="4" fill="rgba(255,176,122,0.12)" />
              <path d="M-16 -9 L0 3 L16 -9" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
