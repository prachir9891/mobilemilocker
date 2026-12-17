import * as React from 'react'
import { n1 } from './fixtures.js'
import { requestJson, sendJson } from '../../shared/api.js'
import { RecordPayment } from './RecordPayment.jsx'
import {
  Button,
  Icon,
  Field,
  PageHeading,
  Panel,
  Modal,
} from '../../shared/components.jsx'

function PaymentHistory() {
  const [records, setRecords] = React.useState([])
  const [editing, setEditing] = React.useState(null)
  const [removing, setRemoving] = React.useState(null)
  const [deleting, setDeleting] = React.useState(false)
  const [error, setError] = React.useState('')
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const controller = new AbortController()
    requestJson('/api/collections/payments', { signal: controller.signal })
      .then(({ records: saved }) => setRecords(saved))
      .catch((reason) => {
        if (!controller.signal.aborted) setError(reason.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  const total = records.reduce((sum, row) => sum + row.amount, 0)
  const settledTotal = records.reduce(
    (sum, row) => sum + (row.settled ? row.amount : 0),
    0,
  )
  const [r, d] = React.useState(''),
    [h, s] = React.useState('All'),
    [k, f] = React.useState('All'),
    [x, M] = React.useState(''),
    [p, v] = React.useState(''),
    [m, y] = React.useState(null),
    L = records.filter(
      (w) =>
        (w.name.toLowerCase().includes(r.toLowerCase()) ||
          w.mobile.includes(r)) &&
        (h === 'All' || w.device === h) &&
        (k === 'All' || (k === 'Settled') === w.settled) &&
        (!x || w.date >= x) &&
        (!p || w.date <= p),
    )
  return (
    <>
      <PageHeading
        title={'Payment'}
        sub="Review recorded payments and their settlement status."
      >
        <Button icon="Plus" disabled={loading} onClick={() => setEditing({})}>
          Record payment
        </Button>
      </PageHeading>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <div className={'payment-hero'}>
        <div>
          <span>
            <Icon name={'Wallet'} />
            {' EMI Collections'}
          </span>
          <h1>{n1(total)}</h1>
          <p>{'Total recorded payments'}</p>
        </div>
        <div className={'payment-total'}>
          <Icon name={'BadgeCheck'} />
          <strong>{n1(settledTotal)}</strong>
          <span>{'Settled to retailer'}</span>
        </div>
        <div className={'payment-total'}>
          <Icon name={'Clock'} />
          <strong>{n1(total - settledTotal)}</strong>
          <span>{'Pending settlement'}</span>
        </div>
      </div>
      <Panel>
        <div className={'toolbar'}>
          <label className={'search'}>
            <Icon name={'Search'} />
            <input
              aria-label={'Search transactions'}
              value={r}
              onChange={(w) => d(w.target.value)}
              placeholder={'Search customer name or mobile'}
            />
          </label>
          <div className={'chips'}>
            {['All', 'Android', 'iPhone'].map((w) => (
              <button
                className={h === w ? 'selected' : ''}
                onClick={() => s(w)}
                key={w}
              >
                {w === 'All' ? 'All Phones' : w + ' EMI'}
              </button>
            ))}
          </div>
        </div>
        <div className={'toolbar'}>
          <div className={'segments'}>
            {['All', 'Settled', 'Pending'].map((w) => (
              <button
                className={k === w ? 'selected' : ''}
                onClick={() => f(w)}
                key={w}
              >
                {w}
              </button>
            ))}
          </div>
          <div className={'date-range'}>
            <Field
              label={'From date'}
              type={'date'}
              value={x}
              max={p || void 0}
              onChange={(w) => M(w.target.value)}
            />
            <Field
              label={'To date'}
              type={'date'}
              value={p}
              min={x || void 0}
              onChange={(w) => v(w.target.value)}
            />
            {(x || p) && (
              <button
                aria-label={'Clear date range'}
                className={'iconbtn'}
                onClick={() => {
                  ;(M(''), v(''))
                }}
              >
                <Icon name={'X'} />
              </button>
            )}
          </div>
        </div>
      </Panel>
      <div className={'row between list-heading'}>
        <div>
          <h2>{'Transaction History'}</h2>
          <p>
            {'Showing '}
            {n1(L.reduce((w, z) => w + z.amount, 0))}
            {' · Payment date'}
          </p>
        </div>
        <span>
          {L.length}
          {' payments'}
        </span>
      </div>
      <div className={'transaction-grid'}>
        {L.map((w) => (
          <button
            className={'panel transaction'}
            onClick={() => y(w)}
            key={w.id}
          >
            <div className={'row'}>
              <span
                className={
                  'mini-icon ' + (w.device === 'iPhone' ? 'violet' : 'blue')
                }
              >
                <Icon name={'Smartphone'} />
              </span>
              <div className={'grow'}>
                <h3>{w.name}</h3>
                <p>{w.mobile}</p>
              </div>
              <strong className={'amount'}>{n1(w.amount)}</strong>
            </div>
            <p className={'debit'}>
              <Icon name={'RefreshCw'} size={17} />
              {'Recorded · '}
              {new Date(w.date + 'T12:00:00').toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
            <div className={'row between transaction-bottom'}>
              <span>
                {w.device}
                {' EMI'}
              </span>
              <span
                className={
                  'status-badge ' + (w.settled ? 'settled' : 'pending')
                }
              >
                <Icon name={w.settled ? 'BadgeCheck' : 'Clock'} size={16} />
                {w.settled ? 'Settled' : 'Pending settlement'}
              </span>
            </div>
          </button>
        ))}
      </div>
      {!L.length && !loading && (
        <div className={'empty'}>
          <h3>{'No transactions match'}</h3>
          <p>
            {records.length
              ? 'Change your filters or date range.'
              : 'Record a payment to begin tracking collections.'}
          </p>
        </div>
      )}
      {m && (
        <Modal title={'Payment details'} onClose={() => y(null)}>
          <dl>
            {Object.entries({
              Customer: m.name,
              Mobile: m.mobile,
              Amount: n1(m.amount),
              'Payment date': m.date,
              Device: m.device,
              Settlement: m.settled
                ? 'Settled to retailer'
                : 'Pending settlement',
              Reference: m.id,
            }).map(([w, z]) => (
              <React.Fragment key={w}>
                <dt>{w}</dt>
                <dd>{z}</dd>
              </React.Fragment>
            ))}
          </dl>
          <Button
            icon="Pencil"
            onClick={() => {
              setEditing(m)
              y(null)
            }}
          >
            Edit payment
          </Button>
          <Button kind="secondary" icon="Trash2" onClick={() => { setRemoving(m); y(null) }}>
            Delete payment
          </Button>
        </Modal>
      )}
      {removing && (
        <Modal title="Delete payment" onClose={() => setRemoving(null)}>
          <p>Delete the payment record for {removing.name} of {n1(removing.amount)}?</p>
          {error && <p role="alert">{error}</p>}
          <div className="row">
            <Button kind="secondary" onClick={() => setRemoving(null)}>Cancel</Button>
            <Button disabled={deleting} onClick={async () => {
              setDeleting(true)
              setError('')
              try {
                await sendJson('/api/collections/payments?id=' + encodeURIComponent(removing.id), {}, 'DELETE')
                setRecords(current => current.filter(record => record.id !== removing.id))
                setRemoving(null)
              } catch (failure) { setError(failure.message) } finally { setDeleting(false) }
            }}>Delete</Button>
          </div>
        </Modal>
      )}
      {editing && (
        <RecordPayment
          payment={editing.id ? editing : undefined}
          onClose={() => setEditing(null)}
          onSave={(saved) => {
            setRecords((current) =>
              current.some(({ id }) => id === saved.id)
                ? current.map((record) =>
                    record.id === saved.id ? saved : record,
                  )
                : [saved, ...current],
            )
            setEditing(null)
          }}
        />
      )}
    </>
  )
}

export { PaymentHistory }
