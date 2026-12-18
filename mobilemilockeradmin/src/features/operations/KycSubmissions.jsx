import { useEffect, useState } from 'react'
import { requestJson, sendJson } from '../../shared/api.js'
import { encodeFile } from '../../shared/storage.js'
import { Button, Modal, Panel } from '../../shared/components.jsx'

export function KycSubmissions({ revision }) {
  const [records, setRecords] = useState([])
  const [version, refresh] = useState(0)
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    requestJson('/api/collections/kyc', { signal: controller.signal }).then(({ records }) => setRecords(records)).catch(error => { if (error.name !== 'AbortError') setError(error.message) })
    return () => controller.abort()
  }, [revision, version])
  async function save(event) {
    event.preventDefault()
    setPending(true)
    setError('')
    try {
      const files = event.currentTarget.elements
      const documents = await Promise.all(editing.documents.map(async (document, index) => {
        const file = files['document-' + index].files[0]
        if (!file) return document
        if (file.size > 10 * 1024 * 1024) throw new Error('Choose a file smaller than 10 MB.')
        return { ...document, name: file.name, data: await encodeFile(file) }
      }))
      await sendJson('/api/collections/kyc?id=' + encodeURIComponent(editing.id), { documents, status: 'pending' })
      setEditing(null)
      refresh(value => value + 1)
    } catch (failure) { setError(failure.message) } finally { setPending(false) }
  }
  async function remove() {
    setPending(true)
    setError('')
    try {
      await sendJson('/api/collections/kyc?id=' + encodeURIComponent(removing.id), {}, 'DELETE')
      setRemoving(null)
      refresh(value => value + 1)
    } catch (failure) { setError(failure.message) } finally { setPending(false) }
  }
  return <Panel><h2>Submitted KYC documents</h2>{error && <p className="notice" role="alert">{error}</p>}
    {!records.length ? <p>No KYC submissions yet.</p> : records.map(record => <div className="row between" key={record.id}>
      <span>{record.documents?.length || 0} documents · {record.status || 'pending'}</span>
      <div className="row"><button className="admin-record-action" onClick={() => setEditing(record)}>Edit</button><button className="admin-record-action" onClick={() => setRemoving(record)}>Delete</button></div>
    </div>)}
    {editing && <Modal title="Replace KYC documents" onClose={() => setEditing(null)}><form onSubmit={save}>
      <p>Choose replacement files for the documents you want to update. The submission will be marked pending for review.</p>
      {(editing.documents || []).map((document, index) => <label className="field" key={index}>{document.label} · {document.name}<input type="file" name={'document-' + index} accept="image/*,application/pdf" /></label>)}
      {error && <p role="alert">{error}</p>}<Button disabled={pending}>Save changes</Button>
    </form></Modal>}
    {removing && <Modal title="Delete KYC submission" onClose={() => setRemoving(null)}><p>Delete this KYC submission and its stored documents?</p>{error && <p role="alert">{error}</p>}<div className="row"><Button kind="secondary" onClick={() => setRemoving(null)}>Cancel</Button><Button disabled={pending} onClick={remove}>Delete</Button></div></Modal>}
  </Panel>
}
