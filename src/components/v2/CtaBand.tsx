import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Arrow } from './icons'

/* Default: «Speak Secretly.» A page may pass its own line (kept from the previous site). */
export default function CtaBand({ title, sub }: { title?: string; sub?: string }) {
  const { t } = useTranslation()
  return (
    <section data-tint="peach" className="cta-wrap">
      <div data-reveal className="cta-band">
        <div className="cta-band__glow1" aria-hidden="true" />
        <div className="cta-band__glow2" aria-hidden="true" />
        <img src="/site/logo-watermark.webp" alt="" aria-hidden="true" className="cta-band__mark" loading="lazy" />
        <div className="cta-band__row">
          <div className="stack" style={{ gap: 22 }}>
            <h2 className="cta-band__title" style={title ? { fontSize: 'clamp(36px, 4.6vw, 64px)', maxWidth: 640, textWrap: 'balance' } : undefined}>
              {title ? <span className="grad grad--55">{title}</span> : <>{t('v2.cta.t1')}<span className="grad grad--55">{t('v2.cta.t2')}</span></>}
            </h2>
            <p className="lead lead--18" style={{ color: '#d4cee0', maxWidth: 460 }}>{sub ?? t('v2.cta.sub')}</p>
          </div>
          <Link to="/download" className="btn-white"><span>{t('v2.cta.btn')}</span><Arrow size={16} /></Link>
        </div>
      </div>
    </section>
  )
}
