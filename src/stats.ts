import type { Account, Book, Trade } from './types'

export function tradesOf(trades: Trade[], book: Book, accountId?: string): Trade[] {
  return trades
    .filter((t) => t.book === book && (!accountId || t.accountId === accountId))
    .slice()
    .sort((a, b) => a.closedAt.localeCompare(b.closedAt))
}

export function winrate(trades: Trade[]): number {
  if (!trades.length) return 0
  return trades.filter((t) => t.r > 0).length / trades.length
}

export function sumR(trades: Trade[]): number {
  return trades.reduce((s, t) => s + t.r, 0)
}

export function sumPnl(trades: Trade[]): number {
  return trades.reduce((s, t) => s + t.pnl, 0)
}

export function avgR(trades: Trade[]): number {
  if (!trades.length) return 0
  return sumR(trades) / trades.length
}

export function profitFactor(trades: Trade[]): number {
  const gain = trades.filter((t) => t.pnl > 0).reduce((s, t) => s + t.pnl, 0)
  const loss = Math.abs(trades.filter((t) => t.pnl < 0).reduce((s, t) => s + t.pnl, 0))
  if (!loss) return gain ? 99 : 0
  return gain / loss
}

export function equityCurve(trades: Trade[], start = 0): number[] {
  const curve = [start]
  let eq = start
  for (const t of trades) {
    eq += t.r
    curve.push(eq)
  }
  return curve
}

export function maxDrawdownR(trades: Trade[]): number {
  let peak = 0
  let eq = 0
  let dd = 0
  for (const t of trades) {
    eq += t.r
    peak = Math.max(peak, eq)
    dd = Math.min(dd, eq - peak)
  }
  return dd
}

export function groupAvg(trades: Trade[], key: (t: Trade) => string): { key: string; n: number; r: number; wr: number }[] {
  const map = new Map<string, Trade[]>()
  for (const t of trades) {
    const k = key(t)
    const list = map.get(k) ?? []
    list.push(t)
    map.set(k, list)
  }
  return [...map.entries()]
    .map(([k, list]) => ({ key: k, n: list.length, r: sumR(list), wr: winrate(list) }))
    .sort((a, b) => a.r - b.r)
}

export function afterOutcome(trades: Trade[]): { afterWin: Trade[]; afterLoss: Trade[] } {
  const afterWin: Trade[] = []
  const afterLoss: Trade[] = []
  for (let i = 1; i < trades.length; i += 1) {
    if (trades[i - 1].r > 0) afterWin.push(trades[i])
    if (trades[i - 1].r < 0) afterLoss.push(trades[i])
  }
  return { afterWin, afterLoss }
}

export function ruleCost(trades: Trade[]): number {
  return sumR(trades.filter((t) => t.rulesBroken.length > 0))
}

export function dayPnl(trades: Trade[], date: string, accountId: string): number {
  return trades
    .filter((t) => t.book === 'live' && t.accountId === accountId && t.closedAt.startsWith(date))
    .reduce((s, t) => s + t.pnl, 0)
}

export function remainingDaily(account: Account, trades: Trade[], date: string): number {
  const used = Math.min(0, dayPnl(trades, date, account.id))
  return account.dailyLossLimit + used
}

export function readiness(scores: Record<string, number>): number {
  const vals = Object.values(scores)
  if (!vals.length) return 0
  return Math.round((vals.reduce((s, n) => s + n, 0) / vals.length) * 10)
}

export function rFromPrices(side: Trade['side'], entry: number, exit: number, stop: number): number {
  const risk = Math.abs(entry - stop)
  if (!risk) return 0
  const move = side === 'long' ? exit - entry : entry - exit
  return move / risk
}

export function fmt(n: number, d = 2): string {
  return n.toLocaleString('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: d })
}

export function pct(n: number): string {
  return `${Math.round(n * 100)}%`
}

export function roastText(lang: 'ru' | 'uk' | 'en', wr: number, meanR: number, n: number, dd: number): string {
  const bits: string[] = []
  if (n < 20) {
    bits.push(
      lang === 'en'
        ? 'The sample is still thin: under 20 trades, one week can flip the picture.'
        : lang === 'uk'
          ? 'Вибірка ще тонка: менше 20 угод, один тиждень може перевернути картину.'
          : 'Выборка ещё тонкая: меньше 20 сделок, одна неделя может перевернуть картину.',
    )
  }
  if (wr < 40 && meanR < 0.2) {
    bits.push(
      lang === 'en'
        ? 'Low win rate without a thick average R usually means the stop is doing the work, not the plan.'
        : 'Низкий винрейт без толстого среднего R обычно значит, что работает стоп, а не план.',
    )
  } else if (meanR > 0.3 && wr >= 45) {
    bits.push(
      lang === 'en'
        ? 'The pair of win rate and average R can carry a journal if size stays stable.'
        : 'Связка винрейта и среднего R может держать журнал, если размер стабилен.',
    )
  } else {
    bits.push(
      lang === 'en'
        ? 'The edge is modest. Look at which session and setup actually pay, not the headline win rate.'
        : 'Перевес скромный. Смотрите, какая сессия и сетап реально платят, а не только винрейт.',
    )
  }
  if (dd <= -8) {
    bits.push(
      lang === 'en'
        ? 'A drawdown beyond 8R is a size and pause problem before it is a setup problem.'
        : 'Просадка глубже 8R — сначала вопрос размера и паузы, потом уже сетапа.',
    )
  }
  bits.push(
    lang === 'en'
      ? 'This is a journal reading, not a signal and not advice to open or close anything.'
      : 'Это чтение журнала, не сигнал и не совет открывать или закрывать что-либо.',
  )
  return bits.join(' ')
}
