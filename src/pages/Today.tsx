import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_NEWS } from '../demo'
import { tx } from '../i18n'
import { fmt, readiness, remainingDaily, tradesOf } from '../stats'
import { useStore } from '../store'

const SCORE_KEYS = ['focus', 'discipline', 'calm', 'confidence', 'patience', 'control']
const CHECKS = ['news', 'levels', 'limit', 'sleep']

function sessionNow(): string[] {
  const h = new Date().getUTCHours()
  const open: string[] = []
  if (h >= 0 && h < 9) open.push('asia')
  if (h >= 7 && h < 16) open.push('london')
  if (h >= 12 && h < 22) open.push('ny')
  if (h >= 12 && h < 16) open.push('overlap')
  return open
}

export function Today() {
  const { state, patch } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const today = '2026-12-29'
  const existing = state.prep.find((p) => p.date === today)
  const [scores, setScores] = useState(existing?.scores ?? { focus: 6, discipline: 6, calm: 6, confidence: 6, patience: 6, control: 6 })
  const [checks, setChecks] = useState(existing?.checks ?? { news: false, levels: false, limit: false, sleep: false })
  const [bias, setBias] = useState(existing?.bias ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [saved, setSaved] = useState(false)
  const live = tradesOf(state.trades, 'live')
  const prop = state.accounts.find((a) => a.kind === 'prop') ?? state.accounts[0]
  const left = remainingDaily(prop, state.trades, today)
  const open = useMemo(() => sessionNow(), [])

  return (
    <div className="page-stage">
      <div className="page-hero">
        <div>
          <div className="page-kicker">{t('navDay')}</div>
          <h1>{t('today')}</h1>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
      </div>
      <div className="metrics">
        <div className="metric">{t('readiness')}<b>{readiness(scores)}%</b></div>
        <div className="metric">{t('remainingDaily')}<b className={left < prop.dailyLossLimit * 0.3 ? 'bad' : 'good'}>{fmt(left, 0)}</b></div>
        <div className="metric">{t('metricsR')}<b>{fmt(live.filter((x) => x.closedAt.startsWith(today)).reduce((s, x) => s + x.r, 0))}</b></div>
        <div className="metric">{t('sessionsOpen')}<b>{open.map((s) => t(s)).join(', ') || '—'}</b></div>
      </div>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <section className="card today-ready">
          <div className="ready-orb"><b>{readiness(scores)}%</b></div>
          <h3>{t('readiness')}</h3>
          {SCORE_KEYS.map((key) => (
            <label key={key} className="stack">
              {t(key)} · {scores[key]}
              <input className="range" type="range" min={1} max={10} value={scores[key]} onChange={(e) => setScores({ ...scores, [key]: Number(e.target.value) })} />
            </label>
          ))}
          <h3>{t('checklist')}</h3>
          <div className="checks">
            {CHECKS.map((key) => (
              <label key={key}>
                <input type="checkbox" checked={!!checks[key]} onChange={(e) => setChecks({ ...checks, [key]: e.target.checked })} /> {t(`check${key[0].toUpperCase()}${key.slice(1)}`)}
              </label>
            ))}
          </div>
          <label className="stack">{t('bias')}<textarea value={bias} onChange={(e) => setBias(e.target.value)} /></label>
          <label className="stack">{t('notes')}<textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
          <button
            className="btn"
            type="button"
            onClick={() => {
              const next = state.prep.filter((p) => p.date !== today)
              patch({ prep: [...next, { date: today, scores, checks, bias, notes }] })
              setSaved(true)
            }}
          >
            {t('save')}
          </button>
          {saved ? <p className="flash">{t('prepSaved')}</p> : null}
        </section>
        <section className="card today-news">
          <h3>{t('news')}</h3>
          <div className="session-row">
            {open.map((s) => <span className="session-pill" key={s}>{t(s)}</span>)}
          </div>
          <table>
            <tbody>
              {DEMO_NEWS.map((n) => (
                <tr key={n.time}><td>{n.time}</td><td>{n.title}</td><td>{t(n.impact)}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="toolbar" style={{ marginTop: 16 }}>
            <Link className="btn" to="/app/chart">{t('chart')}</Link>
            <Link className="btn secondary" to="/app/log">{t('quickLog')}</Link>
            <Link className="btn secondary" to="/app/review">{t('review')}</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
