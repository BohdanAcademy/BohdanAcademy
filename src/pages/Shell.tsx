import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { tx } from '../i18n'
import { useStore } from '../store'
import { LangSwitch, Mark } from '../ui'
import { Icon } from '../icons'
import { useEffect, useState } from 'react'

const GROUPS = [
  {
    label: 'navDay',
    links: [
      ['/app', 'today'],
      ['/app/review', 'review'],
    ],
  },
  {
    label: 'navWork',
    links: [
      ['/app/journal', 'journal'],
      ['/app/chart', 'chart'],
      ['/app/log', 'quickLog'],
      ['/app/import', 'import'],
      ['/app/backtest', 'backtest'],
    ],
  },
  {
    label: 'navRead',
    links: [
      ['/app/analytics', 'analytics'],
      ['/app/playbook', 'playbook'],
      ['/app/market', 'market'],
    ],
  },
  {
    label: 'navDesk',
    links: [
      ['/app/accounts', 'accounts'],
      ['/app/calc', 'calc'],
      ['/app/profile', 'profile'],
    ],
  },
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
        <NavLink to="/" className="brand">
          <Mark />
          {t('brand')}
        </NavLink>
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className="nav-label">{t(group.label)}</div>
            {group.links.map(([to, key]) => (
              <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon name={key} />
                {t(key)}
              </NavLink>
            ))}
          </div>
        ))}
        <div style={{ marginTop: 18 }}>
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
        <p className="disclaimer" style={{ marginTop: 28 }}>{t('notAdvice')}</p>
      </div>
    </div>
  )
}
