import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { tx } from './i18n'
import { useStore } from './store'
import type { Lang } from './types'

export function Mark() {
  return <img src="/vectors/original/shift-mark.svg" alt="" width={30} height={30} />
}

export function OrbitArt({ children }: { children?: ReactNode }) {
  return (
    <div className="orbit-stage">
      <svg className="orbit-art" viewBox="0 0 640 640" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b9a6ff" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#7048f8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#7048f8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="core" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#f4f0ff" />
            <stop offset="42%" stopColor="#b9a6ff" />
            <stop offset="100%" stopColor="#3b248f" />
          </radialGradient>
          <linearGradient id="ring" x1="80" y1="180" x2="560" y2="460">
            <stop offset="0%" stopColor="#b9a6ff" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7048f8" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <circle cx="340" cy="320" r="250" fill="url(#glow)" />
        <g className="ring-spin">
          <ellipse cx="340" cy="320" rx="230" ry="78" stroke="url(#ring)" strokeWidth="10" transform="rotate(-18 340 320)" />
          <circle cx="512" cy="214" r="7" fill="#ffffff" />
        </g>
        <ellipse cx="340" cy="320" rx="168" ry="168" stroke="#b9a6ff" strokeOpacity="0.28" strokeWidth="1.5" />
        <ellipse cx="340" cy="320" rx="214" ry="214" stroke="#7048f8" strokeOpacity="0.22" strokeWidth="1.2" strokeDasharray="4 10" />
        <circle cx="340" cy="320" r="92" fill="url(#core)" />
        <circle cx="312" cy="292" r="22" fill="#ffffff" fillOpacity="0.28" />
        <circle cx="168" cy="392" r="4.5" fill="#b9a6ff" />
        <circle cx="214" cy="168" r="2.4" fill="#ffffff" fillOpacity="0.8" />
        <circle cx="468" cy="468" r="3" fill="#ffffff" fillOpacity="0.7" />
      </svg>
      {children}
    </div>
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
      <polygon fill="rgba(112, 72, 248, 0.28)" points={area} />
      <polyline fill="none" stroke="#b9a6ff" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" points={line} />
    </svg>
  )
}
