const NAV_ICONS: Record<string, string> = {
  today: '/vectors/heroicons/sun.svg',
  review: '/vectors/heroicons/clipboard-document-check.svg',
  journal: '/vectors/tabler/notebook.svg',
  chart: '/vectors/tabler/chart-candle.svg',
  quickLog: '/vectors/heroicons/chat-bubble-left-right.svg',
  import: '/vectors/heroicons/book-open.svg',
  backtest: '/vectors/heroicons/clock.svg',
  analytics: '/vectors/heroicons/chart-bar.svg',
  playbook: '/vectors/heroicons/shield-check.svg',
  market: '/vectors/heroicons/globe-alt.svg',
  accounts: '/vectors/heroicons/building-library.svg',
  calc: '/vectors/heroicons/calculator.svg',
  profile: '/vectors/heroicons/user-circle.svg',
}

export function Icon({ name, className = 'icon' }: { name: string; className?: string }) {
  const src = NAV_ICONS[name] ?? '/vectors/heroicons/arrow-trending-up.svg'
  return <span className={className} style={{ ['--icon' as string]: `url(${src})` }} aria-hidden="true" />
}
