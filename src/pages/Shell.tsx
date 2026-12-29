import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { tx } from '../i18n'
import { useStore } from '../store'
import { LangSwitch, Mark } from '../ui'
import { useEffect, useState } from 'react'

const LINKS = [
  ['/app', 'today'],
  ['/app/journal', 'journal'],
  ['/app/chart', 'chart'],
  ['/app/analytics', 'analytics'],
  ['/app/accounts', 'accounts'],
  ['/app/backtest', 'backtest'],
  ['/app/market', 'market'],
  ['/app/calc', 'calc'],
  ['/app/import', 'import'],
  ['/app/log', 'quickLog'],
  ['/app/playbook', 'playbook'],
  ['/app/review', 'review'],
  ['/app/profile', 'profile'],
] as const

export function Shell() {
  const { state, patch, resetDemo } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const nav = useNavigate()
  const [name, setName] = useState(state.name)
  const [handle, setHandle] = useState(state.handle)

  useEffect(() => {
    document.documentElement.lang = state.lang
  }, [state.lang])

  return (
    <div className="app">
      <aside className="side">
        <NavLink to="/" className="brand" style={{ marginBottom: 16 }}>
          <Mark />
          {t('brand')}
        </NavLink>
        {LINKS.map(([to, key]) => (
          <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => (isActive ? 'active' : '')}>
            {t(key)}
          </NavLink>
        ))}
        <div style={{ marginTop: 16 }}>
          <LangSwitch />
        </div>
      </aside>
      <div className="main">
        {state.demo ? (
          <div className="banner">
            <span>{t('demoBanner')}</span>
            <button className="ghost" type="button" onClick={resetDemo}>{t('resetDemo')}</button>
          </div>
        ) : null}
        {!state.onboarded ? (
          <div className="card" style={{ marginBottom: 16 }}>
            <h2>{t('onboardingTitle')}</h2>
            <p>{t('onboardingLead')}</p>
            <div className="form">
              <label>{t('name')}<input value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label>{t('handle')}<input value={handle} onChange={(e) => setHandle(e.target.value)} /></label>
            </div>
            <button
              className="btn"
              type="button"
              onClick={() => {
                patch({ name: name || 'Trader', handle: handle || 'trader', onboarded: true })
                nav('/app')
              }}
            >
              {t('continue')}
            </button>
          </div>
        ) : null}
        <Outlet />
        <p className="disclaimer">{t('notAdvice')}</p>
      </div>
    </div>
  )
}
