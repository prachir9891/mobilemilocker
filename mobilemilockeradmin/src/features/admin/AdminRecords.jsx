import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requestJson, sendJson } from '../../shared/api.js'
import { encodeFile } from '../../shared/storage.js'
import {
  Button,
  Icon,
  Modal,
  PageHeading,
  Panel,
  useWorkspace,
} from '../../shared/components.jsx'
import { adminEditors, adminModules } from './schema.js'

const limit = 20
const endpointFor = (key, schema) =>
  schema.endpoint || '/api/collections/' + (schema.collection || key)
const recordUrl = (endpoint, id) =>
  id ? endpoint + '?id=' + encodeURIComponent(id) : endpoint

function canWriteModule(permissions, moduleKey, schema) {
  if (!permissions || permissions.isAdmin) return true
  const canWrite = permissions.canWrite ?? permissions.scope !== 'Read only'
  if (!canWrite) return false
  const collectionKey =
    schema.collection || (moduleKey === 'admin-list' ? 'staff' : moduleKey)
  const allowed = permissions.modules || []
  if (collectionKey === 'staff' || collectionKey === 'roles' || collectionKey === 'settings') {
    return false
  }
  return allowed.includes('*') || allowed.includes('all') || allowed.includes(collectionKey)
}

function ImageField({ name, label, defaultValue }) {
  const [value, setValue] = useState(defaultValue || '')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  useEffect(() => {
    setValue(defaultValue || '')
  }, [defaultValue])

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      const dataUrl = await encodeFile(file)
      const saved = await sendJson('/api/collections/media', {
        name: file.name,
        url: dataUrl,
        alt: file.name.replace(/\.[^.]+$/, ''),
        type: file.type || 'image/*',
        size: String(file.size || ''),
      })
      setValue(saved?.record?.url || dataUrl)
    } catch (err) {
      setUploadError(err.message || 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="field sm:col-span-2">
      <span>{label}</span>
      <input
        type="text"
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="/reference/site/images/... or https://..."
      />
      <div className="row mt-2" style={{ alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <input
          type="file"
          accept="image/*"
          aria-label={'Upload ' + label}
          onChange={handleFileChange}
          disabled={uploading}
        />
        {uploading && <small className="muted">Uploading image…</small>}
        {value && (
          <img
            src={value}
            alt={label}
            style={{
              height: '44px',
              width: 'auto',
              maxWidth: '120px',
              objectFit: 'contain',
              borderRadius: '6px',
              border: '1px solid #d7e3ee',
              background: '#fff',
              padding: '2px',
            }}
          />
        )}
      </div>
      {uploadError && (
        <small className="notice" role="alert">
          {uploadError}
        </small>
      )}
    </div>
  )
}

function RecordForm({ schema, record, submit, cancel }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function save(event) {
    event.preventDefault()
    setPending(true)
    setError('')
    try {
      const form = event.currentTarget
      const values = Object.fromEntries(new FormData(form))
      for (const field of schema.fields) {
        if (field.type === 'checkbox') {
          values[field.key] = Boolean(form.elements[field.key]?.checked)
        } else if (field.type === 'number') {
          const raw = values[field.key]
          values[field.key] = raw === '' || raw == null ? '' : Number(raw)
        }
      }
      await submit(values)
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="cat-card" onSubmit={save}>
      <div className="cat-card-heading">
        <span className="cat-number">
          <Icon name="FileText" size={17} />
        </span>
        <div>
          <h2>{record?.id ? 'Edit details' : 'Details'}</h2>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {schema.fields.filter(field => !(field.key === 'parent' && record?.originalUrl)).map(
          ({ key, label, type, options, required, createRequired, readOnly, pattern }) =>
            type === 'image' ? (
              <ImageField
                key={key}
                name={key}
                label={label}
                defaultValue={record?.[key]}
              />
            ) : (
              <label
                className={`field ${type === 'textarea' ? 'sm:col-span-2' : ''}`}
                key={key}
              >
                <span>{label}</span>
                {type === 'textarea' ? (
                  <textarea rows={5} name={key} defaultValue={record?.[key]} />
                ) : type === 'select' ? (
                  <select
                    name={key}
                    aria-label={label}
                    defaultValue={record?.[key] || options[0]}
                  >
                    {options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : type === 'checkbox' ? (
                  <input
                    type="checkbox"
                    name={key}
                    defaultChecked={Boolean(record?.[key])}
                    style={{ width: '18px', height: '18px' }}
                  />
                ) : (
                  <input
                    type={type}
                    name={key}
                    pattern={pattern}
                    readOnly={readOnly}
                    required={required || (createRequired && !record?.id)}
                    defaultValue={type === 'password' ? undefined : record?.[key]}
                  />
                )}
              </label>
            ),
        )}
      </div>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <div className="row mt-4">
        <Button type="button" kind="secondary" onClick={cancel}>
          Cancel
        </Button>
        <Button type="submit" icon="Save" disabled={pending}>
          {pending
            ? 'Saving…'
            : record?.id
              ? 'Save changes'
              : 'Create ' + schema.name}
        </Button>
      </div>
    </form>
  )
}

function format(value, key, type) {
  if (type === 'checkbox') return value ? 'Yes' : 'No'
  if (!value) return '—'
  if (type === 'image') {
    return (
      <img
        src={value}
        alt=""
        style={{
          height: '32px',
          width: 'auto',
          maxWidth: '72px',
          objectFit: 'contain',
          borderRadius: '4px',
        }}
      />
    )
  }
  if (key === 'at')
    return new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  if (key === 'url' && /^(\/|https:\/\/)/.test(value)) return <a href={value} target="_blank" rel="noreferrer">{value}</a>
  return value
}

export function AdminRecordList({ moduleKey, onChanged }) {
  const schema = adminModules[moduleKey]
  const { permissions } = useWorkspace() || {}
  const writable = !schema.readOnly && canWriteModule(permissions, moduleKey, schema)
  const [records, setRecords] = useState([])
  const [record, setRecord] = useState(null)
  const [selectedId, setSelectedId] = useState('')
  const [remove, setRemove] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [revision, reload] = useState(0)
  const [loading, setLoading] = useState(true)
  const [reordering, setReordering] = useState(false)
  const endpoint = endpointFor(moduleKey, schema)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    requestJson(endpoint, { signal: controller.signal })
      .then((result) => setRecords(result.records))
      .catch((error) => {
        if (error.name !== 'AbortError') setError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [endpoint, revision])

  const columns = schema.fields.filter(
    ({ type }) => !['textarea', 'password'].includes(type),
  )
  const results = records.filter((entry) =>
    columns.some(({ key }) =>
      String(entry[key] || '')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    ),
  )
  const pages = Math.max(1, Math.ceil(results.length / limit))
  const currentPage = Math.min(page, pages)
  const selected = records.find((entry) => entry.id === selectedId)
  const orderFieldName = schema.fields.some((f) => f.key === 'displayOrder')
    ? 'displayOrder'
    : 'order'

  async function moveRecord(id, delta) {
    if (!schema.orderable || !writable || reordering) return
    const index = records.findIndex((item) => item.id === id)
    const target = index + delta
    if (index < 0 || target < 0 || target >= records.length) return
    const next = [...records]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    setReordering(true)
    setError('')
    try {
      await Promise.all(
        next.map((item, position) => {
          const nextOrder = position + 1
          if (Number(item[orderFieldName]) === nextOrder && item.id !== id && item.id !== next[index]?.id) {
            return Promise.resolve()
          }
          return sendJson(recordUrl(endpoint, item.id), {
            ...item,
            [orderFieldName]: nextOrder,
          })
        }),
      )
      reload((value) => value + 1)
      onChanged?.()
    } catch (err) {
      setError(err.message || 'Could not reorder items.')
    } finally {
      setReordering(false)
    }
  }

  return (
    <>
      <PageHeading title={schema.title} showEyebrow={false}>
        {writable && !schema.existingOnly && moduleKey !== 'media' &&
          (schema.createRoute ? (
            <Link to={schema.createRoute} className="btn">
              <Icon name="Plus" />
              Add {schema.name}
            </Link>
          ) : (
            <Button icon="Plus" onClick={() => setRecord({})}>
              Add {schema.name}
            </Button>
          ))}
      </PageHeading>
      <Panel className="login-history-panel">
        <div className="row between flex-wrap">
          <label className="search">
            <Icon name="Search" size={18} />
            <input
              aria-label={'Search ' + schema.title.toLowerCase()}
              value={query}
              placeholder="Search…"
              onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }}
            />
          </label>
          <button
            className="iconbtn"
            type="button"
            aria-label="Refresh records"
            onClick={() => reload(revision + 1)}
          >
            <Icon name="RefreshCw" size={18} />
          </button>
          {moduleKey === 'media' && writable && (
            <div className="row">
              <Button kind="secondary" icon="Pencil" disabled={!selected} onClick={() => setRecord(selected)}>
                Edit
              </Button>
              <Button kind="secondary" icon="Trash2" disabled={!selected} onClick={() => { setDeleteError(''); setRemove(selected) }}>
                Delete
              </Button>
            </div>
          )}
        </div>
        {moduleKey === 'media' && <p className="muted">{records.length ? 'Select an image to edit its details or delete it.' : 'Upload an image to enable Edit and Delete.'}</p>}
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        <div className="login-history-scroll">
          <table className="login-history-table">
            <thead>
              <tr>
                {moduleKey === 'media' && <th scope="col">Select</th>}
                {columns.map(({ key, label }) => (
                  <th key={key}>{label}</th>
                ))}
                {writable && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {results
                .slice((currentPage - 1) * limit, currentPage * limit)
                .map((entry) => {
                  const fullIndex = records.findIndex((item) => item.id === entry.id)
                  return (
                  <tr key={entry.id}>
                    {moduleKey === 'media' && <td><input type="radio" name="selected-media" aria-label={'Select ' + (entry.name || 'image')} checked={selectedId === entry.id} onChange={() => setSelectedId(entry.id)} /></td>}
                    {columns.map(({ key, type }) => (
                      <td key={key}>{format(entry[key], key, type)}</td>
                    ))}
                    {writable && (
                      <td>
                        <div className="row">
                          {schema.orderable && !query.trim() && (
                            <>
                              <button
                                className="admin-record-action"
                                type="button"
                                disabled={reordering || fullIndex <= 0}
                                aria-label={'Move up ' + (entry.name || entry.title || schema.name)}
                                onClick={() => moveRecord(entry.id, -1)}
                              >
                                <Icon name="ArrowUp" size={15} />
                              </button>
                              <button
                                className="admin-record-action"
                                type="button"
                                disabled={reordering || fullIndex >= records.length - 1}
                                aria-label={'Move down ' + (entry.name || entry.title || schema.name)}
                                onClick={() => moveRecord(entry.id, 1)}
                              >
                                <Icon name="ArrowDown" size={15} />
                              </button>
                            </>
                          )}
                          <button
                            className="admin-record-action"
                            type="button"
                            aria-label={'Edit ' + (entry.name || entry.title || schema.name)}
                            onClick={() => setRecord(entry)}
                          >
                            <Icon name="Pencil" size={16} />
                            <span>Edit</span>
                          </button>
                          {schema.removable !== false && (
                            <button
                              className="admin-record-action"
                              type="button"
                              aria-label={'Delete ' + (entry.name || entry.title || schema.name)}
                              onClick={() => { setDeleteError(''); setRemove(entry) }}
                            >
                              <Icon name="Trash2" size={16} />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                )})}
              {!results.length && (
                <tr>
                  <td colSpan={columns.length + (writable ? 1 : 0) + (moduleKey === 'media' ? 1 : 0)}>
                    <div className="password-empty" role="status">
                      <Icon name="LayoutPanelTop" size={30} />
                      <h3>{loading ? 'Loading…' : 'No records found'}</h3>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="login-pagination">
            <span>
              Page {currentPage} of {pages}
            </span>
            <div className="row">
              <Button
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </Button>
              <Button
                disabled={currentPage === pages}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Panel>
      {record && (
        <Modal
          title={record.id ? 'Edit ' + schema.name : 'Add ' + schema.name}
          onClose={() => setRecord(null)}
        >
          <RecordForm
            schema={schema}
            record={record}
            cancel={() => setRecord(null)}
            submit={async (values) => {
              if (moduleKey === 'retailer-orders') values.amount = { Starter: 250, Growth: 450, Professional: 1000, Business: 1750 }[values.package]
              await sendJson(recordUrl(endpoint, record.id), values)
              setRecord(null)
              reload(revision + 1)
              onChanged?.()
            }}
          />
        </Modal>
      )}
      {remove && (
        <Modal title={'Delete ' + schema.name} onClose={() => setRemove(null)}>
          <p>{moduleKey === 'seo' ? 'Clear the SEO fields for ' + (remove.name || remove.slug) + '?' : 'Delete ' + (remove.name || remove.title || schema.name) + '?'}</p>
          {deleteError && <p className="notice" role="alert">{deleteError}</p>}
          <div className="row">
            <Button kind="secondary" disabled={deleting} onClick={() => setRemove(null)}>
              Cancel
            </Button>
            <Button
              disabled={deleting}
              onClick={async () => {
                setDeleting(true)
                setDeleteError('')
                try {
                  await sendJson(recordUrl(endpoint, remove.id), {}, 'DELETE')
                  if (remove.id === selectedId) setSelectedId('')
                  reload(revision + 1)
                  onChanged?.()
                  setRemove(null)
                } catch (error) {
                  setDeleteError(error.message)
                } finally {
                  setDeleting(false)
                }
              }}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}

export function AdminRecordEditor({ editorKey }) {
  const navigate = useNavigate()
  const [list, title] = adminEditors[editorKey]
  const schema = adminModules[list]
  const back = () => navigate('/admin/' + list)

  return (
    <>
      <PageHeading title={title} showEyebrow={false} />
      <RecordForm
        schema={schema}
        cancel={back}
        submit={async (values) => {
          await sendJson(endpointFor(list, schema), values)
          back()
        }}
      />
    </>
  )
}
