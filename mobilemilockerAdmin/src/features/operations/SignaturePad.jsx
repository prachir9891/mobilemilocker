import * as React from 'react'
import { Button } from '../../shared/components.jsx'

function SignaturePad({ onChange: r }) {
  const d = React.useRef(),
    h = React.useRef(!1),
    s = React.useRef(null)
  return (
    <>
      <canvas
        ref={d}
        width={800}
        height={240}
        className={'signature'}
        aria-label={'Draw customer signature'}
        onPointerDown={(k) => {
          ;((h.current = !0),
            (s.current = null),
            k.target.setPointerCapture(k.pointerId))
        }}
        onPointerMove={(k) => {
          if (!h.current) return
          const f = d.current,
            x = f.getBoundingClientRect(),
            M = [
              ((k.clientX - x.left) * f.width) / x.width,
              ((k.clientY - x.top) * f.height) / x.height,
            ],
            p = f.getContext('2d')
          ;((p.strokeStyle = '#10204d'),
            (p.lineWidth = 3),
            (p.lineCap = 'round'),
            s.current &&
              (p.beginPath(),
              p.moveTo(...s.current),
              p.lineTo(...M),
              p.stroke(),
              r(f.toDataURL())),
            (s.current = M))
        }}
        onPointerUp={() => (h.current = !1)}
      />
      <Button
        type={'button'}
        kind={'secondary'}
        onClick={() => {
          ;(d.current.getContext('2d').clearRect(0, 0, 800, 240), r(''))
        }}
      >
        {'Clear signature'}
      </Button>
    </>
  )
}

export { SignaturePad }
