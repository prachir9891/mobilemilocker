import { AdminRecordList } from '../admin/AdminRecords.jsx'
import * as React from 'react'
import { Link } from 'react-router-dom'
import { n1 } from './fixtures.js'
import { submitWorkspaceRecord } from '../../shared/api.js'
import { useRetailerCredits } from './useRetailerCredits.js'
import {
  useWorkspace,
  Icon,
  Button,
  PageHeading,
  Panel,
  Modal,
} from '../../shared/components.jsx'

function CreditPackages() {
  const [revision, setRevision] = React.useState(0)
  const [r, d] = React.useState(null)
  const { notify } = useWorkspace()
  const credits = useRetailerCredits(revision)
  return (
    <>
      <Link className={'back'} to={'/cibil'}>
        <Icon name={'ArrowLeft'} />
        {'CIBIL Score'}
      </Link>
      <PageHeading title={'Buy Credits'} showEyebrow={!1}>
        <span className={'pill'}>
          {credits === null ? 'Loading credits…' : credits + ' available credits'}
        </span>
      </PageHeading>
      <div className={'plans'}>
        {['Starter', 'Growth', 'Professional', 'Business'].map((h, s) => (
          <Panel className={'plan ' + (s === 2 ? 'popular' : '')} key={h}>
            {s === 2 && (
              <span className={'popular-tag'}>{'POPULAR CHOICE'}</span>
            )}
            <span className={'setup-icon gradient-' + s}>
              <Icon name={['Zap', 'TrendingUp', 'Crown', 'Building2'][s]} />
            </span>
            <h2>{h}</h2>
            <p>
              {[5, 10, 25, 50][s]}
              {' CIBIL check credits'}
            </p>
            <h1>{n1([250, 450, 1e3, 1750][s])}</h1>
            <small>{'One-time pack price'}</small>
            <ul>
              <li>
                <Icon name={'Check'} />
                {'Customer credit checks'}
              </li>
              <li>
                <Icon name={'Check'} />
                {'Simple credit tracking'}
              </li>
              <li>
                <Icon name={'Check'} />
                {'Retailer support'}
              </li>
            </ul>
            <Button kind={'wide'} onClick={() => d(s)}>
              {'Buy now'}
              <Icon name={'ArrowRight'} size={18} />
            </Button>
          </Panel>
        ))}
      </div>
      {r !== null && (
        <Modal title={'Credit purchase'} onClose={() => d(null)}>
          <span className={'setup-icon gradient-3'}>
            <Icon name={'Wallet'} size={30} />
          </span>
          <h3>
            {['Starter', 'Growth', 'Professional', 'Business'][r]}
            {' · '}
            {n1([250, 450, 1e3, 1750][r])}
          </h3>
          <p>
            Save a purchase request for this plan. Online payment requires a
            connected provider.
          </p>
          <Button
            onClick={async () => {
              try {
                await submitWorkspaceRecord('orders', {
                  package: ['Starter', 'Growth', 'Professional', 'Business'][r],
                  amount: [250, 450, 1000, 1750][r],
                  status: 'pending',
                })
                notify('Purchase request saved.')
                setRevision(value => value + 1)
                d(null)
              } catch (error) {
                notify(error.message)
              }
            }}
          >
            Save purchase request
          </Button>
        </Modal>
      )}
      <AdminRecordList key={revision} moduleKey="retailer-orders" />
    </>
  )
}

export { CreditPackages }
