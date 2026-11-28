import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import CtaBand from '../components/v2/CtaBand'
import { Check, Sparkle } from '../components/v2/icons'

export default function Pricing() {
  const { t } = useTranslation()
  type Plan = { name: string; tagline: string; features: string[]; cta: string }
  const plans = t('pricingPage.plans', { returnObjects: true }) as Plan[]
  /* Plan lists: the precise wording of the previous pricing page (it was
     checked against the app — e.g. group calls are «encrypted in transit»,
     not end-to-end). */
  const free = plans[0]?.features ?? []
  const prem = plans[1]?.features ?? []
  const teams = plans[2]?.features ?? []
  const promise = t('pricingPage.promise', { returnObjects: true }) as string[]

  return (
    <>
      <section data-tint="peach" className="sec--hero">
        <div className="stack center" style={{ gap: 22, maxWidth: 1100, margin: '0 auto' }}>
          <div className="eyebrow" style={{ ['--ac' as string]: 'var(--peach)' }}>{t('v2.pricing.eyebrow')}</div>
          <h1 className="h1 h1--pricing">{t('v2.pricing.title1')}<span className="grad grad--55">{t('v2.pricing.title2')}</span></h1>
          <p className="lead" style={{ maxWidth: 640, fontSize: 19 }}>{t('pricingPage.sub')}</p>
        </div>
      </section>

      <section style={{ padding: '20px var(--gutter) 60px' }}>
        <div className="stack" style={{ gap: 20, maxWidth: 1100, margin: '0 auto' }}>
          <div className="grid-fit" style={{ ['--min' as string]: '380px' }}>
            <div data-tilt className="price-card price-card--free">
              <div className="stack" style={{ gap: 6 }}>
                <h2 className="price-card__name">{t('v2.pricing.freeName')}</h2>
                <p style={{ fontSize: 15, color: 'var(--muted)' }}>{plans[0]?.tagline}</p>
              </div>
              <div className="price-card__price"><span className="price-card__amt">$0</span><span className="price-card__per">{t('v2.pricing.forever')}</span></div>
              <ul className="price-card__list" style={{ color: '#dcd6e6', listStyle: 'none' }}>
                {free.map((f, i) => <li key={i} className="price-card__li"><span style={{ color: '#C3A4FF' }}><Check size={18} strokeWidth={2.4} /></span><span>{f}</span></li>)}
              </ul>
              <Link to="/download" className="btn-line" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}><span>{t('pricingPage.plans.0.cta')}</span></Link>
            </div>
            <div data-tilt className="price-card price-card--prem">
              <div className="stack" style={{ gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <h2 className="price-card__name grad" style={{ ['--g' as string]: 'linear-gradient(90deg, #FFB07A, #C3A4FF 55%, #E98BDD)' }}>{t('v2.pricing.premName')}</h2>
                  <span className="badge-prem" style={{ letterSpacing: '.04em' }}>{t('pricingPage.popular')}</span>
                </div>
                <p style={{ fontSize: 15, color: '#d4cee0' }}>{plans[1]?.tagline}</p>
              </div>
              <div className="stack" style={{ gap: 6 }}>
                <div className="price-card__price"><span className="price-card__amt">$2.99</span><span className="price-card__per">{t('price.perMonth')}</span></div>
                <span style={{ fontSize: 13.5, color: '#d4cee0', fontWeight: 700 }}>{t('price.premiumNote')}</span>
              </div>
              <ul className="price-card__list" style={{ color: '#ece7f5', listStyle: 'none' }}>
                {prem.map((f, i) => <li key={i} className="price-card__li"><span style={{ color: '#FFB07A' }}><Sparkle /></span><span>{f}</span></li>)}
              </ul>
              <Link to="/download" className="btn-pill" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}><span>{t('pricingPage.plans.1.cta')}</span></Link>
            </div>
          </div>

          <div className="glass" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 20, padding: '28px 32px', borderRadius: 34 }}>
            <div className="stack" style={{ gap: 6, maxWidth: 640 }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}>{t('v2.pricing.teamsTitle')} <span className="badge-pilot">{t('v2.pricing.pilot')}</span></h2>
              <p style={{ fontSize: 15, lineHeight: 1.55, color: '#dcd6e6' }}>{plans[2]?.tagline}</p>
              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--muted)' }}>{t('v2.pricing.teamsBody')}</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '6px 18px', marginTop: 8, fontSize: 14, color: '#cfc9dc' }}>
                {teams.map((f, i) => <li key={i} style={{ display: 'flex', gap: 8 }}><span style={{ color: '#93C5FD' }}><Check size={14} strokeWidth={2.6} /></span><span>{f}</span></li>)}
              </ul>
            </div>
            <Link to="/teams" className="btn-pill"><span>{plans[2]?.cta ?? t('v2.pricing.teamsCta')} →</span></Link>
          </div>

          <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'var(--faint)', textAlign: 'center', maxWidth: 760, margin: '8px auto 0' }}>{t('pricingPage.note')}</p>

          {/* Our promise (kept from the previous pricing page) */}
          <div data-reveal className="card-g" style={{ marginTop: 28, background: 'linear-gradient(160deg, rgba(255,176,122,0.12), rgba(34,25,58,0.32))' }}>
            <div className="eyebrow" style={{ ['--ac' as string]: 'var(--peach)' }}>{t('pricingPage.promiseLabel')}</div>
            <h2 className="h2 h2--sm">{t('pricingPage.promiseTitle')}</h2>
            <ul className="grid-fit" style={{ ['--min' as string]: '240px', listStyle: 'none', gap: 14, fontSize: 15.5, lineHeight: 1.55, color: '#dcd6e6' }}>
              {promise.map((p, i) => <li key={i} className="price-card__li"><span style={{ color: '#FFB07A' }}><Check size={18} strokeWidth={2.4} /></span><span>{p}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand title={t('pricingPage.ctaTitle')} sub={t('pricingPage.ctaSub')} />
    </>
  )
}
