import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SITE } from '../config'
import EncryptionPipeline from '../components/v2/EncryptionPipeline'
import CtaBand from '../components/v2/CtaBand'
import { Eye, Lock, Check, GitHub, Arrow } from '../components/v2/icons'

const THREAT = `${SITE.github}/blob/main/docs/THREAT_MODEL.md`
const SAFETY = ['37914', '20581', '66402', '81937', '04728', '59163', '22850', '73016', '48291', '90364', '15578', '63209']

/* Two safety-code grids on a 7 s loop: scramble → settle → sweep → match. */
function SafetyCodes() {
  const { t } = useTranslation()
  const a = useRef<HTMLDivElement>(null), b = useRef<HTMLDivElement>(null), ok = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const boxes = [a.current, b.current].filter(Boolean) as HTMLDivElement[]
    if (!boxes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (ok.current) ok.current.style.opacity = '1'; return }
    let raf = 0, vis = true
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting }); io.observe(boxes[0])
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden || !vis) return
      const ph = (now % 7000) / 7000
      boxes.forEach(box => {
        Array.from(box.children).forEach((node, i) => {
          const sp = node as HTMLElement
          const settle = i / 12 * 0.45
          sp.textContent = ph < settle + 0.02 ? String(Math.floor(Math.random() * 100000)).padStart(5, '0') : SAFETY[i]
          const hl = ph > 0.55 && ph < 0.92 && Math.floor((ph - 0.55) / 0.37 * 12) === i
          sp.style.color = hl ? '#0b0814' : ph < settle + 0.02 ? '#6f6981' : '#fff'
          sp.style.background = hl ? '#86EFAC' : 'transparent'
        })
      })
      if (ok.current) ok.current.style.opacity = ph > 0.9 ? '1' : '0.2'
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [])
  const grid = (ref: typeof a) => <div ref={ref} className="sc-grid" aria-hidden="true">{SAFETY.map((n, i) => <span key={i}>{n}</span>)}</div>
  return (
    <div data-reveal className="card-g" style={{ padding: 28, gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 18 }}>
        <div className="stack" style={{ gap: 12 }}><div style={{ fontSize: 11, color: 'var(--muted-2)', fontWeight: 700 }}>{t('v2.security.screenA')}</div>{grid(a)}</div>
        <div className="stack" style={{ gap: 12 }}><div style={{ fontSize: 11, color: 'var(--muted-2)', fontWeight: 700 }}>{t('v2.security.screenB')}</div>{grid(b)}</div>
      </div>
      <div ref={ok} className="sc-ok"><Check />{t('v2.security.match')}</div>
    </div>
  )
}

