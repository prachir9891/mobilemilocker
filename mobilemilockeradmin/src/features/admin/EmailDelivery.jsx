import { useEffect, useState } from 'react'
import { requestJson, sendJson } from '../../shared/api.js'
import { PageHeading, Panel, Button, Modal } from '../../shared/components.jsx'

export function EmailDelivery() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [revision, reload] = useState(0)
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [pending, setPending] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    requestJson('/api/email', { signal: controller.signal }).then(setData).catch(error => { if (error.name !== 'AbortError') setError(error.message) })
    return () => controller.abort()
  }, [revision])
  async function change(item, method, body = {}) {
    setPending(true)
    setError('')
    try {
      await sendJson('/api/email?id=' + encodeURIComponent(item.id), body, method)
      setEditing(null)
      setRemoving(null)
      reload(value => value + 1)
    } catch (failure) { setError(failure.message) } finally { setPending(false) }
  }
  return <>
    <PageHeading title="Email Delivery"><Button onClick={() => reload(value => value + 1)}>Refresh</Button></PageHeading>
    <Panel>{error && <p role="alert">{error}</p>}{data && <>
      <p>{data.enabled && data.configured ? 'Email delivery is enabled. Queued messages are processed automatically.' : 'Email delivery is disabled. Configure the email provider environment variables and enable delivery to send enquiry notifications.'}</p>
      <div className="login-history-scroll"><table className="login-history-table"><thead><tr><th>Recipient</th><th>Subject</th><th>Status</th><th>Attempts</th><th>Last error</th><th>Actions</th></tr></thead><tbody>
        {data.records.map(item => <tr key={item.id}><td>{item.recipient}</td><td>{item.subject}</td><td>{item.state}</td><td>{item.attempts}</td><td>{item.last_error || '—'}</td><td><div className="row">
          {item.state === 'failed' && <button className="admin-record-action" onClick={() => change(item, 'POST')}>Retry</button>}
          {item.state !== 'sent' && <button className="admin-record-action" onClick={() => setEditing(item)}>Edit</button>}
          <button className="admin-record-action" onClick={() => setRemoving(item)}>Delete</button>
        </div></td></tr>)}
      </tbody></table>{!data.records.length && <p>No email deliveries have been queued.</p>}</div>
    </>}</Panel>
    {editing && <Modal title="Edit queued email" onClose={() => setEditing(null)}><form onSubmit={event => { event.preventDefault(); change(editing, 'PUT', Object.fromEntries(new FormData(event.currentTarget))) }}>
      <label className="field">Recipient<input name="recipient" type="email" defaultValue={editing.recipient} required /></label>
      <label className="field">Subject<input name="subject" defaultValue={editing.subject} required /></label>
      <label className="field">Message<textarea name="body" defaultValue={editing.body} rows={5} /></label>
      <Button disabled={pending}>Save changes</Button>
    </form></Modal>}
    {removing && <Modal title="Delete email record" onClose={() => setRemoving(null)}><p>Delete the email record for {removing.recipient}?</p><div className="row"><Button kind="secondary" onClick={() => setRemoving(null)}>Cancel</Button><Button disabled={pending} onClick={() => change(removing, 'DELETE')}>Delete</Button></div></Modal>}
  </>
}
