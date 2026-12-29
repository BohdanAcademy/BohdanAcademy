import { useMemo, useState } from 'react'
import { tx } from '../i18n'
import { fmt, rFromPrices } from '../stats'
import { useStore } from '../store'
import type { Book, Emotion, Session, Side, Source, Trade } from '../types'

const emptyForm = {
  symbol: 'EURUSD',
  side: 'long' as Side,
  session: 'london' as Session,
  setup: 'sweep',
  entry: 1.0842,
  exit: 1.0888,
  stop: 1.081,
  size: 0.4,
  emotion: 'calm' as Emotion,
  notes: '',
  accountId: 'acc-personal',
}

export function Journal({ book }: { book: Book }) {
  const { state, addTrade, removeTrade, patch } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [form, setForm] = useState({ ...emptyForm, accountId: state.accounts[0]?.id ?? 'acc-personal' })
  const [filter, setFilter] = useState('all')
  const [idea, setIdea] = useState({ symbol: 'EURUSD', bias: '', invalidation: '', notes: '' })
  const [saved, setSaved] = useState(false)
  const previewR = form.entry && form.stop && form.exit ? rFromPrices(form.side, form.entry, form.exit, form.stop) : null
  const rows = useMemo(
    () =>
      state.trades
        .filter((tr) => tr.book === book && (filter === 'all' || tr.accountId === filter))
        .slice()
        .sort((a, b) => b.closedAt.localeCompare(a.closedAt)),
    [state.trades, book, filter],
  )

  function save() {
    if (!form.entry || !form.stop || !form.exit) return
    const r = rFromPrices(form.side, form.entry, form.exit, form.stop)
    const account = state.accounts.find((a) => a.id === form.accountId) ?? state.accounts[0]
    const riskMoney = Math.max(1, account.balance * 0.01)
    const trade: Trade = {
      id: `t-${Date.now()}`,
      book,
      accountId: form.accountId,
      symbol: form.symbol.toUpperCase(),
      side: form.side,
      session: form.session,
      setup: form.setup,
      entry: form.entry,
      exit: form.exit,
      stop: form.stop,
      size: form.size,
      riskMoney,
      pnl: Number((r * riskMoney).toFixed(2)),
      r: Number(r.toFixed(2)),
      emotion: form.emotion,
      notes: form.notes,
      rulesBroken: [],
      openedAt: new Date().toISOString().slice(0, 19),
      closedAt: new Date().toISOString().slice(0, 19),
      source: 'manual' as Source,
    }
    addTrade(trade)
    setSaved(true)
  }

  return (
    <div className="page-stage">
      <div className="page-hero">
        <div>
          <div className="page-kicker">{t('navWork')}</div>
          <h1>{book === 'live' ? t('journal') : t('backtest')}</h1>
          <p className="page-lead">{book === 'live' ? t('liveBook') : t('btBook')}</p>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
      </div>
      <div className="ticket-layout">
      <div className="card journal-stage ticket">
        <div className="ticket-head">
          <b>{form.symbol || '—'}</b>
          <span className={`ticket-side ${form.side}`}>{t(form.side)}</span>
          <span>{t(form.session)}</span>
          <span className={previewR == null ? '' : previewR >= 0 ? 'good' : 'bad'}>
            {previewR == null ? 'R —' : `${previewR >= 0 ? '+' : ''}${previewR.toFixed(2)} R`}
          </span>
        </div>
        <div className="form">
          <label>{t('symbol')}<input value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} /></label>
          <label>{t('side')}
            <select value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value as Side })}>
              <option value="long">{t('long')}</option>
              <option value="short">{t('short')}</option>
            </select>
          </label>
          <label>{t('session')}
            <select value={form.session} onChange={(e) => setForm({ ...form, session: e.target.value as Session })}>
              <option value="asia">{t('asia')}</option>
              <option value="london">{t('london')}</option>
              <option value="ny">{t('ny')}</option>
              <option value="overlap">{t('overlap')}</option>
            </select>
          </label>
          <label>{t('setup')}<input value={form.setup} onChange={(e) => setForm({ ...form, setup: e.target.value })} /></label>
          <label>{t('entry')}<input type="number" step="any" value={form.entry} onChange={(e) => setForm({ ...form, entry: Number(e.target.value) })} /></label>
          <label>{t('stop')}<input type="number" step="any" value={form.stop} onChange={(e) => setForm({ ...form, stop: Number(e.target.value) })} /></label>
          <label>{t('exit')}<input type="number" step="any" value={form.exit} onChange={(e) => setForm({ ...form, exit: Number(e.target.value) })} /></label>
          <label>{t('size')}<input type="number" step="any" value={form.size} onChange={(e) => setForm({ ...form, size: Number(e.target.value) })} /></label>
          <label>{t('account')}
            <select value={form.accountId} onChange={(e) => setForm({ ...form, accountId: e.target.value })}>
              {state.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </label>
          <label>{t('emotion')}
            <select value={form.emotion} onChange={(e) => setForm({ ...form, emotion: e.target.value as Emotion })}>
              {(['calm', 'focus', 'fomo', 'revenge', 'tilt', 'fear', 'greed'] as Emotion[]).map((em) => (
                <option key={em} value={em}>{t(em)}</option>
              ))}
            </select>
          </label>
          <label className="span-2">{t('notes')}<input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        </div>
        <button className="btn" type="button" onClick={save} style={{ marginTop: 12 }}>{t('addTrade')}</button>
        {saved ? <p className="flash">{t('tradeSaved')}</p> : null}
      </div>
      <aside className="card ticket-rail">
        <div className="page-kicker">{t('setup')}</div>
        <b>{form.setup || '—'}</b>
        <div className="rail-level"><span>{t('entry')}</span><strong>{form.entry || '—'}</strong></div>
        <div className="rail-level stop"><span>{t('stop')}</span><strong>{form.stop || '—'}</strong></div>
        <div className="rail-level exit"><span>{t('exit')}</span><strong>{form.exit || '—'}</strong></div>
        <div className={`rail-r ${previewR == null ? '' : previewR >= 0 ? 'good' : 'bad'}`}>
          {previewR == null ? 'R —' : `${previewR >= 0 ? '+' : ''}${previewR.toFixed(2)} R`}
        </div>
      </aside>
      </div>
      {book === 'live' ? (
        <div className="card" style={{ marginTop: 16 }}>
          <h3>{t('ideas')}</h3>
          <div className="form">
            <label>{t('symbol')}<input value={idea.symbol} onChange={(e) => setIdea({ ...idea, symbol: e.target.value })} /></label>
            <label className="span-2">{t('bias')}<input value={idea.bias} onChange={(e) => setIdea({ ...idea, bias: e.target.value })} /></label>
            <label>{t('stop')}<input value={idea.invalidation} onChange={(e) => setIdea({ ...idea, invalidation: e.target.value })} /></label>
          </div>
          <button
            className="btn secondary"
            type="button"
            style={{ marginTop: 10 }}
            onClick={() => patch({ ideas: [{ id: `i-${Date.now()}`, ...idea }, ...state.ideas] })}
          >
            {t('addIdea')}
          </button>
          {state.ideas.map((item) => (
            <div key={item.id} className="bubble">
              <b>{item.symbol}</b> · {item.bias} · {item.invalidation}
              <button
                className="ghost"
                type="button"
                onClick={() => setForm({ ...form, symbol: item.symbol, notes: item.bias })}
              >
                {t('toTrade')}
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="toolbar" style={{ marginTop: 16 }}>
        <button className={`chip ${filter === 'all' ? 'on' : ''}`} type="button" onClick={() => setFilter('all')}>{t('filterAll')}</button>
        {state.accounts.map((a) => (
          <button key={a.id} className={`chip ${filter === a.id ? 'on' : ''}`} type="button" onClick={() => setFilter(a.id)}>{a.name}</button>
        ))}
      </div>
      <div className="card table-wrap ledger">
        {!rows.length ? <p>{t('emptyJournal')}</p> : (
          <table>
            <thead>
              <tr>
                <th>{t('date')}</th><th>{t('symbol')}</th><th>{t('side')}</th><th>{t('session')}</th><th>R</th><th>{t('metricsMoney')}</th><th>{t('emotion')}</th><th>{t('source')}</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((tr) => (
                <tr key={tr.id}>
                  <td>{tr.closedAt.slice(0, 10)}</td>
                  <td>{tr.symbol}</td>
                  <td>{t(tr.side)}</td>
                  <td>{t(tr.session)}</td>
                  <td className={tr.r >= 0 ? 'good' : 'bad'}>{fmt(tr.r)}</td>
                  <td>{fmt(tr.pnl)}</td>
                  <td>{t(tr.emotion)}</td>
                  <td>{t(tr.source === 'chart' ? 'fromChart' : tr.source === 'telegram' ? 'telegram' : tr.source === 'mt5' ? 'mt5' : tr.source === 'csv' ? 'csv' : 'manual')}</td>
                  <td><button className="ghost" type="button" onClick={() => removeTrade(tr.id)}>×</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
