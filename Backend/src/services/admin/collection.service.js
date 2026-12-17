import { createHash, randomUUID } from 'node:crypto'
import { isDbConnected } from '../../config/db.js'
import { defaultCmsCollections } from '../../config/seedData.js'
import { History } from '../../models/admin/History.model.js'
import {
  getWebsiteMirrorModel,
  mirrorDeleteToWebsite,
  mirrorReplaceToWebsite,
  mirrorUpsertToWebsite,
} from '../../models/website/Record.model.js'
import { getCollectionModel } from '../../models/admin/Record.model.js'
import { ApiError } from '../../utils/ApiError.js'
import { ensureMemoryCmsSeed, memoryStore } from '../../utils/memoryStore.js'

const FEATURED_FIRST_COLLECTIONS = new Set(['blogs', 'casestudies', 'notifications'])
const SOFT_DELETE_COLLECTIONS = new Set(['pages', 'header-menu', 'footer-menu', 'layouts'])

export const allowedCollections = new Set([
  'national-stockists',
  'distributors',
  'retailers',
  'key-transactions',
  'layouts',
  'products',
  'services',
  'pricing-plans',
  'sections',
  'clients',
  'videos',
  'settings',
  'notifications',
  'media',
  'header-menu',
  'footer-menu',
  'pages',
  'casestudies',
  'inquiries',
  'roles',
  'blogs',
  'categories',
  'tags',
  'faqs',
  'faq-seo',
  'support',
  'enrollments',
  'imei-drafts',
  'customer-settings',
  'kyc',
  'credit-requests',
  'orders',
  'payments',
])

export const personalCollections = new Set([
  'support',
  'enrollments',
  'imei-drafts',
  'customer-settings',
  'kyc',
  'credit-requests',
  'orders',
  'payments',
])

function storageScopeFor(collection, user) {
  if (!allowedCollections.has(collection)) {
    throw new ApiError(404, `Unknown collection: ${collection}`)
  }
  const ownerId = personalCollections.has(collection) ? String(user._id) : ''
  const memoryKey = ownerId ? `${collection}:${ownerId}` : collection
  return { ownerId, memoryKey }
}

export function computeRevision(records) {
  return createHash('sha256').update(JSON.stringify(records)).digest('hex')
}

export async function listCollectionRecords(collection, user) {
  const { ownerId, memoryKey } = storageScopeFor(collection, user)

  if (!isDbConnected()) {
    ensureMemoryCmsSeed()
    const docs = Array.from(memoryStore.records.values())
      .filter((doc) => doc.collectionName === memoryKey)
      .sort((a, b) => a.displayOrder - b.displayOrder || new Date(b.createdAt) - new Date(a.createdAt))
    const records = docs.filter((doc) => !SOFT_DELETE_COLLECTIONS.has(collection) || doc.payload?.status !== 'Deleted').map((doc) => ({ ...doc.payload, id: doc.recordId }))
    return { ok: true, records, revision: computeRevision(records) }
  }

  const Model = getCollectionModel(collection)
  const docs = await Model.find({ ownerId })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()
  const records = docs.filter((doc) => !SOFT_DELETE_COLLECTIONS.has(collection) || doc.payload?.status !== 'Deleted').map((doc) => ({ ...doc.payload, id: doc.recordId }))
  return { ok: true, records, revision: computeRevision(records) }
}

export async function ensureMongoCmsSeed() {
  if (!isDbConnected()) return
  for (const [collectionName, items] of Object.entries(defaultCmsCollections)) {
    const Model = getCollectionModel(collectionName)
    if (!(await Model.exists({ ownerId: '' })) && items.length) {
      await Model.insertMany(
        items.map((item, index) => {
          const recordId = String(item.id)
          const displayOrder = Number.isFinite(Number(item.displayOrder)) ? Number(item.displayOrder) : index
          return {
            ownerId: '',
            recordId,
            slug: typeof item.slug === 'string' ? item.slug : '',
            status: typeof item.status === 'string' ? item.status : '',
            displayOrder,
            payload: { ...item, id: recordId },
          }
        }),
      )
    }

    const WebsiteModel = getWebsiteMirrorModel(collectionName)
    if (WebsiteModel && !(await WebsiteModel.exists({ ownerId: '' }))) {
      const adminDocs = await Model.find({ ownerId: '' }).sort({ displayOrder: 1, createdAt: -1 }).lean()
      if (adminDocs.length) {
        await mirrorReplaceToWebsite(collectionName, adminDocs)
      }
    }
  }
}

