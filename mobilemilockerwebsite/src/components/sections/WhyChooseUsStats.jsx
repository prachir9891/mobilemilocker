import { useEffect, useRef, useState } from 'react'
import { parsePipedLines, useSiteData } from '../../context/SiteDataContext.jsx'

const duration = 1400

function canAnimate() {
  return (
    typeof IntersectionObserver === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function WhyChooseUsStats() {
  const { getSection } = useSiteData()
  const section = getSection('why-choose-us')
  const stats = parsePipedLines(section?.items).map(([num, suffix = '', label = '', flag = '']) => ({
    value: Number(String(num).replace(/[^\d.]/g, '')) || 0,
    suffix,
    label,
    desktopOnly: flag === 'desktopOnly',
  }))

  const container = useRef(null)
  const [progress, setProgress] = useState(() => (canAnimate() ? 0 : 1))

  useEffect(() => {
    if (!canAnimate() || !container.current || !stats.length) return

    let frame
    let startedAt
    function count(timestamp) {
      startedAt ??= timestamp
      const elapsed = Math.min((timestamp - startedAt) / duration, 1)
      setProgress(1 - (1 - elapsed) ** 2)
      if (elapsed < 1) frame = requestAnimationFrame(count)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        frame = requestAnimationFrame(count)
      },
      { threshold: 0.25 },
    )
    observer.observe(container.current)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [stats.length])

  if (!stats.length) return null

  return (
    <div ref={container} className="wcu-stats" aria-label="Devolyt performance stats">
      {stats.map(({ value, suffix, label, desktopOnly }, idx) => (
        <div key={label + '-' + idx} className={desktopOnly ? 'wcu-stat wcu-desktop-only' : 'wcu-stat'}>
          <div className="wcu-num">
            <span className="visually-hidden">
              {value}
              {suffix}
            </span>
            <span className="counter" aria-hidden="true">
              {Math.floor(value * progress)}
            </span>
            <span className="wcu-suf" aria-hidden="true">
              {suffix}
            </span>
          </div>
          <div className="wcu-lbl">{label}</div>
        </div>
      ))}
    </div>
  )
}
