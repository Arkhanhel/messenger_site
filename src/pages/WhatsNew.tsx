import { useTranslation } from 'react-i18next'
import SitePhone from '../components/v2/SitePhone'
import CtaBand from '../components/v2/CtaBand'
import { NEWS_META } from './Home'

type NewsItem = { no: string; t1: string; t2: string; lead: string; alt: string; items: { h: string; d: string }[] }

export default function WhatsNew() {
  const { t } = useTranslation()
  const news = t('v2.news.items', { returnObjects: true }) as NewsItem[]
  return (
    <>
      <section data-tint="pink" className="sec--hero">
        <div className="wrap stack center" style={{ gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src="/site/appicon.webp" alt="" width={56} height={56} style={{ width: 56, height: 56, borderRadius: 15, boxShadow: '0 0 0 1px rgba(255,255,255,0.16), 0 14px 40px rgba(140,90,255,0.5)' }} />
            <span style={{ padding: '8px 16px', borderRadius: 999, background: 'rgba(255,255,255,0.07)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)', fontSize: 18, fontWeight: 700 }}>v1.9</span>
          </div>
          <h1 className="h1 h1--xl">{t('v2.news.title1')}<br />{t('v2.news.title2')}<span className="grad grad--55">{t('v2.news.title3')}</span></h1>
          <p className="lead" style={{ maxWidth: 620, fontSize: 19 }}>{t('v2.news.sub')}</p>
          <p className="note-pill" style={{ alignSelf: 'center' }}><span className="note-pill__dot" />{t('v2.news.availability')}</p>
        </div>
      </section>

      {news.map((c, i) => {
        const m = NEWS_META[i]
        return (
          <section key={i} data-tint={m.tint} className="sec sec--tight">
            <div className={`news-row${i % 2 ? ' news-row--rev' : ''}`}>
              <div className="news-row__media">
                <div className="news-row__glow" style={{ ['--glow' as string]: m.glow }} />
                <div data-tilt style={{ position: 'relative' }}><SitePhone src={m.src} w={300} alt={c.alt} eager={i === 0} /></div>
              </div>
              <div className="news-row__copy">
                <div className="kicker">{c.no}</div>
                <h2 className="news-row__title">{c.t1}<br /><span className="grad" style={{ ['--g' as string]: m.grad }}>{c.t2}</span></h2>
                <div className="stack">
                  {c.items.map((it, j) => (
                    <div key={j} className="news-item">
                      <div className="news-item__h">{it.h}</div>
                      <div className="news-item__d">{it.d}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )
      })}

      <CtaBand />
    </>
  )
}