export async function saveCollectionRecords(collection, user, id, body) {
  const { ownerId, memoryKey } = storageScopeFor(collection, user)

  if (!isDbConnected()) {
    if (Array.isArray(body.records)) {
      if (body.revision) {
        const current = await listCollectionRecords(collection, user)
        if (current.revision !== body.revision) {
          throw new ApiError(409, 'Collection was modified elsewhere. Refresh and try again.')
        }
      }
      for (const [key, doc] of memoryStore.records.entries()) {
        if (doc.collectionName === memoryKey) memoryStore.records.delete(key)
      }
      const normalized = body.records.map((item, index) => {
        const recordId = String(item?.id || randomUUID())
        const payload = { ...item, id: recordId, displayOrder: index }
        const doc = {
          collectionName: memoryKey,
          recordId,
          slug: typeof payload.slug === 'string' ? payload.slug : '',
          status: typeof payload.status === 'string' ? payload.status : '',
          displayOrder: index,
          payload,
          createdAt: new Date(),
        }
        memoryStore.records.set(`${memoryKey}:${recordId}`, doc)
        return payload
      })
      return { ok: true, records: normalized, revision: computeRevision(normalized) }
    }

    const recordId = String(id || body.id || randomUUID())
    const key = `${memoryKey}:${recordId}`
    const existing = memoryStore.records.get(key)
    const contentEdited =
      collection === 'blogs' &&
      (!existing ||
        (body.title !== undefined && body.title !== existing.payload?.title) ||
        (body.short !== undefined && body.short !== existing.payload?.short) ||
        (body.long !== undefined && body.long !== existing.payload?.long) ||
        (body.image !== undefined && body.image !== existing.payload?.image) ||
        (body.coverImage !== undefined && body.coverImage !== existing.payload?.coverImage) ||
        (body.faqs !== undefined && JSON.stringify(body.faqs) !== JSON.stringify(existing.payload?.faqs || [])))
    const merged = {
      ...(existing?.payload || {}),
      ...body,
      ...(collection === 'pages' && existing?.payload?.slug && body.slug && body.slug !== existing.payload.slug
        ? { originalSlug: existing.payload.originalSlug || existing.payload.slug }
        : {}),
      ...(contentEdited ? { edited: true } : {}),
      id: recordId,
    }
    let displayOrder =
      merged.displayOrder !== '' &&
      merged.displayOrder !== null &&
      merged.displayOrder !== undefined &&
      Number.isFinite(Number(merged.displayOrder))
        ? Number(merged.displayOrder)
        : existing?.displayOrder
    if (!Number.isFinite(displayOrder)) {
      if (!existing && FEATURED_FIRST_COLLECTIONS.has(collection)) {
        const orders = Array.from(memoryStore.records.values())
          .filter((doc) => doc.collectionName === memoryKey && Number.isFinite(Number(doc.displayOrder)))
          .map((doc) => Number(doc.displayOrder))
        displayOrder = (orders.length ? Math.min(0, ...orders) : 0) - 1
        merged.displayOrder = displayOrder
      } else {
        displayOrder = 1000000
      }
    }

    memoryStore.records.set(key, {
      collectionName: memoryKey,
      recordId,
      slug: typeof merged.slug === 'string' ? merged.slug : '',
      status: typeof merged.status === 'string' ? merged.status : '',
      displayOrder,
      payload: merged,
      createdAt: existing?.createdAt || new Date(),
    })
    memoryStore.history.push({
      _id: randomUUID(),
      userId: user._id,
      actorName: user.name,
      type: existing ? `${collection}-updated` : `${collection}-created`,
      at: new Date(),
      detail: merged.name || merged.title || recordId,
    })

    const { records, revision } = await listCollectionRecords(collection, user)
    return { ok: true, record: merged, records, revision }
  }

  const Model = getCollectionModel(collection)

  if (Array.isArray(body.records)) {
    if (body.revision) {
      const current = await listCollectionRecords(collection, user)
      if (current.revision !== body.revision) {
        throw new ApiError(409, 'Collection was modified elsewhere. Refresh and try again.')
      }
    }

    const normalized = body.records.map((item, index) => {
      const recordId = String(item?.id || randomUUID())
      const payload = { ...item, id: recordId, displayOrder: index }
      return {
        ownerId,
        recordId,
        slug: typeof payload.slug === 'string' ? payload.slug : '',
        status: typeof payload.status === 'string' ? payload.status : '',
        displayOrder: index,
        payload,
      }
    })

    await Model.deleteMany({ ownerId })
    if (normalized.length) {
      await Model.insertMany(normalized)
    }

    if (!ownerId) {
      await mirrorReplaceToWebsite(collection, normalized)
    }

    await History.create({
      userId: user._id,
      actorName: user.name,
      type: `${collection}-synced`,
      detail: `Saved ${normalized.length} ${collection} record(s)`,
    })

    const records = normalized.map((doc) => doc.payload)
    return { ok: true, records, revision: computeRevision(records) }
  }

  const recordId = String(id || body.id || randomUUID())
  const existing = await Model.findOne({ ownerId, recordId }).lean()
  const contentEdited =
    collection === 'blogs' &&
    (!existing ||
      (body.title !== undefined && body.title !== existing.payload?.title) ||
      (body.short !== undefined && body.short !== existing.payload?.short) ||
      (body.long !== undefined && body.long !== existing.payload?.long) ||
      (body.image !== undefined && body.image !== existing.payload?.image) ||
      (body.coverImage !== undefined && body.coverImage !== existing.payload?.coverImage) ||
      (body.faqs !== undefined && JSON.stringify(body.faqs) !== JSON.stringify(existing.payload?.faqs || [])))
  const merged = {
    ...(existing?.payload || {}),
    ...body,
    ...(collection === 'pages' && existing?.payload?.slug && body.slug && body.slug !== existing.payload.slug
      ? { originalSlug: existing.payload.originalSlug || existing.payload.slug }
      : {}),
    ...(contentEdited ? { edited: true } : {}),
    id: recordId,
  }
  let displayOrder =
    merged.displayOrder !== '' &&
    merged.displayOrder !== null &&
    merged.displayOrder !== undefined &&
    Number.isFinite(Number(merged.displayOrder))
      ? Number(merged.displayOrder)
      : existing?.displayOrder
  if (!Number.isFinite(displayOrder)) {
    if (!existing && FEATURED_FIRST_COLLECTIONS.has(collection)) {
      const firstDoc = await Model.findOne({ ownerId }).sort({ displayOrder: 1 }).select('displayOrder').lean()
      displayOrder = Math.min(0, Number(firstDoc?.displayOrder ?? 0)) - 1
      merged.displayOrder = displayOrder
    } else {
      displayOrder = 1000000
    }
  }

  const fields = {
    ownerId,
    recordId,
    slug: typeof merged.slug === 'string' ? merged.slug : '',
    status: typeof merged.status === 'string' ? merged.status : '',
    displayOrder,
    payload: merged,
  }

  await Model.updateOne({ ownerId, recordId }, { $set: fields }, { upsert: true })

  if (!ownerId) {
    await mirrorUpsertToWebsite(collection, recordId, fields)
  }

  await History.create({
    userId: user._id,
    actorName: user.name,
    type: existing ? `${collection}-updated` : `${collection}-created`,
    detail: merged.name || merged.title || recordId,
  })

  const { records, revision } = await listCollectionRecords(collection, user)
  return { ok: true, record: merged, records, revision }
}

