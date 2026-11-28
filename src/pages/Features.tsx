import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import CtaBand from '../components/v2/CtaBand'

interface Item { n: string; d: string; p?: boolean }
interface Group { label: string; title: string; items: Item[] }

/* Section tint + accent per group (order matches featuresPage.groups). */
const GROUP_STYLE = [
  { tint: 'violet', accent: '#C3A4FF' },
  { tint: 'blue', accent: '#93C5FD' },
  { tint: 'green', accent: '#86EFAC' },
  { tint: 'pink', accent: '#F0A6E4' },
  { tint: 'violet', accent: '#C3A4FF' },
  { tint: 'peach', accent: '#FFB07A' },
  { tint: 'blue', accent: '#93C5FD' },
  { tint: 'pink', accent: '#F0A6E4' },
]

export default function Features() {
  const { t } = useTranslation()
  const groups = t('featuresPage.groups', { returnObjects: true }) as Group[]
  const badge = t('featuresPage.premiumBadge')
  const [active, setActive] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  /* Highlight the group in the middle of the viewport. */
  useEffect(() => {
    const root = list.current
    if (!root) return
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setActive(+((e.target as HTMLElement).dataset.group || 0))
    }, { rootMargin: '-45% 0px -45% 0px' })
    root.querySelectorAll('[data-group]').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [groups.length])

  const go = (i: number) => {
    const el = list.current?.querySelector<HTMLElement>(`[data-group="${i}"]`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 100, behavior: 'smooth' })
  }

  return (
    <>
      <section data-tint="violet" className="sec--hero" style={{ paddingBottom: 30 }}>
        <div className="wrap stack" style={{ gap: 22 }}>
          <div className="eyebrow">{t('featuresPage.kicker')}</div>
          <h1 className="h1">{t('featuresPage.title')}</h1>
          <p className="lead" style={{ maxWidth: 700, fontSize: 19 }}>{t('featuresPage.sub')}</p>
          <p className="note-pill"><span className="note-pill__dot" />{t('featuresPage.freeNote')}</p>
        </div>
      </section>

      <section style={{ padding: '40px var(--gutter) 60px' }}>
        <div className="feat-layout">
          <nav className="feat-nav" aria-label={t('featuresPage.kicker')}>
            <div className="feat-nav__inner">
              {groups.map((g, i) => (
                <button key={i} type="button" className={`feat-nav__btn${i === active ? ' is-active' : ''}`} onClick={() => go(i)} aria-current={i === active ? 'true' : undefined}>
                  <span>{g.label}</span><span className="feat-nav__count">{g.items.length}</span>
                </button>
              ))}
            </div>
          </nav>
          <div ref={list} className="stack" style={{ gap: 72 }}>
            {groups.map((g, i) => {
              const st = GROUP_STYLE[i] ?? GROUP_STYLE[0]
              return (
                <div key={i} id={`group-${i + 1}`} data-group={i} data-tint={st.tint} className="feat-group">
                  <div className="stack" style={{ gap: 8 }}>
                    <div className="kicker" style={{ ['--ac' as string]: st.accent, fontSize: 12 }}>{g.label}</div>
                    <h2 className="h2 h2--sm">{g.title}</h2>
                  </div>
                  <div className="grid-fill">
                    {g.items.map((it, j) => (
                      <div key={j} data-spot className="feat-card spot">
                        <div className="feat-card__head">
                          <h3 className="feat-card__n">{it.n}</h3>
                          {it.p && <span className="badge-prem">{badge}</span>}
                        </div>
                        <p className="feat-card__d">{it.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <CtaBand sub={t('featuresPage.ctaSub')} />
    </>
  )
}
