import type { Account, AppState, Emotion, PlaybookRule, Session, Side, Trade } from './types'

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SYMBOLS = ['EURUSD', 'GBPUSD', 'XAUUSD', 'NAS100', 'USDJPY']
const SETUPS = ['sweep', 'retest', 'continuation', 'reversal', 'range']
const SESSIONS: Session[] = ['asia', 'london', 'ny', 'overlap']
const EMOTIONS: Emotion[] = ['calm', 'focus', 'fomo', 'revenge', 'tilt', 'fear', 'greed']

export const DEFAULT_RULES: PlaybookRule[] = [
  { id: 'r1', text: 'Риск не выше 1% на сделку' },
  { id: 'r2', text: 'Нет входа за 15 минут до красной новости' },
  { id: 'r3', text: 'После двух минусов — пауза до следующей сессии' },
  { id: 'r4', text: 'Стоп ставится до входа, не после' },
  { id: 'r5', text: 'Пятница после 16:00 — только сопровождение' },
]

export const DEMO_ACCOUNTS: Account[] = [
  {
    id: 'acc-personal',
    name: 'Личный EUR',
    kind: 'personal',
    phase: 'personal',
    attempt: 1,
    startBalance: 12400,
    balance: 13180,
    dailyLossLimit: 250,
    maxDrawdown: 1200,
    profitTarget: 0,
    payouts: [],
  },
  {
    id: 'acc-north',
    name: 'Northpeak 100k',
    kind: 'prop',
    firm: 'Northpeak 100k',
    phase: 'challenge',
    attempt: 2,
    startBalance: 100000,
    balance: 103420,
    dailyLossLimit: 5000,
    maxDrawdown: 10000,
    profitTarget: 8000,
    payouts: [],
  },
  {
    id: 'acc-harbor',
    name: 'Harbor Funded 50k',
    kind: 'prop',
    firm: 'Harbor Funded 50k',
    phase: 'funded',
    attempt: 1,
    startBalance: 50000,
    balance: 52880,
    dailyLossLimit: 2000,
    maxDrawdown: 4000,
    profitTarget: 0,
    payouts: [
      { date: '2026-11-28', amount: 860 },
      { date: '2026-12-19', amount: 1140 },
    ],
  },
]

function priceFor(symbol: string, rnd: () => number): number {
  if (symbol === 'XAUUSD') return 2620 + rnd() * 40
  if (symbol === 'NAS100') return 19800 + rnd() * 180
  if (symbol === 'USDJPY') return 148 + rnd() * 2
  if (symbol === 'GBPUSD') return 1.26 + rnd() * 0.02
  return 1.07 + rnd() * 0.02
}

function makeTrade(
  i: number,
  book: Trade['book'],
  rnd: () => number,
  dayOffset: number,
): Trade {
  const symbol = SYMBOLS[Math.floor(rnd() * SYMBOLS.length)]
  const side: Side = rnd() > 0.48 ? 'long' : 'short'
  const session = SESSIONS[Math.floor(rnd() * SESSIONS.length)]
  const setup = SETUPS[Math.floor(rnd() * SETUPS.length)]
  const entry = priceFor(symbol, rnd)
  const stopDist = symbol === 'NAS100' ? 18 + rnd() * 12 : symbol === 'XAUUSD' ? 4 + rnd() * 3 : symbol === 'USDJPY' ? 0.18 : 0.0018
  const stop = side === 'long' ? entry - stopDist : entry + stopDist
  const win = rnd() > 0.46
  const r = win ? 0.6 + rnd() * 1.8 : -(0.4 + rnd() * 0.7)
  const exit = side === 'long' ? entry + (entry - stop) * r : entry - (stop - entry) * r
  const accountId = book === 'backtest' ? 'acc-personal' : rnd() > 0.55 ? 'acc-north' : rnd() > 0.5 ? 'acc-harbor' : 'acc-personal'
  const riskMoney = accountId === 'acc-personal' ? 80 : accountId === 'acc-harbor' ? 250 : 400
  const broken = rnd() > 0.82 ? [DEFAULT_RULES[Math.floor(rnd() * DEFAULT_RULES.length)].id] : []
  const emotion: Emotion = broken.length ? EMOTIONS[2 + Math.floor(rnd() * 4)] : rnd() > 0.5 ? 'calm' : 'focus'
  const day = String(Math.max(1, 28 - dayOffset)).padStart(2, '0')
  const hour = 7 + Math.floor(rnd() * 10)
  const openedAt = `2026-12-${day}T${String(hour).padStart(2, '0')}:15:00`
  const closedAt = `2026-12-${day}T${String(hour + 1).padStart(2, '0')}:40:00`
  return {
    id: `${book}-${i}`,
    book,
    accountId,
    symbol,
    side,
    session,
    setup,
    entry: Number(entry.toFixed(symbol.includes('USD') && symbol !== 'XAUUSD' && symbol !== 'NAS100' && symbol !== 'USDJPY' ? 5 : 2)),
    exit: Number(exit.toFixed(5)),
    stop: Number(stop.toFixed(5)),
    size: accountId === 'acc-personal' ? 0.4 : 1.2,
    riskMoney,
    pnl: Number((r * riskMoney).toFixed(2)),
    r: Number(r.toFixed(2)),
    emotion,
    notes: broken.length ? 'Вход вне плана' : 'По плану',
    rulesBroken: broken,
    openedAt,
    closedAt,
    source: book === 'backtest' ? 'chart' : rnd() > 0.7 ? 'telegram' : rnd() > 0.5 ? 'csv' : 'manual',
  }
}