export default function Security() {
  const { t } = useTranslation()
  const can = t('v2.security.can', { returnObjects: true }) as string[]
  const cant = t('v2.security.cant', { returnObjects: true }) as string[]
  const steps = t('steps', { returnObjects: true }) as Array<{ num: string; title: string; body: string }>
  const pillars = t('pillars', { returnObjects: true }) as Array<{ title: string; body: string }>
  const encrypted = t('securityPage.encrypted', { returnObjects: true }) as Array<{ title: string; body: string }>
  const handles = t('securityPage.handles', { returnObjects: true }) as string[]
  const never = t('securityPage.never', { returnObjects: true }) as string[]
  const how = t('securityPage.how', { returnObjects: true }) as Array<{ title: string; body: string }>
  const device = t('securityPage.device', { returnObjects: true }) as string[]

  return (
    <>
      <section data-tint="green" className="sec--hero" style={{ paddingBottom: 50 }}>
        <div className="wrap split-head" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))' }}>
          <div className="stack" style={{ gap: 22 }}>
            <div className="eyebrow" style={{ ['--ac' as string]: 'var(--green)' }}>{t('v2.security.eyebrow')}</div>
            <h1 className="h1">{t('v2.security.title1')}<span className="grad grad--green">{t('v2.security.title2')}</span></h1>
          </div>
          <p className="lead" style={{ fontSize: 19, maxWidth: 560 }}>{t('securityPage.sub')}</p>
        </div>
      </section>

      <section className="sec sec--flush">
        <div className="wrap stack" style={{ gap: 18 }}>
          <EncryptionPipeline />
          <p style={{ fontSize: 14.5, lineHeight: 1.65, color: 'var(--muted)', textAlign: 'center', maxWidth: 680, margin: '0 auto' }}>{t('securityPage.flowCaption')}</p>
        </div>
      </section>

      {/* ── What the server can / can't see ── */}
      <section data-tint="green" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div data-reveal className="stack" style={{ gap: 18 }}>
            <h2 className="h2 h2--md" style={{ maxWidth: 760 }}>{t('v2.security.seeTitle')}</h2>
            <p className="lead lead--18" style={{ maxWidth: 720 }}>{t('securityPage.zkSub')}</p>
          </div>
          <div className="grid-fit" style={{ ['--min' as string]: '420px' }}>
            <div data-reveal="0" className="card-g">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span className="icon-sm" style={{ background: 'rgba(255,176,122,0.14)', color: '#FFB07A' }}><Eye /></span>{t('v2.security.canTitle')}</h3>
              <ul className="stack" style={{ gap: 12, fontSize: 15.5, lineHeight: 1.55, color: '#cfc9dc', listStyle: 'none' }}>
                {can.map((x, i) => <li key={i} className="row-line">{x}</li>)}
              </ul>
            </div>
            <div data-reveal="100" className="card-g" style={{ background: 'linear-gradient(160deg, rgba(30,190,120,0.14), rgba(34,25,58,0.32))' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}><span className="icon-sm" style={{ background: 'rgba(134,239,172,0.14)', color: '#86EFAC' }}><Lock /></span>{t('v2.security.cantTitle')}</h3>
              <ul className="stack" style={{ gap: 12, fontSize: 15.5, lineHeight: 1.55, color: '#cfc9dc', listStyle: 'none' }}>
                {cant.map((x, i) => <li key={i} className="row-line">{x}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Verify ── */}
      <section data-tint="blue" className="sec sec--tight">
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', gap: '40px 64px', alignItems: 'center' }}>
          <div data-reveal className="stack" style={{ gap: 20 }}>
            <div className="kicker" style={{ ['--ac' as string]: 'var(--blue)' }}>{t('v2.security.verifyEyebrow')}</div>
            <h2 className="h2 h2--md">{t('v2.security.verifyTitle')}</h2>
            <p className="lead lead--18" style={{ maxWidth: 520 }}>{t('v2.security.verifyBody')}</p>
          </div>
          <SafetyCodes />
        </div>
      </section>

      {/* ── Registration & in-person verification (kept from the previous page) ── */}
      <section data-tint="violet" className="sec sec--tight">
        <div className="wrap grid-fit" style={{ ['--min' as string]: '420px', gap: 20 }}>
          {[1, 2].map(n => (
            <div key={n} data-reveal={(n - 1) * 100} className="card-g">
              <div className="kicker" style={{ ['--ac' as string]: n === 1 ? 'var(--lavender)' : 'var(--blue)' }}>{t(`securityPage.regLabel${n}`)}</div>
              <h3 style={{ fontSize: 24, letterSpacing: '-0.02em' }}>{t(`securityPage.regTitle${n}`)}</h3>
              <p style={{ fontSize: 15.5, lineHeight: 1.65, color: '#cfc9dc' }}>{t(`securityPage.regBody${n}`)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Steps, pillars, links ── */}
      <section data-tint="violet" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div className="steps-band" data-glass>
            {steps.map((s, i) => (
              <div key={i} data-reveal={i * 80} className="steps-band__cell" style={i === steps.length - 1 ? { boxShadow: 'none' } : undefined}>
                <div className="steps-band__no">{s.num}</div>
                <h3 className="steps-band__t">{s.title}</h3>
                <p className="steps-band__b">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="grid-fit" style={{ ['--min' as string]: '300px' }}>
            {pillars.map((p, i) => (
              <div key={i} data-reveal={i * 80} data-spot className="spot" style={{ padding: 30, borderRadius: 34, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.09)' }}>
                <h3 style={{ fontSize: 20 }}>{p.title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--muted)' }}>{p.body}</p>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <a href={SITE.github} target="_blank" rel="noopener noreferrer" className="btn-glass"><GitHub /><span>{t('v2.security.source')}</span></a>
            <a href={THREAT} target="_blank" rel="noopener noreferrer" className="link-arrow" style={{ ['--ac' as string]: 'var(--green)', padding: '13px 20px', fontSize: 15 }}><span>{t('v2.security.threat')}</span><Arrow /></a>
            <Link to="/verify" className="link-arrow" style={{ ['--ac' as string]: 'var(--blue)', padding: '13px 20px', fontSize: 15 }}><span>{t('v2.security.verifyBuild')}</span><Arrow /></Link>
            <Link to="/compare" className="link-arrow" style={{ ['--ac' as string]: 'var(--lavender)', padding: '13px 20px', fontSize: 15 }}><span>{t('securityPage.ctaCompare')}</span><Arrow /></Link>
          </div>
        </div>
      </section>

      {/* ── The details (kept from the long-form page: precise and honest) ── */}
      <section data-tint="green" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div data-reveal className="stack" style={{ gap: 22 }}>
            <div className="eyebrow" style={{ ['--ac' as string]: 'var(--green)' }}>{t('securityPage.encLabel')}</div>
            <h2 className="h2 h2--md" style={{ maxWidth: 820 }}>{t('securityPage.encTitle')}</h2>
          </div>
          <div className="grid-fit" style={{ ['--min' as string]: '260px' }}>
            {encrypted.map((e, i) => (
              <div key={i} data-reveal={i * 70} className="card-g" style={{ padding: 28, gap: 12, borderRadius: 30 }}>
                <h3 style={{ fontSize: 19 }}>{e.title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--muted)' }}>{e.body}</p>
              </div>
            ))}
          </div>

          <div className="grid-fit" style={{ ['--min' as string]: '420px' }}>
            <div data-reveal className="card-g">
              <h3 style={{ fontSize: 20 }}>{t('securityPage.neverTitle')}</h3>
              <ul className="stack" style={{ gap: 12, fontSize: 15, lineHeight: 1.55, color: '#cfc9dc', listStyle: 'none' }}>
                {never.map((x, i) => <li key={i} className="row-line">{x}</li>)}
              </ul>
            </div>
            <div data-reveal="100" className="card-g">
              <h3 style={{ fontSize: 20 }}>{t('securityPage.handlesTitle')}</h3>
              <ul className="stack" style={{ gap: 12, fontSize: 15, lineHeight: 1.55, color: '#cfc9dc', listStyle: 'none' }}>
                {handles.map((x, i) => <li key={i} className="row-line">{x}</li>)}
              </ul>
            </div>
          </div>

          <div className="stack" style={{ gap: 22 }}>
            <div data-reveal className="stack" style={{ gap: 14 }}>
              <div className="eyebrow" style={{ ['--ac' as string]: 'var(--green)' }}>{t('securityPage.howLabel')}</div>
              <h3 className="h2 h2--sm">{t('securityPage.howTitle')}</h3>
            </div>
            <div className="steps-band" data-glass>
              {how.map((s, i) => (
                <div key={i} className="steps-band__cell" style={i === how.length - 1 ? { boxShadow: 'none' } : undefined}>
                  <div className="steps-band__no">{String(i + 1).padStart(2, '0')}</div>
                  <h4 className="steps-band__t">{s.title}</h4>
                  <p className="steps-band__b">{s.body}</p>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: 'var(--muted)', maxWidth: 680 }}>{t('securityPage.ratchetCaption')}</p>
          </div>

          <div className="grid-fit" style={{ ['--min' as string]: '420px' }}>
            <div data-reveal className="card-g">
              <h3 style={{ fontSize: 20 }}>{t('securityPage.deviceTitle')}</h3>
              <ul className="stack" style={{ gap: 12, fontSize: 15, lineHeight: 1.6, color: '#cfc9dc', listStyle: 'none' }}>
                {device.map((x, i) => <li key={i} className="row-line">{x}</li>)}
              </ul>
            </div>
            <div data-reveal="100" className="card-g" style={{ background: 'linear-gradient(160deg, rgba(140,90,255,0.16), rgba(34,25,58,0.32))' }}>
              <div className="kicker" style={{ ['--ac' as string]: 'var(--lavender)' }}>{t('securityPage.auditLabel')}</div>
              <h3 style={{ fontSize: 20 }}>{t('securityPage.auditTitle')}</h3>
              <ul className="stack" style={{ gap: 12, fontSize: 15, lineHeight: 1.6, color: '#cfc9dc', listStyle: 'none' }}>
                <li className="row-line">{t('securityPage.audit1')}</li>
                <li className="row-line">{t('securityPage.audit2')}</li>
                <li className="row-line"><strong style={{ color: '#fff' }}>{t('securityPage.auditPlannedLead')}</strong> {t('securityPage.auditPlannedRest')}</li>
                <li className="row-line">
                  {t('securityPage.threatA')}{' '}
                  <a href={THREAT} target="_blank" rel="noopener noreferrer">{t('securityPage.threatLink')}</a>{t('securityPage.threatB')}
                </li>
                <li className="row-line" style={{ color: 'var(--muted)', fontSize: 14 }}>
                  {t('securityPage.vulnA')}{' '}
                  <a href="mailto:security@secretlyapp.com">security@secretlyapp.com</a>{t('securityPage.vulnB')}{' '}
                  <a href={`${SITE.github}/blob/main/SECURITY.md`} target="_blank" rel="noopener noreferrer">SECURITY.md</a>{t('securityPage.vulnC')}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <CtaBand title={t('securityPage.ctaTitle')} sub={t('securityPage.ctaSub')} />
    </>
  )
}
