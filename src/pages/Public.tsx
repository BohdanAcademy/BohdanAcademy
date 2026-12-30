import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DEMO_ACCOUNTS, buildDemoState } from '../demo'
import { tx } from '../i18n'
import { introPending, SiteIntro } from '../intro'
import { avgR, equityCurve, fmt, maxDrawdownR, pct, profitFactor, roastText, sumPnl, sumR, tradesOf, winrate } from '../stats'
import { useStore } from '../store'
import { OrbitArt, SiteFooter, SiteHeader, Spark } from '../ui'
import { Icon } from '../icons'

export function Landing() {
  const { state, enterDemo } = useStore()
  const nav = useNavigate()
  const t = (k: string) => tx(state.lang, k)
  const [intro, setIntro] = useState(() => introPending())
  return (
    <>
      {intro ? <SiteIntro onDone={() => setIntro(false)} /> : null}
      <SiteHeader />
      <main className="wrap">
        <section className="hero">
          <div>
            <div className="kicker">{t('tag')}</div>
            <h1>{t('heroTitle')}</h1>
            <p>{t('heroLead')}</p>
            <div className="toolbar">
              <button
                className="btn"
                type="button"
                onClick={() => {
                  enterDemo()
                  nav('/app')
                }}
              >
                {t('openDemo')}
              </button>
              <Link className="btn secondary" to="/app">
                {t('startJournal')}
              </Link>
            </div>
            <p className="disclaimer">{t('notAdvice')}</p>
          </div>
          <OrbitArt>
            <div className="hero-glass">
              <div className="kicker">{t('loopTitle')}</div>
              <div className="timeline">
                <article><b>01</b><p>{t('loop1')}</p></article>
                <article><b>02</b><p>{t('loop2')}</p></article>
                <article><b>03</b><p>{t('loop3')}</p></article>
              </div>
            </div>
          </OrbitArt>
        </section>
        <section className="section" id="product">
          <div className="kicker">{t('navProduct')}</div>
          <h2>{t('offerTitle')}</h2>
          <p>{t('offerLead')}</p>
          <div className="grid-3">
            <article className="card"><div className="card-icon"><Icon name="today" /></div><div className="kicker">01</div><h3>{t('today')}</h3><p>{t('loop1')}</p></article>
            <article className="card"><div className="card-icon"><Icon name="chart" /></div><div className="kicker">02</div><h3>{t('chart')}</h3><p>{t('saveFromChart')}</p></article>
            <article className="card"><div className="card-icon"><Icon name="analytics" /></div><div className="kicker">03</div><h3>{t('analytics')}</h3><p>{t('costR')}</p></article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}

export function Pricing() {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [open, setOpen] = useState(false)
  return (
    <>
      <SiteHeader />
      <main className="wrap section">
        <h1>{t('pricingTitle')}</h1>
        <p>{t('sameLimits')}</p>
        <div className="grid-2">
          <article className="card">
            <div className="kicker">{t('freeName')}</div>
            <h2>{t('freePrice')}</h2>
            <p>{t('freeItems')}</p>
          </article>
          <article className="card">
            <div className="kicker">{t('plusName')}</div>
            <h2>{t('plusPrice')}</h2>
            <p>{t('plusYear')}</p>
            <p>{t('plusItems')}</p>
            <p>{t('plusNote')}</p>
            <button className="btn secondary" type="button" onClick={() => setOpen(true)}>{t('choosePlan')}</button>
            {open ? <p>{t('plusDemo')}</p> : null}
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

export function Roast() {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [wr, setWr] = useState(48)
  const [mean, setMean] = useState(0.18)
  const [n, setN] = useState(36)
  const [dd, setDd] = useState(-6.4)
  const [out, setOut] = useState('')
  return (
    <>
      <SiteHeader />
      <main className="wrap section">
        <h1>{t('roastTitle')}</h1>
        <p>{t('roastLead')}</p>
        <div className="form card">
          <label>{t('winrate')}<input type="number" value={wr} onChange={(e) => setWr(Number(e.target.value))} /></label>
          <label>{t('avgR')}<input type="number" step="0.01" value={mean} onChange={(e) => setMean(Number(e.target.value))} /></label>
          <label>{t('tradesN')}<input type="number" value={n} onChange={(e) => setN(Number(e.target.value))} /></label>
          <label>{t('maxDd')}<input type="number" step="0.1" value={dd} onChange={(e) => setDd(Number(e.target.value))} /></label>
          <button className="btn" type="button" onClick={() => setOut(roastText(state.lang, wr, mean, n, dd))}>{t('runRoast')}</button>
        </div>
        {out ? <article className="card" style={{ marginTop: 16 }}><p>{out}</p></article> : null}
      </main>
      <SiteFooter />
    </>
  )
}

export function Legal() {
  const { state } = useStore()
  return (
    <>
      <SiteHeader />
      <main className="wrap section">
        <h1>{tx(state.lang, 'disclaimerTitle')}</h1>
        <p>{tx(state.lang, 'legalBody')}</p>
        <p>Vector icons: Heroicons (MIT), Tabler Icons (MIT). Original orbit art is drawn for Smena. Background footage is a freely licensed night hypercar clip, stored locally. Sources and licenses are listed in ASSETS.md.</p>
      </main>
      <SiteFooter />
    </>
  )
}

export function PublicProfile() {
  const { handle } = useParams()
  const { state } = useStore()
  const demo = useMemo(() => buildDemoState(state.lang), [state.lang])
  const live = tradesOf(demo.trades, 'live')
  const known = handle === demo.handle || handle === state.handle
  const trades = known && handle === state.handle && !state.demo ? tradesOf(state.trades, 'live') : live
  const name = handle === state.handle && state.name ? state.name : demo.name
  return (
    <>
      <SiteHeader />
      <main className="wrap section">
        <div className="profile-hero">
          <div className="avatar">{name.slice(0, 1)}</div>
          <div>
            <div className="kicker">{tx(state.lang, 'publicProfile')}</div>
            <h1>{name}</h1>
            <p>@{handle} · {tx(state.lang, 'sampleNote')}</p>
          </div>
        </div>
        <div className="metrics" style={{ marginTop: 18 }}>
          <div className="metric">{tx(state.lang, 'winrate')}<b>{pct(winrate(trades))}</b></div>
          <div className="metric">{tx(state.lang, 'netR')}<b>{fmt(sumR(trades))}</b></div>
          <div className="metric">{tx(state.lang, 'profitFactor')}<b>{fmt(profitFactor(trades))}</b></div>
          <div className="metric">{tx(state.lang, 'drawdown')}<b>{fmt(maxDrawdownR(trades))}</b></div>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          <Spark values={equityCurve(trades)} />
          <p>{tx(state.lang, 'payouts')}: {DEMO_ACCOUNTS[2].payouts.map((p) => `${p.date} · ${p.amount} €`).join(' · ')}</p>
          <p>{tx(state.lang, 'netPnl')}: {fmt(sumPnl(trades))} · {tx(state.lang, 'avgR')}: {fmt(avgR(trades))}</p>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
