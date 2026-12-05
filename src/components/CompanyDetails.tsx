import { useTranslation } from 'react-i18next'

/* Реквизиты компании для «О нас» и «Контакты». Сами реквизиты не
   переводятся: название, номер и адрес пишутся так, как в Регистре
   предприятий Латвии. Переводятся только подписи. */

const EMAILS: Array<{ key: string; email: string }> = [
  { key: 'support',  email: 'support@secretlyapp.com' },
  { key: 'security', email: 'security@secretlyapp.com' },
  { key: 'business', email: 'business@secretlyapp.com' },
  { key: 'legal',    email: 'legal@secretlyapp.com' },
]

const label: React.CSSProperties = {
  fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
  color: 'var(--text-secondary)', marginBottom: 4,
}
const value: React.CSSProperties = { fontSize: 15, lineHeight: 1.6, margin: 0 }

export default function CompanyDetails() {
  const { t } = useTranslation()
  const rows: Array<[string, React.ReactNode]> = [
    [t('companyInfo.entity'), 'SIA Secretly'],
    [t('companyInfo.regNo'), '40203722244'],
    [t('companyInfo.register'), <>{t('companyInfo.registerVal')} (Uzņēmumu reģistrs)</>],
    [t('companyInfo.address'), 'Pāvila Rozīša iela 1–13, Valmiera, Valmieras nov., LV-4201, Latvia'],
    [t('companyInfo.board'), <>Yurii Arkhanhelskyi, Yevhen Zadorozhnyi — {t('companyInfo.boardNote')}</>],
  ]
  return (
    <section className="section" id="company" aria-labelledby="company-title">
      <div className="container">
        <h2 id="company-title" className="reveal">{t('companyInfo.title')}</h2>
        <p className="reveal" style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
          {t('companyInfo.intro')}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48, alignItems: 'start' }}>
          <dl className="reveal" style={{ display: 'grid', gap: 20, margin: 0 }}>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt style={label}>{k}</dt>
                <dd style={{ ...value, marginInlineStart: 0 }}>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="reveal reveal-delay-1">
            <div style={label}>{t('companyInfo.contacts')}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'grid', gap: 14 }}>
              {EMAILS.map(({ key, email }) => (
                <li key={key}>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{t(`companyInfo.${key}`)}</div>
                  <a href={`mailto:${email}`} style={{ ...value, fontWeight: 500 }}>{email}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
