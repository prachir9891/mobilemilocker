import * as React from 'react'
import { Icon, useWorkspace } from '../../shared/components.jsx'

function DeviceToggle({ label: r, icon: d = 'ShieldCheck', store: h, customerId = 'global' }) {
  const { customerSettings, saveCustomerSetting } = useWorkspace()
  const saved = Boolean(customerSettings?.[customerId]?.toggles?.[h])
  const [checked, setChecked] = React.useState(saved)

  React.useEffect(() => {
    setChecked(saved)
  }, [saved])

  return (
    <div className={'toggle-card'}>
      <span className={'mini-icon'}>
        <Icon name={d} />
      </span>
      <span className={'grow'}>{r}</span>
      <button
        role={'switch'}
        aria-checked={checked}
        aria-label={r}
        className={'switch ' + (checked ? 'on' : '')}
        onClick={() => {
          const next = !checked
          setChecked(next)
          const existingToggles = customerSettings?.[customerId]?.toggles || {}
          void saveCustomerSetting?.(customerId, {
            toggles: { ...existingToggles, [h]: next },
          })
        }}
      >
        <span />
      </button>
    </div>
  )
}

export { DeviceToggle }
