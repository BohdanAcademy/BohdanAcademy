export type Lang = 'ru' | 'uk' | 'en'
export type Book = 'live' | 'backtest'
export type Side = 'long' | 'short'
export type Session = 'asia' | 'london' | 'ny' | 'overlap'
export type Emotion = 'calm' | 'focus' | 'fomo' | 'revenge' | 'tilt' | 'fear' | 'greed'
export type Source = 'manual' | 'chart' | 'csv' | 'mt5' | 'telegram'
export type AccountKind = 'personal' | 'prop'
export type Phase = 'personal' | 'challenge' | 'verification' | 'funded'

export interface Trade {
  id: string
  book: Book
  accountId: string
  symbol: string
  side: Side
  session: Session
  setup: string
  entry: number
  exit: number
  stop: number
  size: number
  riskMoney: number
  pnl: number
  r: number
  emotion: Emotion
  notes: string
  rulesBroken: string[]
  openedAt: string
  closedAt: string
  source: Source
}

export interface Payout {
  date: string
  amount: number
}

export interface Account {
  id: string
  name: string
  kind: AccountKind
  firm?: string
  phase: Phase
  attempt: number
  startBalance: number
  balance: number
  dailyLossLimit: number
  maxDrawdown: number
  profitTarget: number
  payouts: Payout[]
}

export interface Prep {
  date: string
  scores: Record<string, number>
  checks: Record<string, boolean>
  bias: string
  notes: string
}

export interface PlaybookRule {
  id: string
  text: string
}

export interface Review {
  date: string
  mood: string
  lesson: string
  followedPlan: boolean
}

export interface Idea {
  id: string
  symbol: string
  bias: string
  invalidation: string
  notes: string
}

export interface AppState {
  lang: Lang
  name: string
  handle: string
  demo: boolean
  onboarded: boolean
  trades: Trade[]
  accounts: Account[]
  prep: Prep[]
  reviews: Review[]
  rules: PlaybookRule[]
  ideas: Idea[]
}

export interface FirmTemplate {
  id: string
  name: string
  size: number
  dailyLossPct: number
  maxDdPct: number
  targetPct: number
}
