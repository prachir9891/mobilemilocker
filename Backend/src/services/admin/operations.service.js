import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { isDbConnected } from '../../config/db.js'
import { env } from '../../config/env.js'
import { EmailOutbox } from '../../models/admin/EmailOutbox.model.js'
import { NotificationRead } from '../../models/admin/NotificationRead.model.js'
import { getCollectionModel } from '../../models/admin/Record.model.js'
import { mirrorUpsertToWebsite } from '../../models/website/Record.model.js'
import { ApiError } from '../../utils/ApiError.js'
import { memoryStore } from '../../utils/memoryStore.js'
import { saveCollectionRecords } from './collection.service.js'

const { uploadsDir } = env
const seoStores = ['pages', 'products', 'services', 'casestudies', 'blogs']

export async function listMedia() {
  if (!isDbConnected()) {
    const docs = Array.from(memoryStore.records.values())
      .filter((d) => d.collectionName === 'media')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return { ok: true, records: docs.map((d) => ({ ...d.payload, id: d.recordId })) }
  }
  const Media = getCollectionModel('media')
  const docs = await Media.find({ ownerId: '' }).sort({ createdAt: -1 }).lean()
  return { ok: true, records: docs.map((d) => ({ ...d.payload, id: d.recordId })) }
}

export async function uploadMedia(body) {
  const data = String(body.data || '')
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(data)
  if (!match) {
    throw new ApiError(400, 'Upload a PNG, JPEG, or WebP image.')
  }
  const ext = match[1] === 'image/png' ? '.png' : match[1] === 'image/webp' ? '.webp' : '.jpg'
  const buffer = Buffer.from(match[2], 'base64')
  if (buffer.length > 5 * 1024 * 1024) {
    throw new ApiError(400, 'Image exceeds 5 MB limit.')
  }

  await mkdir(uploadsDir, { recursive: true })
  const id = randomUUID()
  const fileName = `${id}${ext}`
  await writeFile(resolve(uploadsDir, fileName), buffer)

  const record = {
    id,
    name: String(body.name || fileName).slice(0, 200),
    alt: String(body.alt || '').slice(0, 300),
    url: `/uploads/${fileName}`,
    fileName,
    createdAt: new Date().toISOString(),
  }

  if (!isDbConnected()) {
    memoryStore.records.set(`media:${id}`, {
      collectionName: 'media',
      recordId: id,
      displayOrder: 1000000,
      payload: record,
      createdAt: new Date(),
    })
    return { ok: true, record }
  }

  const Media = getCollectionModel('media')
  await Media.create({
    ownerId: '',
    recordId: id,
    payload: record,
  })

  return { ok: true, record }
}

export async function updateMedia(id, body, user) {
  if (!id) throw new ApiError(400, 'Media ID is required.')
  const exists = (await listMedia()).records.some((item) => item.id === String(id))
  if (!exists) throw new ApiError(404, 'Media item not found.')
  return saveCollectionRecords('media', user, id, {
    name: String(body.name || '').slice(0, 200),
    alt: String(body.alt || '').slice(0, 300),
  })
}

export async function deleteMedia(id) {
  if (!id) throw new ApiError(400, 'Media ID is required.')
  let fileName = ''

  if (!isDbConnected()) {
    const key = `media:${String(id)}`
    const doc = memoryStore.records.get(key)
    if (!doc) throw new ApiError(404, 'Media item not found.')
    fileName = doc.payload?.fileName || ''
    memoryStore.records.delete(key)
  } else {
    const Media = getCollectionModel('media')
    const doc = await Media.findOneAndDelete({ ownerId: '', recordId: String(id) }).lean()
    if (!doc) throw new ApiError(404, 'Media item not found.')
    fileName = doc.payload?.fileName || ''
  }

  if (fileName) {
    await unlink(resolve(uploadsDir, fileName)).catch(() => {})
  }
  return { ok: true }
}

export async function listSeoEntries() {
  let docs
  if (!isDbConnected()) {
    docs = Array.from(memoryStore.records.values()).filter((d) => seoStores.includes(d.collectionName))
  } else {
    const perStore = await Promise.all(
      seoStores.map(async (store) => {
        const rows = await getCollectionModel(store).find({ ownerId: '' }).lean()
        return rows.map((row) => ({ ...row, collectionName: store }))
      }),
    )
    docs = perStore.flat()
  }

  const records = docs.filter((d) => d.payload?.status !== 'Deleted').map((d) => ({
    id: `${d.collectionName}:${d.recordId}`,
    collection: d.collectionName,
    recordId: d.recordId,
    name: d.payload?.name || d.payload?.title || '',
    slug: d.payload?.slug || '',
    metaTitle: d.payload?.metaTitle || '',
    metaDescription: d.payload?.metaDescription || '',
    canonical: d.payload?.canonical || '',
  }))
  return { ok: true, records }
}

