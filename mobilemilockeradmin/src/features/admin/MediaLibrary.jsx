import { useState } from 'react'
import { AdminRecordList } from './AdminRecords.jsx'
import { sendJson } from '../../shared/api.js'
import { encodeFile } from '../../shared/storage.js'

export function MediaLibrary() {
  const [revision, setRevision] = useState(0)
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  async function upload(event) {
    event.preventDefault()
    const form = event.currentTarget
    const file = form.elements.file.files[0]
    if (!file || file.size > 5 * 1024 * 1024) { setMessage('Choose an image under 5 MB.'); return }
    setPending(true)
    setMessage('')
    try {
      const { record } = await sendJson('/api/media', { name: file.name, alt: form.elements.alt.value, data: await encodeFile(file) })
      setMessage('Uploaded: ' + record.url)
      form.reset()
      setRevision(value => value + 1)
    } catch (error) { setMessage(error.message) } finally { setPending(false) }
  }
  return <><AdminRecordList key={revision} moduleKey="media" /><form className="cat-card" onSubmit={upload}><h2>Upload image</h2><label className="field">PNG, JPEG or WebP, up to 5 MB<input name="file" type="file" accept="image/png,image/jpeg,image/webp" required /></label><label className="field">Alternative text<input name="alt" /></label><button className="btn" disabled={pending}>{pending ? 'Uploading…' : 'Upload'}</button>{message && <p role="status">{message}</p>}</form></>
}
