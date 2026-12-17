import { useCustomerDirectory } from './useCustomerDirectory.js'
import * as React from 'react'
import { useParams, Link } from 'react-router-dom'
import { assetBase, n1, createInstallmentSchedule, GO } from './fixtures.js'
import {
  useWorkspace,
  Icon,
  Button,
  PageHeading,
  Panel,
  Modal,
} from '../../shared/components.jsx'
import { PhoneBrand } from './PhoneBrand.jsx'
import { DeviceToggle } from './DeviceToggle.jsx'

function CustomerDetails() {
  const directory = useCustomerDirectory()
  const { id: r } = useParams(),
    d = directory.find(r),
    {
      statuses: h,
      updateStatus: s,
      notify: k,
      customerSettings,
      saveCustomerSetting,
    } = useWorkspace(),
    [f, x] = React.useState('')
  const savedSettings = customerSettings?.[r] || {}
  if (!d)
    return (
      <Panel>
        <h1>
          {directory.loading ? 'Loading customer…' : 'Customer not found'}
        </h1>
        {directory.error && <p role="alert">{directory.error}</p>}
        <Link className="btn secondary" to="/customers">
          Back to customers
        </Link>
      </Panel>
    )
  if (d.isDraft) {
    const schedule = createInstallmentSchedule(
      d.price,
      d.down,
      d.months,
      d.date,
    )
    return (
      <>
        <Link className="back" to="/customers">
          <Icon name="ArrowLeft" />
          Customers
        </Link>
        <PageHeading title="Customer details" sub="Saved enrollment draft" />
        <Panel className="customer-profile">
          <div className="grow">
            <h2>{d.name}</h2>
            <p>
              {d.mobile}
              {d.mobile && d.email ? ' · ' : ''}
              {d.email}
            </p>
            {d.address && <p>{d.address}</p>}
            <span className="pill">Draft</span>
          </div>
          {d.mobile && (
            <a className="btn secondary" href={'tel:' + d.mobile}>
              <Icon name="Phone" />
              Contact
            </a>
          )}
        </Panel>
        <Panel>
          <h2>Payment plan</h2>
          {schedule.length ? (
            schedule.map(({ date, amount }) => (
              <div className="schedule-row" key={date}>
                <span>{date}</span>
                <strong>{n1(amount)}</strong>
              </div>
            ))
          ) : (
            <p>No payment plan has been added.</p>
          )}
        </Panel>
      </>
    )
  }
  return (
    <>
      <Link className={'back'} to={'/customers'}>
        <Icon name={'ArrowLeft'} />
        {'Customers'}
      </Link>
      <PageHeading
        title={'Customer details'}
        sub={'Device, EMI and customer information.'}
      />
      <Panel className={'customer-profile'}>
        <img
          className={'profile-photo'}
          src={assetBase + 'customer_avatar.png'}
          alt={d.name}
        />
        <div className={'grow'}>
          <h2>{d.name}</h2>
          <p>
            {d.mobile}
            {' · '}
            {d.name.toLowerCase().replaceAll(' ', '.')}
            {'@example.com'}
          </p>
          <span className={'pill'}>{d.id}</span>{' '}
          <span className={'pill'}>{h[r] || d.status}</span>
        </div>
        <a className={'btn secondary'} href={'tel:' + d.mobile}>
          <Icon name={'Phone'} />
          {'Contact'}
        </a>
        <Button
          kind={'secondary'}
          onClick={() => x('EMI details')}
          icon={'Receipt'}
        >
          {'EMI details'}
        </Button>
      </Panel>
      <div className={'detail-columns'}>
        <div>
          <Panel>
            <div className={'row between'}>
              <h2>{'Device overview'}</h2>
              <PhoneBrand brand={d.brand} />
            </div>
            <div className={'device-overview'}>
              <div className={'phone-art'}>
                <Icon name={'Smartphone'} size={90} />
                <span>{d.brand}</span>
              </div>
              <dl>
                <dt>{'Model'}</dt>
                <dd>{d.model}</dd>
                <dt>{'IMEI 1'}</dt>
                <dd>{d.imei}</dd>
                <dt>{'IMEI 2'}</dt>
                <dd>{d.imei2}</dd>
                <dt>{'Last sync'}</dt>
                <dd>{'20 Aug 2026, 12:30 PM'}</dd>
                <dt>{'eMandate'}</dt>
                <dd>{d.mandate ? 'Recorded' : 'Not recorded'}</dd>
              </dl>
            </div>
            <div className={'action-row'}>
              <Button
                icon={'LockKeyhole'}
                onClick={() => {
                  ;(s(
                    r,
                    (h[r] || d.status) === 'Locked' ? 'Unlocked' : 'Locked',
                  ),
                    k(
                      'Local preview updated. Device service is not connected.',
                    ))
                }}
              >
                {'Lock / Unlock'}
              </Button>
              <Button
                kind={'secondary'}
                icon={'Volume2'}
                onClick={() => k('Audio warning service is not connected.')}
              >
                {'Audio warning'}
              </Button>
              <Link
                className={'btn secondary'}
                to={'/customers/' + r + '/wallpaper'}
              >
                {'Wallpaper'}
              </Link>
            </div>
          </Panel>
          <Panel>
            <div className={'row between'}>
              <h2>{'Device controls'}</h2>
              <span className={'pill'}>{'Local preview'}</span>
            </div>
            <div className={'control-grid'}>
              {GO.map((M, p) => (
                <DeviceToggle
                  label={M}
                  icon={
                    [
                      'ShieldPlus',
                      'Usb',
                      'HardDrive',
                      'Power',
                      'Bug',
                      'Download',
                      'Trash2',
                      'Package',
                      'PhoneIncoming',
                      'PhoneOutgoing',
                    ][p]
                  }
                  store={r + M}
                  customerId={r}
                  key={M}
                />
              ))}
            </div>
          </Panel>
          <Panel>
            <h2>{'Location'}</h2>
            <img
              className={'map'}
              src={assetBase + 'customer_map.png'}
              alt={'Sample device location map'}
            />
            <Button
              kind={'secondary'}
              icon={'RefreshCw'}
              onClick={() => k('Live location service is not connected.')}
            >
              {'Refresh location'}
            </Button>
          </Panel>
        </div>
        <div>
          <Panel>
            <h2>{'Quick actions'}</h2>
            <div className={'quick-links'}>
              {[
                ['SIM Control', 'sim', 'Cards'],
                ['App Control', 'apps', 'LayoutGrid'],
                ['Network Control', 'network', 'Wifi'],
                ['Lock Screen Message', 'message', 'MessageSquare'],
                ['Offline Controls', 'offline', 'Radio'],
                ['Mobile Lock', 'lock', 'LockKeyhole'],
              ].map(([M, p, v]) => (
                <Link to={'/customers/' + r + '/' + p} key={p}>
                  <span className={'mini-icon'}>
                    <Icon name={v} />
                  </span>
                  {M}
                  <Icon name={'ChevronRight'} />
                </Link>
              ))}
            </div>
          </Panel>
          <Panel>
            <h2>{'Device information'}</h2>
            {['SIM Details', 'Phone Book', 'Call History', 'SMS List'].map(
              (M, p) => (
                <button className={'info-link'} onClick={() => x(M)} key={M}>
                  <Icon
                    name={
                      ['Contact', 'BookUser', 'History', 'MessageSquare'][p]
                    }
                  />
                  {M}
                  <Icon name={'ChevronRight'} />
                </button>
              ),
            )}
          </Panel>
          <Panel>
            <h2>{'Notes & references'}</h2>
            <textarea
              key={r + '-' + (savedSettings.notes || '')}
              aria-label={'Customer notes'}
              placeholder={'Add a customer note…'}
              defaultValue={savedSettings.notes || ''}
              onBlur={(M) => {
                void saveCustomerSetting?.(r, { notes: M.target.value })
              }}
            />
            <p>{'Reference 01: Not added'}</p>
            <p>{'Reference 02: Not added'}</p>
            <Button
              kind={'danger'}
              onClick={() => x('Remove key')}
              icon={'Trash2'}
            >
              {'Remove key'}
            </Button>
          </Panel>
        </div>
      </div>
      {f && (
        <Modal title={f} onClose={() => x('')}>
          {f === 'Remove key' ? (
            <>
              <p>
                {
                  'Remove this key from the local preview? No command will be sent to the phone.'
                }
              </p>
              <Button
                kind={'danger'}
                onClick={() => {
                  ;(s(r, 'Removed'),
                    x(''),
                    k('Key removed from local preview.'))
                }}
              >
                {'Remove key'}
              </Button>
            </>
          ) : f === 'EMI details' ? (
            <>
              <p>
                {'Financed amount: '}
                {n1(Math.max(0, Number(d.price || 0) - Number(d.down || 0)))}
                {' · '}
                {d.months || 6}
                {' monthly installments'}
              </p>
              {createInstallmentSchedule(
                d.price || 9000,
                d.down || 0,
                Number(d.months || 6),
                d.date || '2026-12-01',
              ).map((M) => (
                <div className={'schedule-row'} key={M.date}>
                  <span>{M.date}</span>
                  <strong>{n1(M.amount)}</strong>
                </div>
              ))}
            </>
          ) : (
            <>
              <p className={'notice'}>
                {
                  'Sample device information. Live device sync is not connected.'
                }
              </p>
              {(f === 'SIM Details'
                ? ['SIM 1 · 9897898778 · Jio', 'SIM 2 · 9955667789 · Airtel']
                : f === 'Phone Book'
                  ? ['Rahul · 9876501010', 'Home · 9876501020']
                  : f === 'Call History'
                    ? [
                        'Incoming · 9876501010 · 10:30 AM',
                        'Outgoing · 9876501020 · 9:10 AM',
                      ]
                    : [
                        'EMI reminder · Your installment is due.',
                        'Payment received · Thank you.',
                      ]
              ).map((M) => (
                <p className={'list-item'} key={M}>
                  {M}
                </p>
              ))}
            </>
          )}
        </Modal>
      )}
    </>
  )
}

export { CustomerDetails }
