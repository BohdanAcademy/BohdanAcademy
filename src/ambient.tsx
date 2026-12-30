import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

function motionOff() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function AmbientVideo() {
  const { pathname } = useLocation()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [reduce, setReduce] = useState(motionOff)
  const app = pathname.startsWith('/app')

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduce(media.matches)
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || reduce) return
    const play = () => {
      video.play().catch(() => undefined)
    }
    play()
    const onVis = () => {
      if (document.hidden) video.pause()
      else play()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [reduce])

  if (reduce) return null

  return (
    <div className={app ? 'ambient ambient-app' : 'ambient ambient-public'} aria-hidden="true">
      <video
        ref={videoRef}
        className="ambient-video"
        src="/video/night-hypercar.mp4"
        poster="/video/night-hypercar.jpg"
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
      />
      <div className="ambient-veil" />
    </div>
  )
}