export function buildDemoState(lang: AppState['lang'] = 'ru'): AppState {
  const rnd = mulberry32(20261229)
  const live = Array.from({ length: 42 }, (_, i) => makeTrade(i, 'live', rnd, i % 26))
  const backtest = Array.from({ length: 18 }, (_, i) => makeTrade(i, 'backtest', rnd, i % 20))
  return {
    lang,
    name: 'Мира Норт',
    handle: 'mira.north',
    demo: true,
    onboarded: true,
    trades: [...live, ...backtest],
    accounts: DEMO_ACCOUNTS.map((a) => ({ ...a, payouts: a.payouts.map((p) => ({ ...p })) })),
    prep: [
      {
        date: '2026-12-29',
        scores: { focus: 7, discipline: 6, calm: 7, confidence: 6, patience: 8, control: 7 },
        checks: { news: true, levels: true, limit: true, sleep: false },
        bias: 'Лондон: ждать свип Азии по EURUSD, без охоты в первые 15 минут.',
        notes: 'Сон короткий, размер не поднимать.',
      },
    ],
    reviews: [
      {
        date: '2026-12-28',
        mood: 'ровно',
        lesson: 'Второй вход после минуса снова был реваншем. Пауза дешевле.',
        followedPlan: false,
      },
    ],
    rules: DEFAULT_RULES,
    ideas: [
      {
        id: 'idea-1',
        symbol: 'EURUSD',
        bias: 'Лонг после снятия Азии',
        invalidation: 'Закрытие часа ниже 1.0810',
        notes: 'Не входить до 08:15.',
      },
    ],
  }
}

export function emptyState(lang: AppState['lang'] = 'ru'): AppState {
  return {
    lang,
    name: '',
    handle: 'trader',
    demo: false,
    onboarded: false,
    trades: [],
    accounts: [
      {
        id: 'acc-personal',
        name: 'Личный',
        kind: 'personal',
        phase: 'personal',
        attempt: 1,
        startBalance: 10000,
        balance: 10000,
        dailyLossLimit: 200,
        maxDrawdown: 1000,
        profitTarget: 0,
        payouts: [],
      },
    ],
    prep: [],
    reviews: [],
    rules: DEFAULT_RULES,
    ideas: [],
  }
}

export const DEMO_NEWS = [
  { time: '09:00', title: 'EUR CPI flash', impact: 'high' as const },
  { time: '15:30', title: 'USD jobless claims', impact: 'high' as const },
  { time: '17:00', title: 'USD crude inventories', impact: 'medium' as const },
]

export const DEMO_COT = [
  { market: 'EUR', net: 42800, change: 3100 },
  { market: 'GBP', net: -18200, change: -2400 },
  { market: 'JPY', net: 61500, change: 1800 },
  { market: 'XAU', net: 221400, change: -5600 },
  { market: 'NAS', net: 18400, change: 900 },
]

export const DEMO_MACRO = [
  { label: 'US 2s10s', value: '+0.34' },
  { label: 'DXY', value: '103.8' },
  { label: 'VIX', value: '14.6' },
  { label: 'Real yield 10y', value: '1.82%' },
]
