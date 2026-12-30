import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { buildDemoState, emptyState } from './demo'
import type { AppState, Lang, Trade } from './types'

const KEY = 'smena.v1'

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as AppState
  } catch {
    /* ignore */
  }
  return emptyState('ru')
}

function persist(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

interface Store {
  state: AppState
  setLang: (lang: Lang) => void
  patch: (partial: Partial<AppState>) => void
  enterDemo: () => void
  resetDemo: () => void
  startFresh: () => void
  addTrade: (trade: Trade) => void
  updateTrade: (trade: Trade) => void
  removeTrade: (id: string) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => load())

  const api = useMemo<Store>(() => {
    const commit = (next: AppState) => {
      persist(next)
      setState(next)
    }
    return {
      state,
      setLang: (lang) => commit({ ...state, lang }),
      patch: (partial) => commit({ ...state, ...partial }),
      enterDemo: () => commit(buildDemoState(state.lang)),
      resetDemo: () => commit(buildDemoState(state.lang)),
      startFresh: () => commit({ ...emptyState(state.lang), onboarded: false }),
      addTrade: (trade) => commit({ ...state, trades: [trade, ...state.trades] }),
      updateTrade: (trade) =>
        commit({ ...state, trades: state.trades.map((t) => (t.id === trade.id ? trade : t)) }),
      removeTrade: (id) => commit({ ...state, trades: state.trades.filter((t) => t.id !== id) }),
    }
  }, [state])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('store')
  return ctx
}
