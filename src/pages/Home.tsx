import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Head } from 'vite-react-ssg'
import { SITE } from '../config'
import SitePhone from '../components/v2/SitePhone'
import MacBook from '../components/v2/MacBook'
import Fit from '../components/v2/Fit'
import MacBookPro3D from '../components/v2/MacBookPro3D'
import EncryptionPipeline from '../components/v2/EncryptionPipeline'
import CtaBand from '../components/v2/CtaBand'
import { Apple, PlayStore, Monitor, Arrow, ChevronL, ChevronR, Shield, Grid4, Devices } from '../components/v2/icons'

/* Structured data (JSON-LD) for rich results — Organization + the app. */
const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://www.secretlyapp.com/#organization',
      name: 'Secretly',
      legalName: 'SIA Secretly',
      url: 'https://www.secretlyapp.com/',
      logo: 'https://www.secretlyapp.com/logo.png',
      email: 'support@secretlyapp.com',
      sameAs: [
        'https://x.com/Secretly_App',
        'https://facebook.com/secretlysecureapp',
        'https://github.com/Arkhanhel/Secretly',
      ],
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Secretly',
      operatingSystem: 'Android, iOS, Windows, macOS',
      applicationCategory: 'CommunicationApplication',
      description:
        'Private, end-to-end encrypted messenger with no phone number, no email, no ads, and no trackers.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@id': 'https://www.secretlyapp.com/#organization' },
    },
  ],
}

/* Same numbers as the previous home page: 256-bit encryption, 4 platforms
   with a working download, 8 languages in the APP (not the site), 0 phone
   numbers or emails required. */
const STATS = [
  { k: 'encryption', v: '256-bit' },
  { k: 'platforms', v: '4' },
  { k: 'languages', v: '8' },
  { k: 'noData', v: '0' },
]

const TRUST_COLORS = ['#C3A4FF', '#FFB07A', '#E98BDD', '#7DD3FC']

/* Visual meta for the five «New in 1.9» stories (copy lives in i18n v2.news.items). */
export const NEWS_META = [
  { src: '/site/m-home.webp', grad: 'linear-gradient(90deg, #FFB07A 0%, #C3A4FF 55%, #E98BDD 100%)', glow: 'rgba(150,90,255,0.5)', tint: 'violet' },
  { src: '/site/m-voice.webp', grad: 'linear-gradient(90deg, #C3A4FF 0%, #93A8FF 100%)', glow: 'rgba(90,110,255,0.5)', tint: 'blue' },
  { src: '/site/m-emoji.webp', grad: 'linear-gradient(90deg, #C3A4FF 0%, #E98BDD 50%, #FFB07A 100%)', glow: 'rgba(233,139,221,0.45)', tint: 'pink' },
  { src: '/site/m-covers.webp', grad: 'linear-gradient(90deg, #FFB07A 0%, #C3A4FF 50%, #93A8FF 100%)', glow: 'rgba(255,150,100,0.42)', tint: 'peach' },
  { src: '/site/m-call.webp', grad: 'linear-gradient(90deg, #93A8FF 0%, #5EEAD4 100%)', glow: 'rgba(60,140,255,0.48)', tint: 'blue' },
]

type NewsItem = { no: string; t1: string; t2: string; lead: string; alt: string }
type LinkCard = { t: string; d: string; cta: string }

