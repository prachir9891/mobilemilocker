import { AdminRecordList } from '../admin/AdminRecords.jsx'
import { useCustomerDirectory } from './useCustomerDirectory.js'
import { PhoneBrand } from './PhoneBrand.jsx'
import * as React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  assetBase,
  sampleCustomers,
  AN,
  matchesCustomerTab,
} from './fixtures.js'
import {
  useWorkspace,
  Icon,
  Button,
  PageHeading,
  Panel,
} from '../../shared/components.jsx'

function Customers() {
  const [r] = useSearchParams(),
    [d, h] = React.useState(r.get('search') || ''),
    [s, k] = React.useState(0),
    [f, x] = React.useState(1),
    { statuses: M, updateStatus: p, notify: v } = useWorkspace()
  React.useEffect(() => {
    h(r.get('search') || '')
  }, [r])
  const { drafts: customers, loading, error, refresh } = useCustomerDirectory()
  const m = customers.filter(
    (y) =>
      matchesCustomerTab(y, s) &&
      [y.name, y.mobile, y.imei, y.imei2, y.brand, y.model].some((L) =>
        L.toLowerCase().includes(d.toLowerCase()),
      ),
  )
  return (
    React.useEffect(() => x(1), [d, s]),
    (
      <>
        <PageHeading
          title={'Customers'}
          sub={'Your customer relationships, in one place.'}
        >
          <Link className={'btn'} to={'/enroll/0'}>
            <Icon name={'UserPlus'} />
            {'New customer'}
          </Link>
        </PageHeading>
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        <div className={'summary-strip'}>
          <div>
            <Icon name={'Users'} />
            <strong>{customers.length.toLocaleString('en-IN')}</strong>
            <span>{'Total customers'}</span>
          </div>
          <div>
            <Icon name={'UserCheck'} />
            <strong>
              {customers
                .filter(({ category }) => category === 'active')
                .length.toLocaleString('en-IN')}
            </strong>
            <span>{'Active'}</span>
          </div>
          <div>
            <Icon name={'BadgeCheck'} />
            <strong>
              {customers
                .filter(({ category }) => category === 'completed')
                .length.toLocaleString('en-IN')}
            </strong>
            <span>{'EMI completed'}</span>
          </div>
        </div>
        <div className={'toolbar'}>
          <label className={'search'}>
            <Icon name={'Search'} />
            <input
              value={d}
              onChange={(y) => h(y.target.value)}
              placeholder={'Search name, mobile, IMEI or brand'}
              aria-label={'Search customers'}
            />
          </label>
          <label className={'filter'}>
            <Icon name={'ListFilter'} />
            <select
              aria-label={'Filter customers'}
              value={s}
              onChange={(y) => k(+y.target.value)}
            >
              {AN.map((y, L) => (
                <option value={L} key={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={'row between list-heading'}>
          <h2>{AN[s]}</h2>
          <span>
            {m.length.toLocaleString()}
            {' customers'}
          </span>
        </div>
        <div className={'customer-grid'}>
          {m.slice((f - 1) * 12, f * 12).map((y) => (
            <Panel className={'customer-card'} key={y.id}>
              <div className={'row top'}>
                <Link to={'/customers/' + y.id}>
                  <img
                    className={'avatar'}
                    src={assetBase + 'customer_avatar.png'}
                    alt={'Customer'}
                  />
                </Link>
                <div className={'grow'}>
                  <Link to={'/customers/' + y.id}>
                    <h3>{y.name}</h3>
                  </Link>
                  <p>
                    {'Mobile: '}
                    {y.mobile}
                  </p>
                  <small>
                    {y.isDraft
                      ? 'Draft saved ' +
                        new Date(y.createdAt).toLocaleDateString('en-IN')
                      : 'Enrolled on · 20 Aug 2026'}
                  </small>
                  <div className={'badges'}>
                    <span>{y.id}</span>
                    <span>
                      {y.keyType === 'standard'
                        ? 'NEW'
                        : y.keyType.toUpperCase()}
                    </span>
                  </div>
                </div>
                {y.isDraft ? (
                  <span className="pill">Draft</span>
                ) : (
                  <button
                    className={
                      'lock-status ' + (M[y.id] || y.status).toLowerCase()
                    }
                    onClick={() => {
                      if (y.category === 'completed') {
                        v(
                          'This customer has completed EMI. The key has been removed.',
                        )
                        return
                      }
                      const L =
                        (M[y.id] || y.status) === 'Locked'
                          ? 'Unlocked'
                          : 'Locked'
                      ;(p(y.id, L),
                        v(
                          'Local preview updated. No remote device command was sent.',
                        ))
                    }}
                    aria-label={'Toggle lock for ' + y.name}
                  >
                    <Icon
                      name={
                        (M[y.id] || y.status) === 'Locked'
                          ? 'LockKeyhole'
                          : y.status === 'Removed'
                            ? 'Trash2'
                            : 'LockKeyholeOpen'
                      }
                      size={28}
                    />
                    <span>{M[y.id] || y.status}</span>
                  </button>
                )}
              </div>
              <div className={'customer-bottom'}>
                <div>
                  <small>
                    {'IMEI 1: '}
                    {y.imei || '—'}
                  </small>
                  <small>
                    {'IMEI 2: '}
                    {y.imei2 || '—'}
                  </small>
                </div>
                <div className={'device-brand'}>
                  {y.brand ? (
                    <PhoneBrand brand={y.brand} />
                  ) : (
                    <Icon name="Smartphone" />
                  )}
                  <small>{y.model}</small>
                </div>
                <div className={'sync'}>
                  <strong>{'Last Sync'}</strong>
                  <small>
                    {y.isDraft ? 'Awaiting enrollment' : '20 Aug 2026 12:30 PM'}
                  </small>
                </div>
              </div>
            </Panel>
          ))}
        </div>
        {!m.length && !loading && (
          <div className={'empty'}>
            <Icon name={'SearchX'} size={40} />
            <h3>{'No customers found'}</h3>
            <p>{'Try a different search or filter.'}</p>
          </div>
        )}
        {m.length > 12 && (
          <div className={'pagination'}>
            <Button
              kind={'secondary'}
              disabled={f === 1}
              onClick={() => x(f - 1)}
            >
              {'Previous'}
            </Button>
            <span>
              {f}
              {' / '}
              {Math.ceil(m.length / 12)}
            </span>
            <Button
              kind={'secondary'}
              disabled={f >= Math.ceil(m.length / 12)}
              onClick={() => x(f + 1)}
            >
              {'Next'}
            </Button>
          </div>
        )}
      <AdminRecordList moduleKey="retailer-enrollments" onChanged={refresh} />
      </>
    )
  )
}

export { Customers }
