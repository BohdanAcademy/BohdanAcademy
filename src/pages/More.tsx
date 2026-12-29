import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_COT, DEMO_MACRO, DEMO_NEWS } from '../demo'
import { FIRMS } from '../firms'
import { tx } from '../i18n'
import { parseQuickLine, parseTradeCsv, rowToTrade } from '../parse'
import { avgR, equityCurve, fmt, maxDrawdownR, pct, profitFactor, rFromPrices, sumPnl, sumR, tradesOf, winrate } from '../stats'
import { useStore } from '../store'
import type { Account, Phase } from '../types'
import { Spark } from '../ui'

export function Accounts() {
  const { state, patch } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const propCount = state.accounts.filter((a) => a.kind === 'prop').length
  const [firmId, setFirmId] = useState(FIRMS[0].id)

  function addProp() {
    if (propCount >= 2) return
    const firm = FIRMS.find((f) => f.id === firmId) ?? FIRMS[0]
    const acc: Account = {
      id: `acc-${Date.now()}`,
      name: firm.name,
      kind: 'prop',
      firm: firm.name,
      phase: 'challenge',
      attempt: 1,
      startBalance: firm.size,
      balance: firm.size,
      dailyLossLimit: firm.size * (firm.dailyLossPct / 100),
      maxDrawdown: firm.size * (firm.maxDdPct / 100),
      profitTarget: firm.size * (firm.targetPct / 100),
      payouts: [],
    }
    patch({ accounts: [...state.accounts, acc] })
  }

  return (
    <div>
      <div className="page-kicker">{t('navDesk')}</div>
      <h1>{t('accounts')}</h1>
      <p>{t('sameLimits')} · 2 prop</p>
      <div className="grid-2">
        {state.accounts.map((a) => {
          const pnl = a.balance - a.startBalance
          const progress = a.profitTarget ? Math.min(100, Math.max(0, (pnl / a.profitTarget) * 100)) : 0
          return (
            <article className="card" key={a.id}>
              <div className="kicker">{a.kind === 'prop' ? t('prop') : t('personal')}</div>
              <h3>{a.name}</h3>
              <p>{t('phase')}: {t(a.phase)} · #{a.attempt}</p>
              <p>{t('balance')}: {fmt(a.balance, 0)}</p>
              <p>{t('dailyLimit')}: {fmt(a.dailyLossLimit, 0)} · {t('maxLimit')}: {fmt(a.maxDrawdown, 0)}</p>
              {a.profitTarget ? <p>{t('target')}: {fmt(a.profitTarget, 0)} · {Math.round(progress)}%</p> : null}
              {a.kind === 'prop' ? <p>pass odds (demo): {Math.max(8, Math.min(82, Math.round(40 + progress / 2 - a.attempt * 6)))}%</p> : null}
              <p>{t('payouts')}: {a.payouts.length ? a.payouts.map((p) => `${p.date} ${p.amount}`).join(', ') : '—'}</p>
              {a.kind === 'prop' ? (
                <select
                  value={a.phase}
                  onChange={(e) =>
                    patch({
                      accounts: state.accounts.map((x) => (x.id === a.id ? { ...x, phase: e.target.value as Phase } : x)),
                    })
                  }
                >
                  <option value="challenge">{t('challenge')}</option>
                  <option value="verification">{t('verification')}</option>
                  <option value="funded">{t('funded')}</option>
                </select>
              ) : null}
            </article>
          )
        })}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3>{t('addAccount')}</h3>
        <select value={firmId} onChange={(e) => setFirmId(e.target.value)}>
          {FIRMS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <button className="btn" type="button" onClick={addProp} disabled={propCount >= 2} style={{ marginLeft: 8 }}>
          {t('addAccount')}
        </button>
      </div>
    </div>
  )
}

export function Calculator() {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [balance, setBalance] = useState(state.accounts[0]?.balance ?? 10000)
  const [risk, setRisk] = useState(1)
  const [entry, setEntry] = useState(1.0842)
  const [stop, setStop] = useState(1.081)
  const [pip, setPip] = useState(10)
  const dist = Math.abs(entry - stop)
  const pips = dist >= 1 ? dist : dist / 0.0001
  const money = balance * (risk / 100)
  const lots = pips && pip ? money / (pips * pip) : 0
  return (
    <div>
      <div className="page-kicker">{t('navDesk')}</div>
      <h1>{t('calc')}</h1>
      <div className="form card">
        <label>{t('balance')}<input type="number" value={balance} onChange={(e) => setBalance(Number(e.target.value))} /></label>
        <label>{t('riskPct')}<input type="number" value={risk} onChange={(e) => setRisk(Number(e.target.value))} /></label>
        <label>{t('entry')}<input type="number" step="any" value={entry} onChange={(e) => setEntry(Number(e.target.value))} /></label>
        <label>{t('stop')}<input type="number" step="any" value={stop} onChange={(e) => setStop(Number(e.target.value))} /></label>
        <label>{t('pipValue')}<input type="number" value={pip} onChange={(e) => setPip(Number(e.target.value))} /></label>
      </div>
      <div className="metrics" style={{ marginTop: 16 }}>
        <div className="metric">{t('moneyRisk')}<b>{fmt(money)}</b></div>
        <div className="metric">{t('lots')}<b>{fmt(lots, 3)}</b></div>
        <div className="metric">pips<b>{fmt(pips, 1)}</b></div>
      </div>
    </div>
  )
}

export function ImportPage() {
  const { state, patch } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [tz, setTz] = useState(2)
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)
  const rows = useMemo(() => parseTradeCsv(text, tz), [text, tz])
  return (
    <div>
      <div className="page-kicker">{t('navWork')}</div>
      <h1>{t('import')}</h1>
      <p>{t('importLead')}</p>
      <div className="toolbar">
        <a className="btn secondary" href="/sample-mt5.csv" download>{t('sampleFile')}</a>
        <label>{t('tz')}<input type="number" value={tz} onChange={(e) => setTz(Number(e.target.value))} /></label>
      </div>
      <input
        type="file"
        accept=".csv,text/csv"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (file) setText(await file.text())
        }}
      />
      <textarea className="span-4" style={{ width: '100%', marginTop: 10 }} value={text} onChange={(e) => setText(e.target.value)} />
      <h3>{t('preview')} · {rows.length}</h3>
      <table>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.symbol}-${i}`}><td>{r.symbol}</td><td>{r.side}</td><td>{r.entry}</td><td>{r.exit}</td><td>{r.pnl}</td></tr>
          ))}
        </tbody>
      </table>
      <button
        className="btn"
        type="button"
        onClick={() => {
          const accountId = state.accounts[0]?.id ?? 'acc-personal'
          const trades = rows.map((r) => rowToTrade(r, accountId, 'live', 'mt5'))
          patch({ trades: [...trades, ...state.trades] })
          setText('')
          setDone(true)
        }}
      >
        {t('confirmImport')}
      </button>
      {done ? <p className="flash">{t('imported')}</p> : null}
    </div>
  )
}

export function QuickLog() {
  const { state, addTrade } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [line, setLine] = useState('EURUSD long 1.0842 sl 1.0810 tp 1.0905 london sweep')
  const [log, setLog] = useState<string[]>([t('quickLead')])
  return (
    <div>
      <div className="page-kicker">{t('navWork')}</div>
      <h1>{t('quickLog')}</h1>
      <div className="phone">
        {log.map((item, i) => <div key={`${item}-${i}`} className={`bubble ${i % 2 ? 'me' : ''}`}>{item}</div>)}
        <div style={{ marginTop: 'auto' }}>
          <textarea style={{ width: '100%', minHeight: 72 }} value={line} onChange={(e) => setLine(e.target.value)} />
          <button
            className="btn"
            type="button"
            style={{ marginTop: 8 }}
            onClick={() => {
              const parsed = parseQuickLine(line)
              if (!parsed) {
                setLog((x) => [...x, line, t('parseFail')])
                return
              }
              const r = rFromPrices(parsed.side, parsed.entry, parsed.exit, parsed.stop)
              const account = state.accounts[0]
              const riskMoney = Math.max(1, account.balance * 0.01)
              addTrade({
                id: `tg-${Date.now()}`,
                book: 'live',
                accountId: account.id,
                symbol: parsed.symbol,
                side: parsed.side,
                session: parsed.session,
                setup: parsed.setup,
                entry: parsed.entry,
                exit: parsed.exit,
                stop: parsed.stop,
                size: 0.4,
                riskMoney,
                pnl: Number((r * riskMoney).toFixed(2)),
                r: Number(r.toFixed(2)),
                emotion: 'focus',
                notes: line,
                rulesBroken: [],
                openedAt: new Date().toISOString().slice(0, 19),
                closedAt: new Date().toISOString().slice(0, 19),
                source: 'telegram',
              })
              setLog((x) => [...x, line, `${t('tradeSaved')}: ${parsed.symbol} ${fmt(r)}R`])
            }}
          >
            {t('send')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Playbook() {
  const { state, patch } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [text, setText] = useState('')
  const live = tradesOf(state.trades, 'live')
  return (
    <div>
      <div className="page-kicker">{t('navRead')}</div>
      <h1>{t('playbook')}</h1>
      <div className="card">
        {state.rules.map((rule) => {
          const hits = live.filter((tr) => tr.rulesBroken.includes(rule.id))
          return (
            <div key={rule.id} className="bubble">
              {rule.text} · {t('broken')}: {hits.length} · {fmt(hits.reduce((s, x) => s + x.r, 0))} R
            </div>
          )
        })}
        <div className="toolbar">
          <input value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn" type="button" onClick={() => { if (text.trim()) { patch({ rules: [...state.rules, { id: `r-${Date.now()}`, text }] }); setText('') } }}>{t('save')}</button>
        </div>
      </div>
    </div>
  )
}

export function ReviewPage() {
  const { state, patch } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const today = '2026-12-29'
  const existing = state.reviews.find((r) => r.date === today)
  const [mood, setMood] = useState(existing?.mood ?? '')
  const [lesson, setLesson] = useState(existing?.lesson ?? '')
  const [followed, setFollowed] = useState(existing?.followedPlan ?? true)
  const dayTrades = state.trades.filter((tr) => tr.book === 'live' && tr.closedAt.startsWith('2026-12'))
  return (
    <div>
      <div className="page-kicker">{t('navDay')}</div>
      <h1>{t('eveningTitle')}</h1>
      <div className="card">
        <p>{t('tradesN')}: {dayTrades.length} · {fmt(sumR(dayTrades))} R</p>
        <label className="stack">{t('emotion')}<input value={mood} onChange={(e) => setMood(e.target.value)} /></label>
        <label className="stack">{t('lesson')}<textarea value={lesson} onChange={(e) => setLesson(e.target.value)} /></label>
        <label><input type="checkbox" checked={followed} onChange={(e) => setFollowed(e.target.checked)} /> {t('followedPlan')}</label>
        <div>
          <button
            className="btn"
            type="button"
            onClick={() => patch({ reviews: [...state.reviews.filter((r) => r.date !== today), { date: today, mood, lesson, followedPlan: followed }] })}
          >
            {t('save')}
          </button>
        </div>
      </div>
    </div>
  )
}

export function Market() {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  return (
    <div>
      <div className="page-kicker">{t('navRead')}</div>
      <h1>{t('market')}</h1>
      <p>{t('sampleNote')}</p>
      <div className="grid-2">
        <section className="card">
          <h3>{t('cot')}</h3>
          <table>
            <tbody>
              {DEMO_COT.map((r) => (
                <tr key={r.market}><td>{r.market}</td><td>{r.net}</td><td className={r.change >= 0 ? 'good' : 'bad'}>{r.change}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card">
          <h3>{t('macro')}</h3>
          {DEMO_MACRO.map((m) => <p key={m.label}>{m.label}: <b style={{ color: 'var(--text)' }}>{m.value}</b></p>)}
          <h3>{t('news')}</h3>
          {DEMO_NEWS.map((n) => <p key={n.time}>{n.time} · {n.title} · {t(n.impact)}</p>)}
        </section>
      </div>
    </div>
  )
}

export function Profile() {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const live = tradesOf(state.trades, 'live')

  function draw(): string | null {
    const canvas = canvasRef.current
    if (!canvas) return null
    canvas.width = 1200
    canvas.height = 630
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.fillStyle = '#07060c'
    ctx.fillRect(0, 0, 1200, 630)
    ctx.fillStyle = '#7048f8'
    ctx.fillRect(0, 0, 16, 630)
    ctx.fillStyle = '#f3f6fb'
    ctx.font = '48px Outfit, sans-serif'
    ctx.fillText(state.name || 'Smena', 64, 100)
    ctx.font = '28px Manrope, sans-serif'
    ctx.fillStyle = '#8d96a8'
    ctx.fillText(`@${state.handle} · ${t('liveBook')}`, 64, 150)
    ctx.fillStyle = '#f3f6fb'
    ctx.font = '36px Manrope, sans-serif'
    ctx.fillText(`${t('winrate')} ${pct(winrate(live))}`, 64, 240)
    ctx.fillText(`${t('netR')} ${fmt(sumR(live))}`, 64, 300)
    ctx.fillText(`PF ${fmt(profitFactor(live))}`, 64, 360)
    ctx.fillText(`DD ${fmt(maxDrawdownR(live))} R`, 64, 420)
    ctx.fillStyle = '#8d96a8'
    ctx.font = '22px Manrope, sans-serif'
    ctx.fillText(t('notAdvice'), 64, 560)
    const curve = equityCurve(live)
    if (curve.length > 1) {
      const min = Math.min(...curve)
      const max = Math.max(...curve)
      const span = max - min || 1
      ctx.strokeStyle = '#b9a6ff'
      ctx.lineWidth = 4
      ctx.beginPath()
      curve.forEach((v, i) => {
        const x = 640 + (i / (curve.length - 1)) * 500
        const y = 480 - ((v - min) / span) * 280
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()
    }
    return canvas.toDataURL('image/png')
  }

  function download(kind: 'json' | 'csv') {
    const blob = kind === 'json'
      ? new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
      : new Blob(
          [
            ['id,book,symbol,side,r,pnl,session,setup,account']
              .concat(state.trades.map((tr) => [tr.id, tr.book, tr.symbol, tr.side, tr.r, tr.pnl, tr.session, tr.setup, tr.accountId].join(',')))
              .join('\n'),
          ],
          { type: 'text/csv' },
        )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = kind === 'json' ? 'smena-journal.json' : 'smena-trades.csv'
    a.click()
  }

  return (
    <div>
      <div className="page-kicker">{t('navDesk')}</div>
      <h1>{t('profile')}</h1>
      <div className="profile-hero">
        <div className="avatar">{(state.name || 'S').slice(0, 1)}</div>
        <div>
          <h2>{state.name || 'Trader'}</h2>
          <p>@{state.handle}</p>
        </div>
      </div>
      <div className="metrics" style={{ margin: '16px 0' }}>
        <div className="metric">{t('winrate')}<b>{pct(winrate(live))}</b></div>
        <div className="metric">{t('avgR')}<b>{fmt(avgR(live))}</b></div>
        <div className="metric">{t('netPnl')}<b>{fmt(sumPnl(live))}</b></div>
      </div>
      <div className="card">
        <Spark values={equityCurve(live)} />
      </div>
      <div className="toolbar" style={{ marginTop: 16 }}>
        <button
          className="btn"
          type="button"
          onClick={() => {
            const url = draw()
            if (!url) return
            const a = document.createElement('a')
            a.href = url
            a.download = 'smena-card.png'
            a.click()
          }}
        >
          {t('downloadPng')}
        </button>
        <button className="btn secondary" type="button" onClick={() => download('json')}>{t('exportJson')}</button>
        <button className="btn secondary" type="button" onClick={() => download('csv')}>{t('exportCsv')}</button>
        <Link className="btn secondary" to={`/u/${state.handle}`}>{t('publicProfile')}</Link>
      </div>
      <canvas ref={canvasRef} className="hidden-canvas" />
    </div>
  )
}
