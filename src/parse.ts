import type { Session, Side, Trade } from './types'
import { rFromPrices } from './stats'

export interface ParsedRow {
  symbol: string
  side: Side
  entry: number
  exit: number
  stop: number
  size: number
  pnl: number
  openedAt: string
  closedAt: string
}

function splitCsv(text: string): string[][] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim())
  if (!lines.length) return []
  const delim = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ','
  return lines.map((line) => line.split(delim).map((c) => c.trim().replace(/^"|"$/g, '')))
}

function idx(header: string[], names: string[]): number {
  const lower = header.map((h) => h.toLowerCase())
  for (const n of names) {
    const i = lower.findIndex((h) => h === n || h.includes(n))
    if (i >= 0) return i
  }
  return -1
}

function num(v: string | undefined): number {
  if (!v) return 0
  return Number(v.replace(/\s/g, '').replace(',', '.'))
}

function shiftIso(raw: string, offsetHours: number): string {
  const cleaned = raw.replace(/\./g, '-').replace(' ', 'T')
  const d = new Date(cleaned)
  if (Number.isNaN(d.getTime())) return raw
  d.setHours(d.getHours() - offsetHours)
  return d.toISOString().slice(0, 19)
}

export function parseTradeCsv(text: string, offsetHours = 0): ParsedRow[] {
  const rows = splitCsv(text)
  if (rows.length < 2) return []
  const header = rows[0]
  const lower = header.map((h) => h.toLowerCase())
  const timeCols = lower.map((h, i) => (h === 'time' ? i : -1)).filter((i) => i >= 0)
  const priceCols = lower.map((h, i) => (h === 'price' ? i : -1)).filter((i) => i >= 0)
  const iSymbol = idx(header, ['symbol', 'item', 'instrument', 'pair'])
  const iType = idx(header, ['type', 'side', 'direction'])
  const iSize = idx(header, ['volume', 'size', 'lots', 'qty'])
  const iOpen = priceCols[0] ?? idx(header, ['open price', 'entry', 'open'])
  const iClose = priceCols[1] ?? idx(header, ['close price', 'exit', 'close'])
  const iSl = idx(header, ['s/l', 'sl', 'stop'])
  const iProfit = idx(header, ['profit', 'pnl', 'p/l'])
  const iOpenTime = timeCols[0] ?? idx(header, ['open time', 'time open', 'opened', 'date'])
  const iCloseTime = timeCols[1] ?? idx(header, ['close time', 'time close', 'closed'])
  const out: ParsedRow[] = []
  for (const row of rows.slice(1)) {
    const typeRaw = (row[iType] ?? '').toLowerCase()
    if (typeRaw.includes('balance') || typeRaw.includes('credit')) continue
    const side: Side = typeRaw.includes('sell') || typeRaw.includes('short') ? 'short' : 'long'
    const entry = num(row[iOpen])
    const exit = num(row[iClose] || row[iOpen])
    const stop = num(row[iSl]) || (side === 'long' ? entry * 0.998 : entry * 1.002)
    const openedAt = shiftIso(row[iOpenTime] || new Date().toISOString(), offsetHours)
    const closedAt = shiftIso(row[iCloseTime] || row[iOpenTime] || openedAt, offsetHours)
    if (!row[iSymbol] || !entry) continue
    out.push({
      symbol: row[iSymbol].toUpperCase(),
      side,
      entry,
      exit,
      stop,
      size: num(row[iSize]) || 0.1,
      pnl: num(row[iProfit]),
      openedAt,
      closedAt,
    })
  }
  return out
}

export function parseQuickLine(line: string): {
  symbol: string
  side: Side
  entry: number
  stop: number
  exit: number
  session: Session
  setup: string
} | null {
  const text = line.trim()
  const m = text.match(
    /^([A-Za-z0-9._]+)\s+(long|short|buy|sell|лонг|шорт)\s+([0-9]+(?:[.,][0-9]+)?)\s+(?:sl|стоп)\s+([0-9]+(?:[.,][0-9]+)?)(?:\s+(?:tp|тейк)\s+([0-9]+(?:[.,][0-9]+)?))?(?:\s+(asia|london|ny|overlap|азия|лондон))?(?:\s+(.+))?$/i,
  )
  if (!m) return null
  const sideRaw = m[2].toLowerCase()
  const side: Side = sideRaw === 'short' || sideRaw === 'sell' || sideRaw === 'шорт' ? 'short' : 'long'
  const entry = Number(m[3].replace(',', '.'))
  const stop = Number(m[4].replace(',', '.'))
  const exit = m[5] ? Number(m[5].replace(',', '.')) : side === 'long' ? entry + Math.abs(entry - stop) : entry - Math.abs(entry - stop)
  const sessRaw = (m[6] ?? 'london').toLowerCase()
  const session: Session =
    sessRaw === 'asia' || sessRaw === 'азия' ? 'asia' : sessRaw === 'ny' ? 'ny' : sessRaw === 'overlap' ? 'overlap' : 'london'
  return {
    symbol: m[1].toUpperCase(),
    side,
    entry,
    stop,
    exit,
    session,
    setup: (m[7] ?? 'quick').trim() || 'quick',
  }
}

export function rowToTrade(
  row: ParsedRow,
  accountId: string,
  book: Trade['book'],
  source: Trade['source'],
): Trade {
  const r = rFromPrices(row.side, row.entry, row.exit, row.stop)
  const riskMoney = r ? Math.abs(row.pnl / r) : 100
  return {
    id: `imp-${row.symbol}-${row.openedAt}-${Math.random().toString(36).slice(2, 7)}`,
    book,
    accountId,
    symbol: row.symbol,
    side: row.side,
    session: 'london',
    setup: 'import',
    entry: row.entry,
    exit: row.exit,
    stop: row.stop,
    size: row.size,
    riskMoney: Number(riskMoney.toFixed(2)),
    pnl: row.pnl || Number((r * 100).toFixed(2)),
    r: Number(r.toFixed(2)),
    emotion: 'calm',
    notes: 'Импорт файла',
    rulesBroken: [],
    openedAt: row.openedAt,
    closedAt: row.closedAt,
    source,
  }
}
