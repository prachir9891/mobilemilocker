import * as React from 'react'
import {
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
  Modal,
} from '../../shared/components.jsx'

function ChangePassword() {
  const [r, d] = React.useState([]),
    [h, s] = React.useState(!0),
    [k, f] = React.useState(''),
    [x, M] = React.useState(''),
    [p, v] = React.useState(!1),
    [m, y] = React.useState({}),
    [L, w] = React.useState(null),
    [z, j] = React.useState({}),
    [S, E] = React.useState(''),
    V = React.useRef(),
    B = async () => {
      s(!0)
      try {
        const P = await fetch('/api/v1/admin/password', {
            credentials: 'same-origin',
            cache: 'no-store',
          }),
          J = await P.json()
        if (!P.ok) throw Error(J.error || 'Unable to load history.')
        d(J.history || [])
      } catch (P) {
        f(P.message)
      } finally {
        s(!1)
      }
    }
  return (
    React.useEffect(() => {
      B()
    }, []),
    React.useEffect(() => {
      const P = () => j({})
      return (
        window.addEventListener('blur', P),
        () => window.removeEventListener('blur', P)
      )
    }, []),
    (
      <>
        <PageHeading
          title={'Change Password'}
          sub={'Manage your account password and review change history.'}
          showEyebrow={!1}
        />
        <div className={'password-layout'}>
          <Panel className={'password-form-panel'}>
            <div className={'password-section-icon'}>
              <Icon name={'LockKeyhole'} size={24} />
            </div>
            <h2>{'Update your password'}</h2>
            <p className={'password-help'}>
              {'Enter your current password to confirm this change.'}
            </p>
            <form
              ref={V}
              onSubmit={async (P) => {
                if ((P.preventDefault(), p)) return
                ;(f(''), M(''))
                const J = Object.fromEntries(new FormData(P.currentTarget))
                if (J.newPassword !== J.confirmPassword) {
                  f('New passwords do not match.')
                  return
                }
                v(!0)
                try {
                  const X = await (
                      await fetch('/api/v1/admin/auth/session', {
                        credentials: 'same-origin',
                        cache: 'no-store',
                      })
                    ).json(),
                    $ = await fetch('/api/v1/admin/password', {
                      method: 'POST',
                      credentials: 'same-origin',
                      headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': X.csrf,
                      },
                      body: JSON.stringify(J),
                    }),
                    te = await $.json()
                  if (!$.ok)
                    throw Error(te.error || 'Unable to change password.')
                  ;(V.current?.reset(),
                    y({}),
                    d(te.history || []),
                    j({}),
                    M(
                      'Password changed successfully. Use your new password the next time you sign in. Other signed-in sessions have been invalidated.',
                    ))
                } catch (Z) {
                  f(Z.message)
                } finally {
                  v(!1)
                }
              }}
            >
              {[
                ['currentPassword', 'Current password', 'current-password'],
                ['newPassword', 'New password', 'new-password'],
                ['confirmPassword', 'Confirm new password', 'new-password'],
              ].map(([P, J, Z]) => (
                <label className={'field password-field'} key={P}>
                  <span>{J}</span>
                  <div>
                    <input
                      name={P}
                      type={m[P] ? 'text' : 'password'}
                      autoComplete={Z}
                      required={!0}
                      disabled={p}
                    />
                    <button
                      type={'button'}
                      className={'iconbtn'}
                      aria-label={(m[P] ? 'Hide ' : 'Show ') + J.toLowerCase()}
                      aria-pressed={!!m[P]}
                      onClick={() =>
                        y((X) => ({
                          ...X,
                          [P]: !X[P],
                        }))
                      }
                    >
                      <Icon name={m[P] ? 'EyeOff' : 'Eye'} size={18} />
                    </button>
                  </div>
                </label>
              ))}
              {k && (
                <p className={'password-error'} role={'alert'}>
                  {k}
                </p>
              )}
              {x && (
                <p className={'password-success'} role={'status'}>
                  {x}
                </p>
              )}
              <Button type={'submit'} disabled={p} icon={'ShieldCheck'}>
                {p ? 'Updating…' : 'Change Password'}
              </Button>
            </form>
          </Panel>
          <Panel className={'password-history-panel'}>
            <div className={'row between'}>
              <h2>{'Password change history'}</h2>
              <button
                type={'button'}
                className={'iconbtn'}
                aria-label={'Refresh password history'}
                disabled={h || p}
                onClick={B}
              >
                <Icon name={'RefreshCw'} size={17} />
              </button>
            </div>
            {h ? (
              <p role={'status'}>{'Loading history…'}</p>
            ) : r.length ? (
              <div className={'password-history-scroll'}>
                <table className={'password-history-table'}>
                  <thead>
                    <tr>
                      <th>{'Date & time (IST)'}</th>
                      <th>{'New password'}</th>
                      <th>{'Device / browser'}</th>
                      <th>{'IP address'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.map((P) => (
                      <tr key={P.id}>
                        <td>
                          {new Intl.DateTimeFormat('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'medium',
                            timeZone: 'Asia/Kolkata',
                          }).format(new Date(P.changedAt))}
                        </td>
                        <td>
                          {P.hasPassword ? (
                            <div className={'history-password-cell'}>
                              <code>{z[P.id] || '••••••••'}</code>
                              <button
                                type={'button'}
                                className={'textbtn'}
                                onClick={() => {
                                  z[P.id]
                                    ? j((J) => {
                                        const Z = {
                                          ...J,
                                        }
                                        return (delete Z[P.id], Z)
                                      })
                                    : (E(''), w(P.id))
                                }}
                              >
                                {z[P.id] ? 'Hide' : 'Show password'}
                              </button>
                            </div>
                          ) : (
                            <span className={'history-not-recorded'}>
                              {'Not recorded'}
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={'password-device'}>
                            <Icon name={'MonitorSmartphone'} size={17} />
                            {P.device}
                          </span>
                          <small className={'password-user-agent'}>
                            {P.userAgent || 'Not provided'}
                          </small>
                        </td>
                        <td>
                          <code>{P.ip}</code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={'password-empty'}>
                <Icon name={'History'} size={32} />
                <h3>{'No password changes recorded'}</h3>
                <p>
                  {
                    'History starts with changes made through this page. Earlier changes are not available.'
                  }
                </p>
              </div>
            )}
          </Panel>
        </div>
        {L && (
          <Modal title={'Show historical password'} onClose={() => w(null)}>
            <p>
              {
                'Verify your current account password to reveal this entry for 30 seconds.'
              }
            </p>
            <form
              onSubmit={async (P) => {
                P.preventDefault()
                const J = new FormData(P.currentTarget).get(
                  'verificationPassword',
                )
                ;(v(!0), E(''))
                try {
                  const X = await (
                      await fetch('/api/v1/admin/auth/session', {
                        credentials: 'same-origin',
                        cache: 'no-store',
                      })
                    ).json(),
                    $ = await fetch('/api/v1/admin/password', {
                      method: 'POST',
                      credentials: 'same-origin',
                      headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': X.csrf,
                      },
                      body: JSON.stringify({
                        action: 'reveal',
                        id: L,
                        currentPassword: J,
                      }),
                    }),
                    te = await $.json()
                  if (!$.ok)
                    throw Error(te.error || 'Unable to reveal password.')
                  const ze = L
                  ;(j((xe) => ({
                    ...xe,
                    [ze]: te.password,
                  })),
                    w(null),
                    setTimeout(
                      () =>
                        j((xe) => {
                          const K = {
                            ...xe,
                          }
                          return (delete K[ze], K)
                        }),
                      3e4,
                    ))
                } catch (Z) {
                  E(Z.message)
                } finally {
                  v(!1)
                }
              }}
            >
              <Field
                label={'Current account password'}
                name={'verificationPassword'}
                type={'password'}
                autoComplete={'current-password'}
                required={!0}
              />
              {S && (
                <p role={'alert'} className={'password-error'}>
                  {S}
                </p>
              )}
              <Button type={'submit'} disabled={p}>
                {p ? 'Verifying…' : 'Verify & show'}
              </Button>
            </form>
          </Modal>
        )}
      </>
    )
  )
}

export { ChangePassword }
