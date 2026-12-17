import { AdminRecordList } from '../admin/AdminRecords.jsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitWorkspaceRecord } from '../../shared/api.js'
import { useRetailerCredits } from './useRetailerCredits.js'
import {
  useWorkspace,
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
} from '../../shared/components.jsx'

function CreditCheck() {
  const [revision, setRevision] = useState(0)
  const { notify: r } = useWorkspace()
  const credits = useRetailerCredits(revision)
  return (
    <>
      <PageHeading title={'Check CIBIL Score'} showEyebrow={!1} />
      <div className={'cibil-banner'}>
        <Icon name={'Gauge'} size={48} />
        <div className={'grow'}>
          <h2>{'Customer Credit Check'}</h2>
          <p>
            {'Available credits: '}
            <strong>{credits === null ? 'Loading…' : credits}</strong>
          </p>
        </div>
        <Link to={'/credits'} className={'btn light'}>
          {'Buy credits'}
        </Link>
      </div>
      <Panel className={'narrow'}>
        <h2>{'Customer details'}</h2>
        <p>{'Enter details exactly as shown on the customer’s documents.'}</p>
        <form
          onSubmit={async (event) => {
            event.preventDefault()
            const data = Object.fromEntries(new FormData(event.currentTarget))
            try {
              await submitWorkspaceRecord('credit-requests', {
                name: data.name,
                mobile: data.mobile,
                panSuffix: data.pan.slice(-4),
                consent: true,
                status: 'pending-provider',
              })
              setRevision(value => value + 1)
              r(
                'Request recorded. A connected CIBIL provider is required to retrieve a score.',
              )
            } catch (error) {
              r(error.message)
            }
          }}
        >
          <div className={'form-grid'}>
            <Field label={'Customer full name'} name="name" required />
            <Field
              label={'Mobile number'}
              name="mobile"
              pattern={'[0-9]{10}'}
              maxLength={10}
              inputMode={'numeric'}
              required={!0}
            />
            <Field
              label={'PAN number'}
              name="pan"
              pattern={'[A-Z]{5}[0-9]{4}[A-Z]'}
              maxLength={10}
              required={!0}
              placeholder={'ABCDE1234F'}
              onInput={(d) => (d.target.value = d.target.value.toUpperCase())}
            />
            <Field
              label={'Date of birth'}
              name="birthdate"
              type={'date'}
              max={new Date().toLocaleDateString('en-CA')}
              required={!0}
            />
          </div>
          <label className={'check'}>
            <input type={'checkbox'} required={!0} />
            {'The customer has given permission for this credit check.'}
          </label>
          <Button kind={'wide'} icon={'Gauge'}>
            {'Check CIBIL score'}
          </Button>
        </form>
      </Panel>
      <AdminRecordList key={revision} moduleKey="retailer-credit-requests" />
    </>
  )
}

export { CreditCheck }
