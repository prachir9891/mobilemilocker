import { randomUUID } from 'node:crypto'
import { isDbConnected } from '../../config/db.js'
import { History } from '../../models/admin/History.model.js'
import { getCollectionModel } from '../../models/admin/Record.model.js'
import { ApiError } from '../../utils/ApiError.js'
import { memoryStore } from '../../utils/memoryStore.js'

const COLLECTION = 'super-distributors'

function maskValue(value, keepEnd = 4) {
  const str = String(value || '').trim()
  if (!str) return ''
  if (str.length <= keepEnd) return str
  return `${'•'.repeat(str.length - keepEnd)}${str.slice(-keepEnd)}`
}

function summarizeDistributor(payload) {
  const { documents = {}, ...rest } = payload
  const docFlags = {}
  for (const [key, value] of Object.entries(documents)) {
    docFlags[key] = Boolean(value && (value.data || value === true))
  }
  return {
    ...rest,
    aadhaarMasked: maskValue(payload.aadhaarNo, 4),
    panMasked: maskValue(payload.panNo, 4),
    hasPhoto: Boolean(documents.profilePhoto?.data),
    photoVersion: payload.photoVersion || '',
    documents: docFlags,
  }
}

async function findRecordDoc(recordId) {
  if (!isDbConnected()) {
    return memoryStore.records.get(`${COLLECTION}:${String(recordId)}`) || null
  }
  return getCollectionModel(COLLECTION).findOne({ ownerId: '', recordId: String(recordId) }).lean()
}

export async function getDistributorDocument(id, docKey) {
  const doc = await findRecordDoc(id)
  if (!doc) throw new ApiError(404, 'Super Distributor not found.')
  const file = doc.payload?.documents?.[docKey]
  if (!file?.data) throw new ApiError(404, 'Document not found.')
  return {
    type: file.type || 'application/octet-stream',
    buffer: Buffer.from(file.data, 'base64'),
  }
}

async function listCollectionDocs(collectionName) {
  if (!isDbConnected()) {
    return Array.from(memoryStore.records.values())
      .filter((d) => d.collectionName === collectionName)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }
  return getCollectionModel(collectionName).find({ ownerId: '' }).sort({ createdAt: -1 }).lean()
}

export async function listStockistOptions() {
  const docs = await listCollectionDocs('national-stockists')
  const stockists = docs
    .filter((d) => d.status !== 'deleted')
    .map((d) => ({
      id: d.recordId,
      name: d.payload?.fullName || d.payload?.businessName || d.payload?.name || d.recordId,
    }))
  return { ok: true, stockists }
}

export async function getDistributorById(id, { edit = false } = {}) {
  const doc = await findRecordDoc(id)
  if (!doc) throw new ApiError(404, 'Super Distributor not found.')
  const record = summarizeDistributor({ ...doc.payload, id: doc.recordId })
  if (edit) {
    record.aadhaarNo = doc.payload?.aadhaarNo || ''
    record.panNo = doc.payload?.panNo || ''
    record.password = ''
    record.confirmPassword = ''
  }
  return { ok: true, record }
}

export async function getDistributorSection(id, section) {
  const doc = await findRecordDoc(id)
  if (!doc) throw new ApiError(404, 'Super Distributor not found.')
  const p = doc.payload || {}
  const name = p.fullName || p.businessName || 'Super Distributor'
  const availableKeys = Number(p.availableKeys || 0)

  if (section === 'distributors') {
    const rows = (await listCollectionDocs('distributors'))
      .filter((d) => d.payload?.superDistributorId === String(id))
      .map((d) => ({ _id: d.recordId, ...d.payload }))
    return { ok: true, id, section, name, rows }
  }
  if (section === 'retailers') {
    const rows = (await listCollectionDocs('retailers'))
      .filter((d) => d.payload?.superDistributorId === String(id))
      .map((d) => ({ _id: d.recordId, ...d.payload }))
    return { ok: true, id, section, name, rows }
  }
  if (section === 'keys') {
    const rows = (await listCollectionDocs('distributor-key-transactions'))
      .filter((d) => d.payload?.superDistributorId === String(id))
      .map((d) => ({ _id: d.recordId, createdAt: d.createdAt, ...d.payload }))
    return { ok: true, id, section, name, rows }
  }
  if (section === 'report') {
    const retailers = (await listCollectionDocs('retailers')).filter(
      (d) => d.payload?.superDistributorId === String(id),
    ).length
    const transactions = (await listCollectionDocs('distributor-key-transactions')).filter(
      (d) => d.payload?.superDistributorId === String(id),
    ).length
    return {
      ok: true,
      id,
      section,
      name,
      availableKeys,
      retailers,
      transactions,
      status: p.status || 'active',
      rows: [],
    }
  }
  throw new ApiError(400, 'Unsupported distributor section.')
}

