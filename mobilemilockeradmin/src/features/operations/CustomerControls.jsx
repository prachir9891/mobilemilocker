import * as React from 'react'
import { useParams, Link } from 'react-router-dom'
import { assetBase, _O } from './fixtures.js'
import {
  useWorkspace,
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
} from '../../shared/components.jsx'
import { DeviceToggle } from './DeviceToggle.jsx'
import { useCustomerDirectory } from './useCustomerDirectory.js'

const defaultLockMessage =
  "Your phone has been locked as you didn't repay your installment by the due date. To unlock your phone, call your retailer."

function CustomerControls({ mode }) {
  const directory = useCustomerDirectory()
  const { id: r, mode: routeMode } = useParams(),
    d = mode ?? routeMode,
    h = directory.find(r),
    { notify: s, customerSettings, saveCustomerSetting } = useWorkspace(),
    savedSettings = customerSettings?.[r] || {},
    k =
      {
        sim: 'SIM Control',
        apps: 'App Control',
        network: 'Network Control',
        message: 'Lock Screen Message',
        offline: 'Offline Controls',
        lock: 'Mobile Lock',
        wallpaper: 'Wallpaper',
      }[d] || 'Device settings',
    [f, x] = React.useState(savedSettings.lockMessage || defaultLockMessage),
    [M, p] = React.useState(savedSettings.wallpaper || 'default')

  React.useEffect(() => {
    setLockMsgIfChanged: {
      x(savedSettings.lockMessage || defaultLockMessage)
      p(savedSettings.wallpaper || 'default')
      break setLockMsgIfChanged
    }
  }, [savedSettings.lockMessage, savedSettings.wallpaper])
  if (!h || h.isDraft) {
    return (
      <>
        <Link className="back" to={h ? '/customers/' + r : '/customers'}>
          <Icon name="ArrowLeft" />
          {h ? h.name : 'Customers'}
        </Link>
        <PageHeading title={k} />
        <Panel>
          {directory.error ? (
            <p role="alert">{directory.error}</p>
          ) : (
            <p role="status">
              {directory.loading
                ? 'Loading customer…'
                : h
                  ? 'Device controls become available after enrollment.'
                  : 'Customer not found.'}
            </p>
          )}
        </Panel>
      </>
    )
  }
  return (
    <>
      <Link className={'back'} to={'/customers/' + r}>
        <Icon name={'ArrowLeft'} />
        {h.name}
      </Link>
      <PageHeading title={k} sub={h.model + ' · ' + h.imei} />
      <p className={'notice'}>
        {
          'Settings are saved in MongoDB for this customer.'
        }
      </p>
      <Panel>
        {d === 'apps' ? (
          <div className={'apps-grid'}>
            {_O.map((v) => (
              <div className={'app-control'} key={v}>
                <img src={assetBase + 'app_controls/' + v + '.png'} alt={''} />
                <DeviceToggle
                  label={v
                    .replaceAll('_', ' ')
                    .replace(/\b\w/g, (y) => y.toUpperCase())}
                  store={r + v}
                  customerId={r}
                />
              </div>
            ))}
          </div>
        ) : d === 'sim' || d === 'network' ? (
          <div className={'settings-grid'}>
            {(d === 'sim'
              ? [
                  'SIM eject lock',
                  'SIM lock',
                  'SIM number change lock',
                  'Without SIM lock',
                ]
              : ['Wi-Fi', 'Aeroplane mode', 'Bluetooth', 'Quick Share']
            ).map((v) => (
              <DeviceToggle
                label={v}
                icon={d === 'sim' ? 'Contact' : 'Wifi'}
                store={r + v}
                customerId={r}
                key={v}
              />
            ))}
          </div>
        ) : d === 'message' ? (
          <>
            <label className={'check'}>
              <input type={'checkbox'} defaultChecked={!0} />
              {'Use default lock screen message'}
            </label>
            <Field
              label={'Additional language'}
              list={'languages'}
              placeholder={'Select a language'}
            />
            <datalist id={'languages'}>
              {['Hindi', 'Tamil', 'Malayalam', 'Telugu'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </datalist>
            <label className={'field'}>
              <span>{'Lock screen message'}</span>
              <textarea value={f} onChange={(v) => x(v.target.value)} />
            </label>
            <label className={'check'}>
              <input type={'checkbox'} />
              {'Apply to all customers'}
            </label>
            <Button
              onClick={async () => {
                await saveCustomerSetting?.(r, { lockMessage: f })
                s('Lock screen message saved in MongoDB.')
              }}
            >
              {'Save message'}
            </Button>
          </>
        ) : d === 'offline' ? (
          <div className={'stats'}>
            {['Lock', 'Unlock', 'Remove Key', 'Location'].map((v, m) => (
              <div className={'offline-card gradient-' + m} key={v}>
                <Icon
                  name={['Lock', 'Unlock', 'Trash2', 'MapPin'][m]}
                  size={32}
                />
                <h2>{v}</h2>
                <code>
                  {['ONELOCK', 'ONEUNLOCK', 'EMIOK', 'ONELATLONG'][m]}
                </code>
                <a
                  className={'btn secondary'}
                  href={
                    'sms:' +
                    h.mobile +
                    '?body=' +
                    ['ONELOCK', 'ONEUNLOCK', 'EMIOK', 'ONELATLONG'][m]
                  }
                >
                  {'Prepare SMS'}
                </a>
              </div>
            ))}
          </div>
        ) : d === 'lock' ? (
          <form
            onSubmit={(v) => {
              ;(v.preventDefault(),
                s('PIN saved for preview. No remote lock command was sent.'))
            }}
          >
            <Field
              label={'Set 6-digit device PIN'}
              type={'password'}
              inputMode={'numeric'}
              pattern={'[0-9]{6}'}
              maxLength={6}
              required={!0}
            />
            <Button icon={'LockKeyhole'}>{'Lock device'}</Button>
          </form>
        ) : (
          <>
            <div className={'wall-grid'}>
              {['default', 'lightblue', 'darkgrey', 'line'].map((v) => (
                <button
                  aria-label={v + ' wallpaper'}
                  className={'wall ' + (M === v ? 'selected' : '')}
                  onClick={() => p(v)}
                  style={{
                    background:
                      v === 'lightblue'
                        ? '#cbe5ff'
                        : v === 'darkgrey'
                          ? '#293349'
                          : void 0,
                  }}
                  key={v}
                >
                  {(v === 'default' || v === 'line') && (
                    <img src={assetBase + 'wallpaper_' + v + '.png'} alt={v} />
                  )}
                  <span>{v}</span>
                </button>
              ))}
            </div>
            <Button
              onClick={async () => {
                await saveCustomerSetting?.(r, { wallpaper: M })
                s('Wallpaper preference saved in MongoDB.')
              }}
            >
              {'Save wallpaper'}
            </Button>
          </>
        )}
      </Panel>
    </>
  )
}

export { CustomerControls }
