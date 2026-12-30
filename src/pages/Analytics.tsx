import { tx } from '../i18n'
import {
  afterOutcome,
  avgR,
  equityCurve,
  fmt,
  groupAvg,
  maxDrawdownR,
  pct,
  profitFactor,
  ruleCost,
  sumPnl,
  sumR,
  tradesOf,
  winrate,
} from '../stats'
import { useStore } from '../store'
import type { Book } from '../types'
import { Spark } from '../ui'

export function Analytics({ book }: { book: Book }) {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const trades = tradesOf(state.trades, book)
  const after = afterOutcome(trades)
  const slices = [
    [t('bySession'), groupAvg(trades, (x) => t(x.session))],
    [t('bySymbol'), groupAvg(trades, (x) => x.symbol)],
    [t('bySetup'), groupAvg(trades, (x) => x.setup)],
  ] as const

  return (
    <div className="page-stage">
      <div className="page-hero">
        <div>
          <div className="page-kicker">{t('navRead')}</div>
          <h1>{t('analytics')}</h1>
          <p className="page-lead">{book === 'live' ? t('liveBook') : t('btBook')}</p>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
      </div>
      <div className="metrics metrics-glow">
        <div className="metric">{t('winrate')}<b>{pct(winrate(trades))}</b></div>
        <div className="metric">{t('expectancy')}<b>{fmt(avgR(trades))}</b></div>
        <div className="metric">{t('profitFactor')}<b>{fmt(profitFactor(trades))}</b></div>
        <div className="metric">{t('drawdown')}<b className="bad">{fmt(maxDrawdownR(trades))}</b></div>
        <div className="metric">{t('netR')}<b>{fmt(sumR(trades))}</b></div>
        <div className="metric">{t('netPnl')}<b>{fmt(sumPnl(trades))}</b></div>
        <div className="metric">{t('costR')}<b className="bad">{fmt(ruleCost(trades))}</b></div>
        <div className="metric">{t('tradesN')}<b>{trades.length}</b></div>
      </div>
      <div className="card equity-stage" style={{ marginTop: 16 }}>
        <h3>{t('equity')}</h3>
        <Spark values={equityCurve(trades)} />
      </div>
      <div className="grid-3" style={{ marginTop: 16 }}>
        {slices.map(([title, rows]) => (
          <section className="card" key={title}>
            <h3>{title}</h3>
            <table>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key}><td>{r.key}</td><td>{r.n}</td><td className={r.r >= 0 ? 'good' : 'bad'}>{fmt(r.r)}</td><td>{pct(r.wr)}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <section className="card">
          <h3>{t('psychology')}</h3>
          <p>{t('afterWin')}: {fmt(avgR(after.afterWin))} R · {pct(winrate(after.afterWin))}</p>
          <p>{t('afterLoss')}: {fmt(avgR(after.afterLoss))} R · {pct(winrate(after.afterLoss))}</p>
          <p>{t('emotion')}: {groupAvg(trades, (x) => t(x.emotion)).map((g) => `${g.key} ${fmt(g.r)}R`).join(' · ')}</p>
        </section>
        <section className="card">
          <h3>{t('playbook')}</h3>
          <p>{t('broken')}: {trades.filter((x) => x.rulesBroken.length).length}</p>
          <p>{t('costR')}: {fmt(ruleCost(trades))}</p>
        </section>
      </div>
    </div>
  )
}
