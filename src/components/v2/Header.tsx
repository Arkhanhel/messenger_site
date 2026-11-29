import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import i18n, { LANGUAGES } from '../../i18n'
import { Burger, Close, Globe } from './icons'

const NAV = [
  { to: '/new', k: 'new' },
  { to: '/features', k: 'features' },
  { to: '/security', k: 'security' },
  { to: '/download', k: 'download' },
  { to: '/pricing', k: 'pricing' },
] as const

function switchLang(code: string) {
  i18n.changeLanguage(code)
  try { localStorage.setItem('lang', code) } catch { /* storage may be blocked */ }
  document.documentElement.lang = code
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr'
}

export default function Header() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const [lang, setLang] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const cur = LANGUAGES.find(l => l.code === i18n.language) ?? LANGUAGES[0]

  useEffect(() => { setMenu(false); setLang(false) }, [pathname])
  /* Open mobile menu: Escape or a tap outside closes it. */
  const pillRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const off = (e: PointerEvent) => { if (pillRef.current && !pillRef.current.contains(e.target as Node)) setMenu(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [menu])
  useEffect(() => {
    if (!lang) return
    const off = (e: MouseEvent) => { if (langRef.current && !langRef.current.contains(e.target as Node)) setLang(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setLang(false) }
    document.addEventListener('mousedown', off); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc) }
  }, [lang])

  const active = (to: string) => pathname === to || pathname.startsWith(to + '/')

  return (
    <header className="hdr">
      <div ref={pillRef} className={`hdr__pill${menu ? ' is-open' : ''}`} data-glass>
        <nav className="hdr__bar" aria-label="Main">
          <Link to="/" className="hdr__brand" aria-label="Secretly — home">
            <img src="/site/appicon.webp" alt="" width={32} height={32} className="hdr__icon" />
            <span className="hdr__name">Secretly</span>
          </Link>

          <div className="hdr__nav">
            {NAV.map(n => (
              <Link key={n.to} to={n.to} className={`hdr__link${active(n.to) ? ' is-active' : ''}`} aria-current={active(n.to) ? 'page' : undefined}>
                <span>{t(`v2.nav.${n.k}`)}</span>
              </Link>
            ))}
          </div>

          <div className="hdr__right">
            <div className="lang" ref={langRef}>
              <button
                type="button"
                className="hdr__round hdr__lang"
                aria-haspopup="listbox"
                aria-expanded={lang}
                aria-label={`${t('v2.nav.language')}: ${cur.label}`}
                onClick={() => setLang(v => !v)}
              >
                <Globe size={16} /><span className="hdr__lang-code">{cur.code.toUpperCase()}</span>
              </button>
              {lang && (
                <div className="lang__pop" role="listbox" aria-label={t('v2.nav.language')}>
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      type="button"
                      role="option"
                      aria-selected={l.code === cur.code}
                      lang={l.code}
                      className={`lang__opt${l.code === cur.code ? ' is-active' : ''}`}
                      onClick={() => { switchLang(l.code); setLang(false) }}
                    >
                      <span>{l.label}</span><span className="lang__code">{l.code.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Link to="/download" className="hdr__cta"><span>{t('v2.nav.cta')}</span></Link>
            <button
              type="button"
              className="hdr__round hdr__burger"
              aria-label={menu ? t('v2.nav.closeMenu') : t('v2.nav.menu')}
              aria-expanded={menu}
              onClick={() => setMenu(v => !v)}
            >
              {menu ? <Close /> : <Burger />}
            </button>
          </div>
        </nav>

        {menu && (
          <div className="hdr__menu">
            {NAV.map(n => (
              <Link key={n.to} to={n.to} className={`hdr__menu-link${active(n.to) ? ' is-active' : ''}`} onClick={() => setMenu(false)}>
                <span>{t(`v2.nav.${n.k}`)}</span>
              </Link>
            ))}
            <div className="lang-grid" role="group" aria-label={t('v2.nav.language')}>
              {LANGUAGES.map(l => (
                <button key={l.code} type="button" lang={l.code} className={l.code === cur.code ? 'is-active' : ''} aria-pressed={l.code === cur.code} onClick={() => switchLang(l.code)}>
                  {l.code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
