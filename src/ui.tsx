import { NavLink } from 'react-router-dom'
import { tx } from './i18n'
import { useStore } from './store'
import type { Lang } from './types'

export function Mark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#f3eee4" />
      <path d="M13 41c9-20 29-20 38 0" fill="none" stroke="#1c1915" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="32" cy="27" r="3.5" fill="#9a4f2a" />
    </svg>
  )
}

export function LangSwitch() {
  const { state, setLang } = useStore()
  const langs: Lang[] = ['ru', 'uk', 'en']
  return (
    <div className="lang">
      {langs.map((lang) => (
        <button key={lang} className={state.lang === lang ? 'on' : ''} onClick={() => setLang(lang)} type="button">
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export function SiteHeader() {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  return (
    <header className="wrap site-header">
      <NavLink to="/" className="brand">
        <Mark />
        {t('brand')}
      </NavLink>
      <nav className="nav">
        <NavLink to="/#product">{t('navProduct')}</NavLink>
        <NavLink to="/demo">{t('navDemo')}</NavLink>
        <NavLink to="/pricing">{t('navPricing')}</NavLink>
        <NavLink to="/roast">{t('navRoast')}</NavLink>
        <NavLink to="/legal">{t('navLegal')}</NavLink>
      </nav>
      <LangSwitch />
    </header>
  )
}

export function SiteFooter() {
  const { state } = useStore()
  return (
    <footer className="wrap site-footer disclaimer">
      <span>{tx(state.lang, 'footerCopy')}</span>
      <span>{tx(state.lang, 'notAdvice')}</span>
    </footer>
  )
}

export function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 100
    const y = 92 - ((v - min) / span) * 80
    return `${x},${y}`
  })
  const line = pts.join(' ')
  const area = `0,100 ${line} 100,100`
  return (
    <svg className="eq" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon fill="rgba(154, 79, 42, 0.12)" points={area} />
      <polyline fill="none" stroke="#9a4f2a" strokeWidth="1.8" points={line} />
    </svg>
  )
}