export async function listDistributors(query) {
  const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || '20', 10) || 20))
  const search = String(query.search || '').trim().toLowerCase()
  const statusFilter = String(query.status || 'all').toLowerCase()
  const kycFilter = String(query.kyc || '').toLowerCase()
  const fromDate = String(query.fromDate || '').trim()
  const toDate = String(query.toDate || '').trim()

  const docs = await listCollectionDocs(COLLECTION)

  const all = docs.map((d) => summarizeDistributor({ ...d.payload, id: d.recordId }))

  const stats = {
    total: all.filter((item) => item.status !== 'deleted').length,
    active: all.filter((item) => item.status === 'active').length,
    pendingKyc: all.filter(
      (item) =>
        item.status !== 'deleted' &&
        item.kycStatus !== 'verified' &&
        item.kycStatus !== 'rejected',
    ).length,
    deleted: all.filter((item) => item.status === 'deleted').length,
  }

  const filtered = all.filter((item) => {
    if (statusFilter === 'active' && item.status !== 'active') return false
    if (statusFilter === 'inactive' && item.status !== 'inactive') return false
    if (statusFilter === 'deleted' && item.status !== 'deleted') return false
    if (statusFilter === 'all' && item.status === 'deleted') return false
    if (kycFilter === 'pending' && (item.kycStatus === 'verified' || item.kycStatus === 'rejected')) return false
    if (kycFilter === 'verified' && item.kycStatus !== 'verified') return false
    if (kycFilter === 'rejected' && item.kycStatus !== 'rejected') return false
    if (query.nationalStockistId && item.nationalStockistId !== query.nationalStockistId) return false
    if (query.country && item.country !== query.country) return false
    if (query.state && item.state !== query.state) return false
    if (query.city && item.city !== query.city) return false
    if (fromDate || toDate) {
      const createdDay = item.createdAt ? String(item.createdAt).slice(0, 10) : ''
      if (fromDate && createdDay && createdDay < fromDate) return false
      if (toDate && createdDay && createdDay > toDate) return false
    }
    if (search) {
      const hay = [item.fullName, item.businessName, item.email, item.mobile, item.code, item.city]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!hay.includes(search)) return false
    }
    return true
  })

  const total = filtered.length
  const records = filtered.slice((page - 1) * limit, page * limit)

  return { ok: true, records, total, stats }
}

async function saveRecordDoc(recordId, status, payload) {
  if (!isDbConnected()) {
    const key = `${COLLECTION}:${recordId}`
    const existing = memoryStore.records.get(key)
    memoryStore.records.set(key, {
      collectionName: COLLECTION,
      recordId,
      status,
      displayOrder: existing?.displayOrder ?? 1000000,
      payload,
      createdAt: existing?.createdAt || new Date(),
    })
    return
  }

  await getCollectionModel(COLLECTION).updateOne(
    { ownerId: '', recordId },
    { $set: { ownerId: '', recordId, status, payload } },
    { upsert: true },
  )
}

async function logDistributorHistory(user, type, detail) {
  if (!isDbConnected()) {
    memoryStore.history.push({
      _id: randomUUID(),
      userId: user._id,
      actorName: user.name,
      type,
      at: new Date(),
      detail,
    })
    return
  }
  await History.create({ userId: user._id, actorName: user.name, type, detail })
}

export async function handleDistributorMutation(user, id, body) {
  if (body.action === 'import') {
    const rows = Array.isArray(body.records) ? body.records : []
    if (!rows.length || rows.length > 100) {
      throw new ApiError(400, 'Include between 1 and 100 distributor records.')
    }
    for (const row of rows) {
      const recordId = randomUUID()
      const payload = {
        ...row,
        id: recordId,
        code: row.code || `SD-${recordId.slice(0, 6).toUpperCase()}`,
        status: ['active', 'inactive', 'deleted'].includes(row.status) ? row.status : 'active',
        kycStatus: row.kycStatus || 'pending',
        createdAt: new Date().toISOString(),
      }
      await saveRecordDoc(recordId, payload.status, payload)
    }
    await logDistributorHistory(user, 'super-distributors-imported', `Imported ${rows.length} super distributor(s)`)
    return { ok: true, imported: rows.length }
  }

  if (id && ['status', 'toggle', 'approve', 'reject', 'delete', 'restore', 'kyc'].includes(body.action)) {
    const doc = await findRecordDoc(id)
    if (!doc) throw new ApiError(404, 'Super Distributor not found.')
    const nextPayload = { ...doc.payload }

    if (body.action === 'delete') nextPayload.status = 'deleted'
    else if (body.action === 'restore') nextPayload.status = 'active'
    else if (body.action === 'status' || body.action === 'toggle') {
      nextPayload.status = body.status === 'inactive' || (body.status !== 'active' && nextPayload.status === 'active') ? 'inactive' : 'active'
    } else if (body.action === 'approve') nextPayload.kycStatus = 'verified'
    else if (body.action === 'reject') nextPayload.kycStatus = 'rejected'
    else if (body.action === 'kyc') nextPayload.kycStatus = body.kycStatus || 'verified'

    await saveRecordDoc(String(id), nextPayload.status, nextPayload)
    await logDistributorHistory(
      user,
      `super-distributor-${body.action}`,
      nextPayload.fullName || String(id),
    )
    return { ok: true, record: summarizeDistributor({ ...nextPayload, id: doc.recordId }) }
  }

  const fullName = String(body.fullName || '').trim()
  if (!fullName) throw new ApiError(400, 'Full name is required.')

  const recordId = String(id || randomUUID())
  const existing = id ? await findRecordDoc(recordId) : null

  const { password: _password, confirmPassword: _confirm, action: _action, ...safeBody } = body
  const mergedDocs = {
    ...(existing?.payload?.documents || {}),
    ...(body.documents || {}),
  }

  const payload = {
    ...(existing?.payload || {}),
    ...safeBody,
    id: recordId,
    code: existing?.payload?.code || body.code || `SD-${recordId.slice(0, 6).toUpperCase()}`,
    status: existing?.payload?.status || 'active',
    kycStatus: existing?.payload?.kycStatus || 'pending',
    documents: mergedDocs,
    photoVersion: mergedDocs.profilePhoto ? String(Date.now()) : existing?.payload?.photoVersion || '',
    createdAt: existing?.payload?.createdAt || new Date().toISOString(),
  }

  await saveRecordDoc(recordId, payload.status, payload)
  await logDistributorHistory(
    user,
    existing ? 'super-distributor-updated' : 'super-distributor-created',
    payload.fullName,
  )

  return { ok: true, record: summarizeDistributor(payload) }
}