export async function deleteCollectionRecord(collection, user, id) {
  if (!id) throw new ApiError(400, 'Record ID is required.')
  const { ownerId, memoryKey } = storageScopeFor(collection, user)

  if (!isDbConnected()) {
    const key = `${memoryKey}:${String(id)}`
    const deleted = memoryStore.records.get(key)
    if (!deleted) throw new ApiError(404, 'Record not found.')
    if (SOFT_DELETE_COLLECTIONS.has(collection)) {
      deleted.status = 'Deleted'
      deleted.payload = { ...deleted.payload, status: 'Deleted' }
    } else {
      memoryStore.records.delete(key)
    }
    memoryStore.history.push({
      _id: randomUUID(),
      userId: user._id,
      actorName: user.name,
      type: `${collection}-deleted`,
      at: new Date(),
      detail: deleted.payload?.name || deleted.payload?.title || String(id),
    })
    return { ok: true }
  }

  const Model = getCollectionModel(collection)
  const deleted = SOFT_DELETE_COLLECTIONS.has(collection)
    ? await Model.findOne({ ownerId, recordId: String(id) }).lean()
    : await Model.findOneAndDelete({ ownerId, recordId: String(id) }).lean()
  if (!deleted) throw new ApiError(404, 'Record not found.')

  if (!ownerId) {
    if (SOFT_DELETE_COLLECTIONS.has(collection)) {
      const fields = { ...deleted, status: 'Deleted', payload: { ...deleted.payload, status: 'Deleted' } }
      delete fields._id
      await Model.updateOne({ ownerId, recordId: String(id) }, { $set: fields })
      await mirrorUpsertToWebsite(collection, String(id), fields)
    } else {
      await mirrorDeleteToWebsite(collection, id)
    }
  }

  await History.create({
    userId: user._id,
    actorName: user.name,
    type: `${collection}-deleted`,
    detail: deleted.payload?.name || deleted.payload?.title || String(id),
  })

  return { ok: true }
}
