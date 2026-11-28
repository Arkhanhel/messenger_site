import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { SITE } from '../config'
import MacBook from '../components/v2/MacBook'
import SitePhone from '../components/v2/SitePhone'
import Fit from '../components/v2/Fit'
import { DownArrow, Arrow } from '../components/v2/icons'

const HREFS = [SITE.download.ios, SITE.download.android, SITE.download.macos, SITE.download.windows]
const REQ_OS = ['Android', 'iPhone & iPad', 'Windows', 'macOS']
const DESK = [{ src: '/site/d-chat.webp', ratio: 1.6 }, { src: '/site/d-call.webp', ratio: 1.7 }]

export default function Download() {
  const { t } = useTranslation()
  const [desk, setDesk] = useState(0)
  const tabs = t('v2.download.tabs', { returnObjects: true }) as string[]
  const captions = t('v2.download.captions', { returnObjects: true }) as string[]
  const req = t('v2.download.req', { returnObjects: true }) as string[]
  const platforms = t('v2.download.platforms', { returnObjects: true }) as Array<{ name: string; store: string; note: string }>

  return (
    <>
      <section data-tint="blue" className="sec--hero" style={{ paddingBottom: 30 }}>
        <div className="wrap stack center" style={{ gap: 22 }}>
          <div className="eyebrow" style={{ ['--ac' as string]: 'var(--blue)' }}>{t('v2.download.eyebrow')}</div>
          <h1 className="h1">{t('v2.download.title1')}<span className="grad grad--blue">{t('v2.download.title2')}</span></h1>
          <p className="lead" style={{ maxWidth: 620, fontSize: 19 }}>{t('download.sub')}</p>
        </div>
      </section>

      <section style={{ padding: '10px var(--gutter) 40px' }}>
        <div className="wrap stack center" style={{ gap: 28 }}>
          <div className="seg" role="tablist" aria-label="Desktop preview">
            {tabs.map((label, i) => (
              <button key={i} type="button" role="tab" aria-selected={i === desk} className={`seg__btn${i === desk ? ' is-active' : ''}`} onClick={() => setDesk(i)}>{label}</button>
            ))}
          </div>
          <Fit w={1090} h={720}>
            <div style={{ position: 'absolute', left: 40, top: 60, width: 1000, height: 640, background: 'radial-gradient(closest-side, rgba(80,120,255,0.42), rgba(80,120,255,0))' }} />
            <div style={{ position: 'absolute', left: 0, top: 10 }}><MacBook src={DESK[desk].src} ratio={DESK[desk].ratio} w={880} alt={t('v2.download.macAlt')} /></div>
            <div style={{ position: 'absolute', left: 878, top: 288, filter: 'drop-shadow(-20px 28px 34px rgba(0,0,0,0.6))' }}><SitePhone src="/site/m-call.webp" w={196} /></div>
          </Fit>
          <p aria-live="polite" style={{ fontSize: 15.5, color: 'var(--muted)', textAlign: 'center' }}>{captions[desk]}</p>
        </div>
      </section>

      <section style={{ padding: '20px var(--gutter) 60px' }}>
        <div className="wrap stack" style={{ gap: 20 }}>
          <div className="grid-fit" style={{ ['--min' as string]: '260px', gap: 16 }}>
            {platforms.map((p, i) => (
              <a key={i} href={HREFS[i]} data-spot className="plat-card spot" {...(i < 2 ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                <div className="plat-card__top"><span className="plat-card__store">{p.store}</span><span style={{ color: '#C3A4FF' }}><DownArrow /></span></div>
                <div className="stack" style={{ gap: 6 }}><div className="plat-card__name">{p.name}</div><div className="plat-card__note">{p.note}</div></div>
              </a>
            ))}
          </div>
          <div className="grid-fit" style={{ ['--min' as string]: '380px', gap: 16 }}>
            <div className="glass" style={{ display: 'flex', alignItems: 'center', gap: 22, padding: 22, borderRadius: 34 }}>
              <div style={{ flexShrink: 0, padding: 10, borderRadius: 22, background: '#fff' }}>
                <img src="/qr-download.png" alt={t('v2.download.qrAlt')} width={120} height={120} style={{ width: 120, height: 120 }} />
              </div>
              <div className="stack" style={{ gap: 6 }}>
                <h2 style={{ fontSize: 19 }}>{t('v2.download.qrTitle')}</h2>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--muted)' }}>{t('v2.download.qrBody')}</p>
              </div>
            </div>
            <div className="glass stack" style={{ justifyContent: 'center', gap: 8, padding: '22px 26px', borderRadius: 34 }}>
              <h2 style={{ fontSize: 19 }}>{t('v2.download.noPhoneTitle')}</h2>
              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--muted)' }}>
                {t('v2.download.noPhoneBody')} <a href={SITE.download.windowsZip}>{t('v2.download.zip')}</a>.
              </p>
              <Link to="/verify" className="link-arrow" style={{ ['--ac' as string]: 'var(--blue)', marginTop: 4 }}><span>{t('v2.download.checksums')}</span><Arrow /></Link>
            </div>
          </div>
          <p className="note-pill"><span className="note-pill__dot" />{t('v2.news.availability')}</p>

          {/* Desktop note + system requirements (kept from the previous site) */}
          <p style={{ fontSize: 15, lineHeight: 1.65, color: 'var(--muted)', maxWidth: 820 }}>{t('platform.desktop.note')}</p>
          <div className="stack" style={{ gap: 16, marginTop: 12 }}>
            <h2 className="h2 h2--sm">{t('v2.download.reqTitle')}</h2>
            <div className="grid-fit" style={{ ['--min' as string]: '200px', gap: 12 }}>
              {REQ_OS.map((os, i) => (
                <div key={os} className="glass" style={{ padding: '18px 20px', borderRadius: 22 }}>
                  <div style={{ fontSize: 15.5, fontWeight: 800 }}>{os}</div>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>{req[i]}</div>
                </div>
              ))}
            </div>
            <p style={{ fontSize: 14, color: 'var(--muted)' }}>
              {t('v2.download.seeA')} <Link to="/pricing">{t('v2.download.seeLink')}</Link>{t('v2.download.seeB')}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
              <Link to="/download/ios" className="link-arrow" style={{ ['--ac' as string]: 'var(--blue)' }}><span>{t('platform.ios.title')}</span><Arrow /></Link>
              <Link to="/download/android" className="link-arrow" style={{ ['--ac' as string]: 'var(--blue)' }}><span>{t('platform.android.title')}</span><Arrow /></Link>
              <Link to="/download/desktop" className="link-arrow" style={{ ['--ac' as string]: 'var(--blue)' }}><span>{t('platform.desktop.title')}</span><Arrow /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
