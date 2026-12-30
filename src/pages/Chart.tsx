import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { tx } from '../i18n'
import { rFromPrices } from '../stats'
import { useStore } from '../store'
import type { Side, Trade } from '../types'

interface Candle { o: number; h: number; l: number; c: number }

function makeCandles(symbol: string, n: number): Candle[] {
  let price = symbol === 'XAUUSD' ? 2638 : symbol === 'NAS100' ? 19920 : symbol === 'USDJPY' ? 148.4 : 1.085
  const vol = symbol === 'XAUUSD' ? 2.4 : symbol === 'NAS100' ? 18 : symbol === 'USDJPY' ? 0.12 : 0.0011
  const out: Candle[] = []
  let seed = symbol.length * 97
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < n; i += 1) {
    const o = price
    const c = o + (rnd() - 0.48) * vol * 2
    const h = Math.max(o, c) + rnd() * vol
    const l = Math.min(o, c) - rnd() * vol
    out.push({ o, h, l, c })
    price = c
  }
  return out
}

export function ChartPage({ book = 'live' }: { book?: Trade['book'] }) {
  const { state, addTrade } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [symbol, setSymbol] = useState('EURUSD')
  const candles = useMemo(() => makeCandles(symbol, 140), [symbol])
  const [replay, setReplay] = useState(140)
  const [side, setSide] = useState<Side>('long')
  const [entry, setEntry] = useState<number | null>(null)
  const [stop, setStop] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)
  const visible = candles.slice(0, replay)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = window.devicePixelRatio || 1
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.scale(dpr, dpr)
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#141028')
    sky.addColorStop(1, '#07060f')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(185, 166, 255, 0.1)'
    for (let i = 1; i < 5; i += 1) {
      const gy = (h / 5) * i
      ctx.beginPath()
      ctx.moveTo(0, gy)
      ctx.lineTo(w, gy)
      ctx.stroke()
    }
    const highs = visible.map((c) => c.h)
    const lows = visible.map((c) => c.l)
    const max = Math.max(...highs)
    const min = Math.min(...lows)
    const span = max - min || 1
    const y = (p: number) => 16 + ((max - p) / span) * (h - 32)
    const cw = w / visible.length
    visible.forEach((c, i) => {
      const x = i * cw + cw / 2
      ctx.strokeStyle = c.c >= c.o ? '#3dcf8e' : '#ff6b7a'
      ctx.beginPath()
      ctx.moveTo(x, y(c.h))
      ctx.lineTo(x, y(c.l))
      ctx.stroke()
      ctx.fillStyle = ctx.strokeStyle
      const top = y(Math.max(c.o, c.c))
      const bh = Math.max(2, Math.abs(y(c.o) - y(c.c)))
      ctx.fillRect(x - cw * 0.3, top, cw * 0.6, bh)
    })
    if (entry) {
      ctx.strokeStyle = '#b9a6ff'
      ctx.beginPath()
      ctx.moveTo(0, y(entry))
      ctx.lineTo(w, y(entry))
      ctx.stroke()
    }
    if (stop) {
      ctx.strokeStyle = '#ff6b7a'
      ctx.beginPath()
      ctx.moveTo(0, y(stop))
      ctx.lineTo(w, y(stop))
      ctx.stroke()
    }
  }, [visible, entry, stop])

  function onClick(ev: MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas || !visible.length) return
    const rect = canvas.getBoundingClientRect()
    const highs = visible.map((c) => c.h)
    const lows = visible.map((c) => c.l)
    const max = Math.max(...highs)
    const min = Math.min(...lows)
    const span = max - min || 1
    const py = ev.clientY - rect.top
    const price = max - ((py - 16) / (rect.height - 32)) * span
    if (entry == null) setEntry(Number(price.toFixed(5)))
    else setStop(Number(price.toFixed(5)))
  }

  function save() {
    if (entry == null || stop == null) return
    const last = visible[visible.length - 1]?.c ?? entry
    const r = rFromPrices(side, entry, last, stop)
    const account = state.accounts[0]
    const riskMoney = Math.max(1, account.balance * 0.01)
    addTrade({
      id: `ch-${Date.now()}`,
      book,
      accountId: account.id,
      symbol,
      side,
      session: 'london',
      setup: 'chart',
      entry,
      exit: last,
      stop,
      size: 0.4,
      riskMoney,
      pnl: Number((r * riskMoney).toFixed(2)),
      r: Number(r.toFixed(2)),
      emotion: 'focus',
      notes: 'С графика',
      rulesBroken: [],
      openedAt: new Date().toISOString().slice(0, 19),
      closedAt: new Date().toISOString().slice(0, 19),
      source: 'chart',
    })
    setEntry(null)
    setStop(null)
    setSaved(true)
  }

  return (
    <div className="page-stage">
      <div className="page-hero">
        <div>
          <div className="page-kicker">{t('navWork')}</div>
          <h1>{t('chart')}</h1>
          <p>{book === 'backtest' ? t('btBook') : t('liveBook')} · {t('sampleNote')}</p>
        </div>
        <div className="hero-orbit" aria-hidden="true" />
      </div>
      <div className="toolbar">
        {['EURUSD', 'GBPUSD', 'XAUUSD', 'NAS100', 'USDJPY'].map((s) => (
          <button key={s} className={`chip ${symbol === s ? 'on' : ''}`} type="button" onClick={() => { setSymbol(s); setEntry(null); setStop(null) }}>{s}</button>
        ))}
        <button className={`chip ${side === 'long' ? 'on' : ''}`} type="button" onClick={() => setSide('long')}>{t('long')}</button>
        <button className={`chip ${side === 'short' ? 'on' : ''}`} type="button" onClick={() => setSide('short')}>{t('short')}</button>
      </div>
      <div className="chart-stage">
        <canvas ref={canvasRef} className="chart-box" onClick={onClick} />
      </div>
      <label className="stack" style={{ marginTop: 10 }}>{t('replay')} · {replay}
        <input className="range" type="range" min={20} max={140} value={replay} onChange={(e) => setReplay(Number(e.target.value))} />
      </label>
      <div className="toolbar">
        <span>{t('entry')}: {entry ?? '—'}</span>
        <span>{t('stop')}: {stop ?? '—'}</span>
        <button className="btn" type="button" onClick={save}>{t('saveFromChart')}</button>
        {saved ? <span className="flash">{t('tradeSaved')}</span> : null}
      </div>
    </div>
  )
}
