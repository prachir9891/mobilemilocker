import * as React from 'react'
import { Link } from 'react-router-dom'
import { assetBase } from '../operations/fixtures.js'
import { requestJson } from '../../shared/api.js'
import {
  useWorkspace,
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
  Modal,
} from '../../shared/components.jsx'

function AccountProfile() {
  const { profile: r, setProfile: d, notify: h, logout: s } = useWorkspace(),
    [k, f] = React.useState(!1),
    [x, M] = React.useState(!1),
    [drafts, setDrafts] = React.useState([])

  React.useEffect(() => {
    const controller = new AbortController()
    requestJson('/api/collections/enrollments', { signal: controller.signal })
      .then(({ records = [] }) => setDrafts(records))
      .catch(() => {})
    return () => controller.abort()
  }, [])
  return (
    <>
      <PageHeading
        title={'My Account'}
        sub={'Your shop, your profile, your workspace.'}
      />
      <div className={'account-hero'}>
        <img src={assetBase + 'retailer_profile.jpg'} alt={r.name} />
        <div className={'grow'}>
          <span className={'pill'}>{'RETAILER'}</span>
          <h1>{r.name}</h1>
          <p>{r.shop}</p>
          <span>
            <Icon name={'MapPin'} size={17} />
            {r.address}
          </span>
        </div>
        <Button kind={'light'} icon={'Pencil'} onClick={() => f(!0)}>
          {'Edit profile'}
        </Button>
      </div>
      <div className={'account-grid'}>
        <Panel>
          <h2>{'Retailer information'}</h2>
          <dl>
            <dt>{'Retailer name'}</dt>
            <dd>{r.name}</dd>
            <dt>{'Shop name'}</dt>
            <dd>{r.shop}</dd>
            <dt>{'Mobile'}</dt>
            <dd>{r.mobile}</dd>
            <dt>{'Address'}</dt>
            <dd>{r.address}</dd>
          </dl>
        </Panel>
        <Link className={'kyc-banner'} to={'/kyc'}>
          <span className={'setup-icon'}>
            <Icon name={'ShieldCheck'} size={32} />
          </span>
          <h2>{'Complete your KYC'}</h2>
          <p>
            {
              'Keep your retailer documents in one secure place on this browser.'
            }
          </p>
          <span>
            {'Manage documents '}
            <Icon name={'ArrowRight'} size={18} />
          </span>
        </Link>
      </div>
      <div className={'account-grid'}>
        <Panel>
          <h2>Account</h2>
          <Link className="info-link" to="/credits">
            <Icon name="ShoppingCart" />
            Buy credits
            <Icon name="ChevronRight" />
          </Link>
          <button
            className={'info-link'}
            onClick={() =>
              h('Mobile EMI Locker · Retailer panel · Version 1.0.0')
            }
          >
            <Icon name={'Info'} />
            {'About Us'}
            <Icon name={'ChevronRight'} />
          </button>
          <button className={'info-link red'} onClick={() => M(!0)}>
            <Icon name={'LogOut'} />
            {'Logout'}
            <Icon name={'ChevronRight'} />
          </button>
        </Panel>
        <Panel>
          <h2>{'Saved customer records'}</h2>
          {drafts.length ? (
            drafts.map((p) => (
              <div className={'list-item'} key={p.id}>
                <strong>{p.name}</strong>
                <p>
                  {p.mobile}
                  {' · '}
                  {p.type || p.model}
                </p>
              </div>
            ))
          ) : (
            <div className={'empty small'}>
              <Icon name={'Files'} size={32} />
              <p>{'Saved enrollment records from MongoDB will appear here.'}</p>
              <Link to={'/qr'} className={'textbtn'}>
                {'Create a customer'}
              </Link>
            </div>
          )}
        </Panel>
      </div>
      {k && (
        <Modal title={'Edit profile'} onClose={() => f(!1)}>
          <form
            onSubmit={(p) => {
              p.preventDefault()
              const v = Object.fromEntries(new FormData(p.target))
              d(v)
              f(false)
            }}
          >
            {[
              ['name', 'Retailer name'],
              ['shop', 'Shop name'],
              ['mobile', 'Mobile number'],
              ['address', 'Address'],
            ].map(([p, v]) => (
              <Field
                label={v}
                name={p}
                defaultValue={r[p]}
                required={!0}
                pattern={p === 'mobile' ? '[0-9]{10}' : void 0}
                key={p}
              />
            ))}
            <Button>{'Save changes'}</Button>
          </form>
        </Modal>
      )}
      {x && (
        <Modal title={'Logout'} onClose={() => M(!1)}>
          <p>{'Sign out of your retailer workspace?'}</p>
          <Button onClick={s}>{'Logout'}</Button>
        </Modal>
      )}
    </>
  )
}

export { AccountProfile }
