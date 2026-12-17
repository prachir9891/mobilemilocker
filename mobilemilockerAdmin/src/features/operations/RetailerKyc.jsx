import { KycSubmissions } from './KycSubmissions.jsx'
import * as React from 'react'
import { Link } from 'react-router-dom'
import { requestJson, submitWorkspaceRecord } from '../../shared/api.js'
import {
  useWorkspace,
  Icon,
  Button,
  PageHeading,
  Panel,
} from '../../shared/components.jsx'
import { DocumentUpload } from './DocumentUpload.jsx'

const requiredDocs = [
  'Identity Proof Front',
  'Identity Proof Back',
  'PAN Card',
  'Shop Proof',
  'Bank Account Proof',
]

function RetailerKyc() {
  const [revision, setRevision] = React.useState(0)
  const [docs, setDocs] = React.useState(() => requiredDocs.map(() => null))
  const { notify: s } = useWorkspace()

  React.useEffect(() => {
    const controller = new AbortController()
    requestJson('/api/collections/kyc', { signal: controller.signal })
      .then(({ records = [] }) => {
        const latest = records[0]
        if (!latest?.documents?.length) return
        setDocs((current) =>
          requiredDocs.map((label, idx) => {
            if (current[idx]) return current[idx]
            const found = latest.documents.find((d) => d.label === label)
            return found ? { name: found.name || label, data: found.data || 'saved' } : null
          }),
        )
      })
      .catch(() => {})
    return () => controller.abort()
  }, [revision])

  const uploadedCount = docs.filter(Boolean).length

  return (
    <>
      <Link className={'back'} to={'/account'}>
        <Icon name={'ArrowLeft'} />
        {'My Account'}
      </Link>
      <PageHeading
        title={'Retailer KYC'}
        sub={'Upload your documents for your retailer profile in MongoDB.'}
      />
      <Panel>
        <div className={'row between'}>
          <h2>{'Document checklist'}</h2>
          <span className={'pill'}>
            {uploadedCount}
            {' / 5 uploaded'}
          </span>
        </div>
        <div className={'progress'}>
          <span
            style={{
              width: (uploadedCount / 5) * 100 + '%',
            }}
          />
        </div>
        <p className={'notice'}>
          {'Upload the required files, then submit them to save in MongoDB for workspace review.'}
        </p>
        <div className={'upload-grid'}>
          {requiredDocs.map((k, f) => (
            <DocumentUpload
              label={k}
              initialName={docs[f]?.name || ''}
              onChange={(fileEntry) =>
                setDocs((M) => M.map((p, v) => (f === v ? fileEntry : p)))
              }
              key={k}
            />
          ))}
        </div>
        <Button
          disabled={docs.some((k) => !k)}
          icon={'ShieldCheck'}
          onClick={async () => {
            try {
              const documents = requiredDocs.map((label, index) => {
                const entry = docs[index]
                if (!entry?.data) {
                  throw new Error('Upload ' + label + ' before submitting.')
                }
                return { label, name: entry.name, data: entry.data }
              })
              await submitWorkspaceRecord('kyc', {
                documents,
                status: 'pending',
              })
              s('Documents submitted to MongoDB for workspace review.')
              setRevision((value) => value + 1)
            } catch (error) {
              s(error.message)
            }
          }}
        >
          {'Submit documents'}
        </Button>
      </Panel>
      <KycSubmissions revision={revision} />
    </>
  )
}

export { RetailerKyc }
