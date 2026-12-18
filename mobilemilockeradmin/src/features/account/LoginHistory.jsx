import * as React from 'react'
import { Icon, Button, PageHeading, Panel } from '../../shared/components.jsx'

function LoginHistory() {
  const [r, d] = React.useState([]),
    [h, s] = React.useState(1),
    [k, f] = React.useState(0),
    [x, M] = React.useState(!0),
    [p, v] = React.useState(''),
    m = async () => {
      ;(M(!0), v(''))
      try {
        const w = await fetch('/api/v1/admin/login-history?page=' + h, {
            credentials: 'same-origin',
            cache: 'no-store',
          }),
          z = await w.json()
        if (!w.ok) throw Error(z.error || 'Unable to load login history.')
        ;(d(z.history || []), f(z.total || 0))
      } catch (w) {
        v(w.message)
      } finally {
        M(!1)
      }
    }
  React.useEffect(() => {
    m()
    const w = setInterval(m, 3e4)
    return () => clearInterval(w)
  }, [h])
  const y = (w) =>
      new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'medium',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(w)),
    L = (w) => {
      const z = Math.max(0, Math.floor(w))
      return (
        (Math.floor(z / 3600) ? Math.floor(z / 3600) + 'h ' : '') +
        (Math.floor(z / 60) % 60 ? (Math.floor(z / 60) % 60) + 'm ' : '') +
        (z % 60) +
        's'
      )
    }
  return (
    <>
      <PageHeading title={'Admin Login History'} showEyebrow={!1} />
      <Panel className={'login-history-panel'}>
        <div className={'row between'}>
          <div className={'row'}>
            <div className={'login-history-icon'}>
              <Icon name={'History'} size={23} />
            </div>
            <div>
              <h2>{'Login activity'}</h2>
              <small>
                {k}
                {' recorded '}
                {k === 1 ? 'login' : 'logins'}
              </small>
            </div>
          </div>
          <button
            className={'iconbtn'}
            type={'button'}
            onClick={m}
            disabled={x}
            aria-label={'Refresh login history'}
          >
            <Icon name={'RefreshCw'} size={18} />
          </button>
        </div>
        {p && (
          <p className={'password-error'} role={'alert'}>
            {p}
          </p>
        )}
        {x && !r.length ? (
          <p role={'status'}>{'Loading login history…'}</p>
        ) : r.length ? (
          <>
            <div className={'login-history-scroll'}>
              <table className={'login-history-table'}>
                <thead>
                  <tr>
                    <th>{'Date & time (IST)'}</th>
                    <th>{'Device'}</th>
                    <th>
                      {'City '}
                      <a
                        className={'geo-credit'}
                        href={'https://db-ip.com/'}
                        target={'_blank'}
                        rel={'noopener noreferrer'}
                        aria-label={'IP Geolocation by DB-IP'}
                        title={'IP Geolocation by DB-IP · Approximate city'}
                      >
                        <Icon name={'CircleHelp'} size={13} />
                      </a>
                    </th>
                    <th>{'IP address'}</th>
                    <th>{'Device / browser'}</th>
                    <th>{'Active time'}</th>
                    <th>{'Status'}</th>
                  </tr>
                </thead>
                <tbody>
                  {r.map((w) => (
                    <tr key={w.id}>
                      <td>
                        <strong>{y(w.loginAt)}</strong>
                        {w.current && (
                          <span className={'login-current'}>
                            {'This session'}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className={'password-device'}>
                          <Icon
                            name={
                              w.device.includes('Phone') ||
                              w.device.includes('Android')
                                ? 'Smartphone'
                                : 'Monitor'
                            }
                            size={17}
                          />
                          {w.device}
                        </span>
                      </td>
                      <td>{w.city || 'Unavailable'}</td>
                      <td>
                        <code>{w.ip}</code>
                      </td>
                      <td>
                        <strong>
                          {w.device}
                          {' · '}
                          {w.browser}
                        </strong>
                        <small className={'login-agent'}>
                          {w.userAgent || 'Not provided'}
                        </small>
                      </td>
                      <td>
                        <strong>{L(w.activeSeconds)}</strong>
                        <small>
                          {'Session: '}
                          {L(w.durationSeconds)}
                        </small>
                      </td>
                      <td>
                        <span
                          className={
                            'login-status ' +
                            (['Online', 'Idle'].includes(w.status)
                              ? 'online'
                              : 'ended')
                          }
                        >
                          {w.status}
                        </span>
                        <small>
                          {w.endedAt
                            ? 'Ended: ' + y(w.endedAt)
                            : 'Last seen: ' + y(w.lastSeenAt)}
                        </small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={'login-pagination'}>
              <span>
                {'Page '}
                {h}
                {' of '}
                {Math.max(1, Math.ceil(k / 25))}
              </span>
              <div className={'row'}>
                <Button
                  kind={'secondary'}
                  disabled={h <= 1 || x}
                  onClick={() => s((w) => w - 1)}
                >
                  {'Previous'}
                </Button>
                <Button
                  kind={'secondary'}
                  disabled={h * 25 >= k || x}
                  onClick={() => s((w) => w + 1)}
                >
                  {'Next'}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className={'login-history-scroll'}>
            <table className={'login-history-table'}>
              <thead>
                <tr>
                  <th>{'Date & time (IST)'}</th>
                  <th>{'Device'}</th>
                  <th>
                    {'City '}
                    <a
                      className={'geo-credit'}
                      href={'https://db-ip.com/'}
                      target={'_blank'}
                      rel={'noopener noreferrer'}
                      aria-label={'IP Geolocation by DB-IP'}
                      title={'IP Geolocation by DB-IP · Approximate city'}
                    >
                      <Icon name={'CircleHelp'} size={13} />
                    </a>
                  </th>
                  <th>{'IP address'}</th>
                  <th>{'Device / browser'}</th>
                  <th>{'Active time'}</th>
                  <th>{'Status'}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={7}>
                    <div className={'password-empty'}>
                      <Icon name={'LogIn'} size={32} />
                      <h3>{'No sign-ins recorded yet'}</h3>
                      <p>
                        {
                          'New successful sign-ins will appear here. Sessions started before tracking was enabled are not backfilled.'
                        }
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  )
}

export { LoginHistory }
