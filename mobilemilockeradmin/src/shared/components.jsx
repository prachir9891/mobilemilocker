import * as React from 'react'
import { Sparkles, iconLibrary } from './icons.js'

const WorkspaceContext = React.createContext(),
  useWorkspace = () => React.useContext(WorkspaceContext)

function Icon({ name = 'Sparkles', size = 21, ...props }) {
  const Glyph = iconLibrary[name] || Sparkles
  return <Glyph size={size} strokeWidth={1.9} {...props} />
}

function Button({ children: r, icon: d, onClick: h, kind: s = '', ...k }) {
  return (
    <button className={'btn ' + s} onClick={h} {...k}>
      {d && <Icon name={d} />}
      {r}
    </button>
  )
}

function Field({ label: r, ...d }) {
  return (
    <label className={'field'}>
      <span>{r}</span>
      <input {...d} />
    </label>
  )
}

function PageHeading({ title: r, sub: d, children: h, showEyebrow: s = !0 }) {
  return (
    <div className={'heading'}>
      <div>
        {s && <p className={'eyebrow'}>{'EMI CARE PRO • RETAILER'}</p>}
        <h1>{r}</h1>
        {d && <p>{d}</p>}
      </div>
      {h}
    </div>
  )
}

function Panel({ children: r, className: d = '' }) {
  return <section className={'panel ' + d}>{r}</section>
}

function Modal({ title: r, children: d, onClose: h }) {
  const s = React.useRef()
  return (
    React.useEffect(() => {
      const k = document.activeElement
      s.current?.focus()
      const f = (x) => {
        if ((x.key === 'Escape' && h(), x.key === 'Tab')) {
          const M = s.current.querySelectorAll('button,input,a,select,textarea')
          if (!M.length) return
          x.shiftKey && document.activeElement === M[0]
            ? (x.preventDefault(), M[M.length - 1].focus())
            : !x.shiftKey &&
              document.activeElement === M[M.length - 1] &&
              (x.preventDefault(), M[0].focus())
        }
      }
      return (
        document.addEventListener('keydown', f),
        () => {
          ;(document.removeEventListener('keydown', f), k?.focus())
        }
      )
    }, []),
    (
      <div
        className={'overlay'}
        onMouseDown={(k) => k.target === k.currentTarget && h()}
      >
        <section
          ref={s}
          tabIndex={-1}
          role={'dialog'}
          aria-modal={'true'}
          aria-label={r}
          className={'modal'}
        >
          <div className={'row between'}>
            <h2>{r}</h2>
            <button className={'iconbtn'} aria-label={'Close'} onClick={h}>
              <Icon name={'X'} />
            </button>
          </div>
          {d}
        </section>
      </div>
    )
  )
}

export {
  WorkspaceContext,
  useWorkspace,
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
  Modal,
}