export async function updateSeoEntry(id, body) {
  const [collectionName, recordId] = String(id || '').split(':')
  if (!seoStores.includes(collectionName) || !recordId) {
    throw new ApiError(400, 'Invalid SEO entry ID.')
  }

  if (!isDbConnected()) {
    const doc = memoryStore.records.get(`${collectionName}:${recordId}`)
    if (!doc) throw new ApiError(404, 'SEO target record not found.')
    doc.payload = {
      ...doc.payload,
      metaTitle: String(body.metaTitle || ''),
      metaDescription: String(body.metaDescription || ''),
      canonical: String(body.canonical || ''),
    }
    return { ok: true }
  }

  const Model = getCollectionModel(collectionName)
  const doc = await Model.findOne({ ownerId: '', recordId })
  if (!doc) throw new ApiError(404, 'SEO target record not found.')

  doc.payload = {
    ...doc.payload,
    metaTitle: String(body.metaTitle || ''),
    metaDescription: String(body.metaDescription || ''),
    canonical: String(body.canonical || ''),
  }
  doc.markModified('payload')
  await doc.save()
  await mirrorUpsertToWebsite(collectionName, recordId, {
    slug: doc.slug,
    status: doc.status,
    displayOrder: doc.displayOrder,
    payload: doc.payload,
  })
  return { ok: true }
}

export async function listEmailQueue() {
  const rows = !isDbConnected()
    ? [...memoryStore.emailOutbox].slice(0, 100)
    : await EmailOutbox.find().sort({ createdAt: -1 }).limit(100).lean()

  return {
    ok: true,
    enabled: Boolean(process.env.EMAIL_ENABLED === 'true'),
    configured: Boolean(process.env.SMTP_HOST),
    records: rows.map((row) => ({
      id: String(row._id),
      recipient: row.recipient,
      subject: row.subject,
      body: row.body || '',
      state: row.state,
      attempts: row.attempts,
      last_error: row.lastError || '',
      created_at: row.createdAt,
    })),
  }
}

export async function changeEmail(id, body, remove = false) {
  if (!id) throw new ApiError(400, 'Email ID is required.')
  const changes = { recipient: String(body.recipient || '').trim(), subject: String(body.subject || '').trim(), body: String(body.body || '') }
  if (!remove && (!changes.recipient || !changes.subject)) throw new ApiError(400, 'Recipient and subject are required.')
  if (!isDbConnected()) {
    const index = memoryStore.emailOutbox.findIndex((row) => String(row._id) === String(id))
    if (index < 0) throw new ApiError(404, 'Email record not found.')
    const row = memoryStore.emailOutbox[index]
    if (!remove && row.state === 'sent') throw new ApiError(409, 'Sent email cannot be edited.')
    if (remove) memoryStore.emailOutbox.splice(index, 1)
    else Object.assign(row, changes)
    return { ok: true }
  }
  const row = remove
    ? await EmailOutbox.findByIdAndDelete(id)
    : await EmailOutbox.findOneAndUpdate({ _id: id, state: { $ne: 'sent' } }, { $set: changes }, { new: true, runValidators: true })
  if (!row) throw new ApiError(404, 'Email not found or already sent.')
  return { ok: true }
}

export async function retryEmail(id) {
  if (!id) throw new ApiError(400, 'Email ID is required.')
  if (!isDbConnected()) {
    const row = memoryStore.emailOutbox.find((item) => String(item._id) === String(id))
    if (!row) throw new ApiError(404, 'Email record not found.')
    row.state = 'queued'
    row.lastError = ''
    return { ok: true }
  }

  const doc = await EmailOutbox.findByIdAndUpdate(
    id,
    { $set: { state: 'queued', lastError: '' } },
    { new: true },
  )
  if (!doc) throw new ApiError(404, 'Email record not found.')
  return { ok: true }
}

export async function listAlerts(user) {
  if (!isDbConnected()) {
    const inquiries = Array.from(memoryStore.records.values())
      .filter((d) => d.collectionName === 'inquiries')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 20)
    const records = inquiries.map((item) => ({
      id: item.recordId,
      message: `New inquiry from ${item.payload?.name || 'visitor'}`,
      href: '/admin/inquiries',
      read: memoryStore.notificationReads.has(`${String(user._id)}:${item.recordId}`),
    }))
    return { ok: true, records, unread: records.filter((item) => !item.read).length }
  }

  const [inquiries, reads] = await Promise.all([
    getCollectionModel('inquiries').find({ ownerId: '' }).sort({ createdAt: -1 }).limit(20).lean(),
    NotificationRead.find({ userId: user._id }).lean(),
  ])

  const readSet = new Set(reads.map((r) => r.entityId))
  const records = inquiries.map((item) => ({
    id: item.recordId,
    message: `New inquiry from ${item.payload?.name || 'visitor'}`,
    href: '/admin/inquiries',
    read: readSet.has(item.recordId),
  }))

  return {
    ok: true,
    records,
    unread: records.filter((item) => !item.read).length,
  }
}

export async function markAlertsRead(user, ids) {
  const list = Array.isArray(ids) ? ids : []
  if (!isDbConnected()) {
    for (const entityId of list) {
      memoryStore.notificationReads.add(`${String(user._id)}:${String(entityId)}`)
    }
    return { ok: true }
  }

  for (const entityId of list) {
    await NotificationRead.updateOne(
      { userId: user._id, entityId: String(entityId) },
      { $set: { readAt: new Date() } },
      { upsert: true },
    )
  }
  return { ok: true }
}