/* Trust marquee: 40 px/s, seamless over a duplicated list. */
function TrustMarquee() {
  const { t } = useTranslation()
  const track = useRef<HTMLDivElement>(null)
  const items = t('trust.items', { returnObjects: true }) as string[]
  /* CSS animation on the compositor (no per-frame JS); speed 40 px/s. */
  useEffect(() => {
    const el = track.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const set = () => { const half = el.scrollWidth / 2; if (half) el.style.animationDuration = (half / 40).toFixed(1) + 's' }
    set()
    el.classList.add('is-running')
    const ro = new ResizeObserver(set); ro.observe(el)
    return () => ro.disconnect()
  }, [items])
  const list = [...items, ...items]
  return (
    <div className="marquee" data-glass="off">
      <div ref={track} className="marquee__track">
        {list.map((label, i) => (
          <span key={i} className="marquee__item" aria-hidden={i >= items.length ? true : undefined}>
            <span className="marquee__dot" style={{ ['--c' as string]: TRUST_COLORS[i % TRUST_COLORS.length] }} />{label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* «New in 1.9» horizontal rail. */
function NewsRail() {
  const { t } = useTranslation()
  const rail = useRef<HTMLDivElement>(null)
  const news = t('v2.news.items', { returnObjects: true }) as NewsItem[]
  const by = (d: number) => {
    const r = rail.current
    if (!r) return
    const rtl = getComputedStyle(r).direction === 'rtl'
    r.scrollBy({ left: (rtl ? -d : d), behavior: 'smooth' })
  }
  return (
    <section data-tint="pink" className="sec" style={{ paddingLeft: 0, paddingRight: 0 }}>
      <div className="rail-head">
        <div data-reveal className="stack" style={{ gap: 22 }}>
          <div className="eyebrow" style={{ ['--ac' as string]: 'var(--pink-2)' }}>{t('v2.home.newsEyebrow')}</div>
          <h2 className="h2">{t('v2.home.newsT1')}<span className="grad grad--55">{t('v2.home.newsT2')}</span></h2>
        </div>
        <div className="rail-btns">
          <button type="button" className="rail-btn" onClick={() => by(-420)} aria-label={t('v2.home.prev')}><ChevronL /></button>
          <button type="button" className="rail-btn rail-btn--w" onClick={() => by(420)} aria-label={t('v2.home.next')}><ChevronR /></button>
        </div>
      </div>
      <div ref={rail} className="rail">
        {news.map((c, i) => {
          const m = NEWS_META[i]
          return (
            <Link key={i} to="/new" data-spot className="news-card spot">
              <div className="news-card__no">{c.no}</div>
              <div className="news-card__t">{c.t1} <span className="grad" style={{ ['--g' as string]: m.grad }}>{c.t2}</span></div>
              <div className="news-card__lead">{c.lead}</div>
              <div className="news-card__glow" style={{ ['--glow' as string]: m.glow }} />
              <div className="news-card__phone"><SitePhone src={m.src} w={250} alt={c.alt} /></div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

const LINK_CARDS = [
  { to: '/security', icon: <Shield />, rgb: '134, 239, 172', hex: '#86EFAC', bg: 'linear-gradient(160deg, rgba(30,190,120,0.16), rgba(255,255,255,0.02))' },
  { to: '/features', icon: <Grid4 />, rgb: '195, 164, 255', hex: '#C3A4FF', bg: 'linear-gradient(160deg, rgba(140,90,255,0.2), rgba(255,255,255,0.02))' },
  { to: '/download', icon: <Devices />, rgb: '147, 197, 253', hex: '#93C5FD', bg: 'linear-gradient(160deg, rgba(59,130,246,0.2), rgba(255,255,255,0.02))' },
]

export default function Home() {
  const { t } = useTranslation()
  const proof = t('v2.home.proof', { returnObjects: true }) as string[]
  const links = t('v2.home.links', { returnObjects: true }) as LinkCard[]
  const scenarios = t('scenarios', { returnObjects: true }) as Array<{ title: string; body: string }>
  const steps = t('steps', { returnObjects: true }) as Array<{ num: string; title: string; body: string }>
  const capabilities = t('features', { returnObjects: true }) as Array<{ title: string; body: string }>
  const pillars = t('pillars', { returnObjects: true }) as Array<{ title: string; body: string }>

  return (
    <>
      <Head>
        <script type="application/ld+json">{JSON.stringify(STRUCTURED_DATA)}</script>
      </Head>

      {/* ── HERO ── */}
      <section data-tint="violet" className="hero">
        <div className="hero__grid">
          <div className="hero__copy">
            <Link to="/new" className="chip" data-glass>
              <span className="chip__tag">{t('v2.home.chipTag')}</span><span>{t('v2.home.chip')}</span><Arrow />
            </Link>
            <h1 className="h1-hero">{t('v2.home.h1a')}<span className="grad">{t('v2.home.h1b')}</span>{t('v2.home.h1c')}</h1>
            <p className="lead" style={{ maxWidth: 560 }}>{t('hero.subhead')}</p>
            <div className="hero__cta">
              <a href={SITE.download.ios} className="store-btn store-btn--white" target="_blank" rel="noopener noreferrer">
                <Apple /><span className="store-btn__txt"><span className="store-btn__sm">{t('v2.home.appStoreSm')}</span><span className="store-btn__lg">{t('v2.home.appStoreLg')}</span></span>
              </a>
              <a href={SITE.download.android} className="store-btn store-btn--glass" target="_blank" rel="noopener noreferrer">
                <PlayStore /><span className="store-btn__txt"><span className="store-btn__sm">{t('v2.home.playSm')}</span><span className="store-btn__lg">{t('v2.home.playLg')}</span></span>
              </a>
              <Link to="/download" className="text-link"><Monitor />{t('v2.home.desktop')}</Link>
            </div>
            <div className="proof">
              <span>{proof[0]}</span><span className="proof__dot" />
              <Link to="/security" style={{ color: 'var(--lavender)' }}>{proof[1]}</Link><span className="proof__dot" />
              <span>{proof[2]}</span>
            </div>
          </div>
          {/* Desktop: live CSS-3D scene. Phones / lite mode: two flat phone
              frames with the same screens — light enough for any phone GPU. */}
          <div className="hero__scene"><MacBookPro3D label={t('v2.home.deskAlt')} /></div>
          <div className="hero__phones">
            <Fit w={600} h={660}>
              <div style={{ position: 'absolute', left: 300, top: 70, perspective: 1100 }}>
                <div style={{ transform: 'rotateY(-24deg) rotateZ(5deg)', transformOrigin: '0 50%', filter: 'brightness(0.85)' }}>
                  <SitePhone src="/site/m-profile.webp" w={250} alt="" />
                </div>
              </div>
              <div style={{ position: 'absolute', left: 60, top: 14 }}>
                <SitePhone src="/site/a-chats.webp" w={290} eager alt={t('v2.home.phoneAltHome')} />
              </div>
            </Fit>
          </div>
        </div>
      </section>

      <TrustMarquee />

      {/* ── WATCH A MESSAGE TRAVEL ── */}
      <section data-tint="green" className="sec" style={{ paddingTop: 'clamp(96px, 12vw, 150px)', paddingBottom: 'clamp(96px, 12vw, 150px)' }}>
        <div className="wrap stack" style={{ gap: 48 }}>
          <div data-reveal className="split-head">
            <div className="stack" style={{ gap: 22 }}>
              <div className="eyebrow" style={{ ['--ac' as string]: 'var(--green)' }}>{t('v2.home.travelEyebrow')}</div>
              <h2 className="h2">{t('v2.home.travelTitle')}</h2>
            </div>
            <p className="lead lead--18" style={{ maxWidth: 540 }}>{t('v2.home.travelBody')}</p>
          </div>
          <div data-reveal><EncryptionPipeline /></div>
        </div>
      </section>

      <NewsRail />

      {/* ── LINK CARDS ── */}
      <section data-tint="violet" className="sec">
        <div className="wrap grid-fit" style={{ ['--min' as string]: '340px' }}>
          {LINK_CARDS.map((c, i) => (
            <Link key={c.to} to={c.to} data-reveal={i * 90} data-spot className="link-card spot" style={{ ['--sc' as string]: c.rgb, ['--spot-base' as string]: c.bg }}>
              <span className="icon-tile" style={{ ['--tc' as string]: c.rgb, color: c.hex }}>{c.icon}</span>
              <div className="stack" style={{ gap: 10 }}>
                <div className="h3">{links[i]?.t}</div>
                <div className="body">{links[i]?.d}</div>
                <div className="link-arrow" style={{ ['--ac' as string]: c.hex, paddingTop: 6 }}>{links[i]?.cta}<Arrow /></div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── BUILT FOR REAL PRIVACY (kept from the previous home page) ── */}
      <section data-tint="peach" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div data-reveal className="split-head">
            <div className="stack" style={{ gap: 22 }}>
              <div className="eyebrow" style={{ ['--ac' as string]: 'var(--peach)' }}>{t('home.s1Label')}</div>
              <h2 className="h2 h2--md">{t('home.s1Title')}</h2>
            </div>
            <p className="lead lead--18" style={{ maxWidth: 560 }}>{t('home.s1Body')}</p>
          </div>
          <div className="stats-row" data-glass>
            {STATS.map((st, i) => (
              <div key={st.k} data-reveal={i * 70} className="stats-row__cell">
                <div className="stats-row__n grad grad--55">{st.v}</div>
                <div className="stats-row__l">{t(`stats.${st.k}`)}</div>
              </div>
            ))}
          </div>
          <div className="grid-fit" style={{ ['--min' as string]: '250px', gap: 16 }}>
            {scenarios.map((sc, i) => (
              <div key={i} data-reveal={i * 70} data-spot className="spot" style={{ padding: 26, borderRadius: 30, display: 'flex', flexDirection: 'column', gap: 10, ['--sc' as string]: '255, 176, 122' }}>
                <h3 style={{ fontSize: 19 }}>{sc.title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--muted)' }}>{sc.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section data-tint="green" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div data-reveal className="stack" style={{ gap: 22, maxWidth: 900 }}>
            <div className="eyebrow" style={{ ['--ac' as string]: 'var(--green)' }}>{t('home.s2Label')}</div>
            <h2 className="h2 h2--md">{t('home.s2Title')}</h2>
          </div>
          <div className="steps-band" data-glass>
            {steps.map((st, i) => (
              <div key={i} data-reveal={i * 80} className="steps-band__cell" style={i === steps.length - 1 ? { boxShadow: 'none' } : undefined}>
                <div className="steps-band__no">{st.num}</div>
                <h3 className="steps-band__t">{st.title}</h3>
                <p className="steps-band__b">{st.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CORE CAPABILITIES ── */}
      <section data-tint="violet" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div data-reveal className="stack" style={{ gap: 22 }}>
            <div className="eyebrow">{t('home.s3Label')}</div>
            <h2 className="h2 h2--md" style={{ maxWidth: 820 }}>{t('home.s3Title')}</h2>
          </div>
          <div className="grid-fill" style={{ ['--min' as string]: '280px' }}>
            {capabilities.map((f, i) => (
              <div key={i} data-spot className="feat-card spot">
                <h3 className="feat-card__n">{f.title}</h3>
                <p className="feat-card__d">{f.body}</p>
              </div>
            ))}
          </div>
          <Link to="/features" className="link-arrow"><span>{t('home.allFeatures')}</span><Arrow /></Link>
        </div>
      </section>

      {/* ── TRUST THROUGH TRANSPARENCY ── */}
      <section data-tint="green" className="sec sec--tight">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div data-reveal className="stack" style={{ gap: 22 }}>
            <div className="eyebrow" style={{ ['--ac' as string]: 'var(--green)' }}>{t('home.s4Label')}</div>
            <h2 className="h2 h2--md">{t('home.s4Title')}</h2>
          </div>
          <div className="grid-fit" style={{ ['--min' as string]: '280px' }}>
            {pillars.map((pl, i) => (
              <div key={i} data-reveal={i * 80} className="card-g" style={{ padding: 30, borderRadius: 34, gap: 12 }}>
                <h3 style={{ fontSize: 20 }}>{pl.title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--muted)' }}>{pl.body}</p>
              </div>
            ))}
          </div>
          <figure data-reveal className="quote">
            <blockquote>{t('home.quote')}</blockquote>
            <figcaption>{t('home.quoteAuthor')}</figcaption>
          </figure>
        </div>
      </section>

      {/* ── DESKTOP TEASER ── */}
      <section data-tint="blue" className="sec">
        <div className="wrap stack center" style={{ gap: 40 }}>
          <div data-reveal className="stack center" style={{ gap: 22, maxWidth: 860 }}>
            <div className="eyebrow" style={{ ['--ac' as string]: 'var(--blue)' }}>{t('v2.home.deskEyebrow')}</div>
            <h2 className="h2">{t('v2.home.deskT1')}<span className="grad grad--blue">{t('v2.home.deskT2')}</span></h2>
          </div>
          <Fit w={1090} h={720}>
            <div style={{ position: 'absolute', left: 40, top: 60, width: 1000, height: 640, background: 'radial-gradient(closest-side, rgba(80,120,255,0.4), rgba(80,120,255,0))' }} />
            <div style={{ position: 'absolute', left: 0, top: 10 }}><MacBook src="/site/d-chat.webp" w={880} ratio={1.6} alt={t('v2.home.deskAlt')} /></div>
            <div style={{ position: 'absolute', left: 878, top: 288, filter: 'drop-shadow(-20px 28px 34px rgba(0,0,0,0.6))' }}><SitePhone src="/site/m-home.webp" w={196} /></div>
          </Fit>
          <p className="lead lead--18" style={{ maxWidth: 640 }}>{t('home.s5Sub')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Link to="/download" className="btn-line"><span>{t('v2.home.deskCta')}</span><Arrow /></Link>
            <Link to="/pricing" className="link-arrow" style={{ padding: '13px 10px', fontSize: 15 }}><span>{t('home.s5Pricing')}</span><Arrow /></Link>
          </div>
          <p style={{ fontSize: 14, color: 'var(--muted)' }}>{t('home.s5Note')}</p>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
