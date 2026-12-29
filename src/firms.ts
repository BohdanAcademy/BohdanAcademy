import type { FirmTemplate } from './types'

export const FIRMS: FirmTemplate[] = [
  { id: 'northpeak', name: 'Northpeak 100k', size: 100000, dailyLossPct: 5, maxDdPct: 10, targetPct: 8 },
  { id: 'harbor', name: 'Harbor Funded 50k', size: 50000, dailyLossPct: 4, maxDdPct: 8, targetPct: 6 },
  { id: 'lineage', name: 'Lineage 25k', size: 25000, dailyLossPct: 3, maxDdPct: 6, targetPct: 5 },
]
