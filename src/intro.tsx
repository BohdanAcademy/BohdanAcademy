import { useEffect, useRef, useState } from 'react'
import { tx } from './i18n'
import { useStore } from './store'
import { Mark } from './ui'

const INTRO_KEY = 'smena.intro'

export function introPending() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return sessionStorage.getItem(INTRO_KEY) !== 'done'
  } catch {
    return true
  }
}

function markIntroDone() {
  try {
    sessionStorage.setItem(INTRO_KEY, 'done')
  } catch {
    /* private mode still lets the overlay close */
  }
}

export function SiteIntro({ onDone }: { onDone: () => void }) {
  const { state } = useStore()
  const t = (k: string) => tx(state.lang, k)
  const [leaving, setLeaving] = useState(false)
  const done = useRef(false)

  function finish() {
    if (done.current) return
    done.current = true
    markIntroDone()
    setLeaving(true)
    window.setTimeout(onDone, 420)
  }

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) {
      markIntroDone()
      onDone()
      return
    }
    const auto = window.setTimeout(finish, 4000)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        finish()
      }
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(auto)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
    // The intro runs once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`intro ${leaving ? 'intro-out' : ''}`} role="dialog" aria-modal="true" aria-label={t('brand')}>
      <div className="intro-stars" aria-hidden="true" />
      <div className="intro-streak intro-streak-a" aria-hidden="true" />
      <div className="intro-streak intro-streak-b" aria-hidden="true" />
      <div className="intro-glow" aria-hidden="true" />
      <div className="intro-flare" aria-hidden="true" />
      <svg className="intro-orbit" viewBox="0 0 640 640" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="intro-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#b9a6ff" stopOpacity="0.7" />
            <stop offset="48%" stopColor="#7048f8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7048f8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="intro-core" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#f4f0ff" />
            <stop offset="42%" stopColor="#b9a6ff" />
            <stop offset="100%" stopColor="#3b248f" />
          </radialGradient>
          <linearGradient id="intro-ring" x1="80" y1="180" x2="560" y2="460">
            <stop offset="0%" stopColor="#b9a6ff" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#7048f8" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <circle cx="320" cy="320" r="250" fill="url(#intro-glow)" />
        <g className="intro-ring">
          <ellipse cx="320" cy="320" rx="230" ry="78" stroke="url(#intro-ring)" strokeWidth="10" transform="rotate(-18 320 320)" />
          <circle cx="492" cy="214" r="7" fill="#ffffff" />
        </g>
        <g className="intro-ring intro-ring-late">
          <ellipse cx="320" cy="320" rx="188" ry="54" stroke="#b9a6ff" strokeOpacity="0.55" strokeWidth="3" transform="rotate(28 320 320)" />
          <circle cx="168" cy="392" r="4.5" fill="#b9a6ff" />
        </g>
        <ellipse cx="320" cy="320" rx="168" ry="168" stroke="#b9a6ff" strokeOpacity="0.35" strokeWidth="1.5" />
        <ellipse cx="320" cy="320" rx="214" ry="214" stroke="#7048f8" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="4 10" />
        <circle cx="320" cy="320" r="78" fill="url(#intro-core)" />
        <circle cx="296" cy="296" r="18" fill="#ffffff" fillOpacity="0.3" />
      </svg>
      <div className="intro-copy">
        <div className="intro-brand">
          <Mark />
          <span>{t('brand')}</span>
        </div>
        <p className="kicker">{t('tag')}</p>
        <h1>{t('heroTitle')}</h1>
      </div>
      <button className="intro-skip" type="button" onClick={finish}>
        {t('skipIntro')}
      </button>
    </div>
  )
}
