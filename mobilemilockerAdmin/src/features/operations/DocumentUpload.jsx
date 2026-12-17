import * as React from 'react'
import { encodeFile } from '../../shared/storage.js'
import { useWorkspace, Icon } from '../../shared/components.jsx'

function DocumentUpload({
  label: r,
  initialName = '',
  onChange: h,
  accept: s = 'image/*,application/pdf',
}) {
  const [name, setName] = React.useState(initialName)
  const { notify: x } = useWorkspace()

  React.useEffect(() => {
    if (initialName && !name) setName(initialName)
  }, [initialName])

  return (
    <label className={'upload ' + (name ? 'uploaded' : '')}>
      <Icon name={name ? 'FileCheck2' : 'CloudUpload'} size={29} />
      <strong>{r}</strong>
      <span>{name || 'Choose image or PDF · up to 10 MB'}</span>
      <input
        type={'file'}
        accept={s}
        onChange={async (M) => {
          const p = M.target.files[0]
          if (!p) return
          if (p.size > 10 * 1024 * 1024) {
            x('Choose a file smaller than 10 MB.')
            return
          }
          try {
            const data = await encodeFile(p)
            setName(p.name)
            h?.({ name: p.name, data })
          } catch {
            x('Unable to read this file. Please try again.')
          }
        }}
      />
      {name && (
        <button
          type={'button'}
          className={'textbtn'}
          onClick={(M) => {
            M.preventDefault()
            setName('')
            h?.(null)
          }}
        >
          {'Remove / replace'}
        </button>
      )}
    </label>
  )
}

export { DocumentUpload }
