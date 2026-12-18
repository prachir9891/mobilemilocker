import { getWebsiteConnection } from '../../config/db.js'
import { getRecordModel } from '../Record.model.js'

export const WEBSITE_SYNCED_COLLECTIONS = new Set([
  'pages',
  'blogs',
  'categories',
  'tags',
  'faqs',
  'faq-seo',
  'casestudies',
  'header-menu',
  'footer-menu',
  'products',
  'services',
  'pricing-plans',
  'sections',
  'clients',
  'videos',
  'settings',
  'notifications',
  'layouts',
  'inquiries',
])

export function getWebsiteCollectionModel(collectionKey) {
  return getRecordModel(getWebsiteConnection(), 'Website', collectionKey)
}

export function getWebsiteMirrorModel(collectionKey) {
  if (!WEBSITE_SYNCED_COLLECTIONS.has(collectionKey)) return null
  return getWebsiteCollectionModel(collectionKey)
}

export async function mirrorUpsertToWebsite(collectionKey, recordId, fields) {
  const WebsiteModel = getWebsiteMirrorModel(collectionKey)
  if (!WebsiteModel) return
  await WebsiteModel.updateOne(
    { ownerId: '', recordId: String(recordId) },
    {
      $set: {
        ownerId: '',
        recordId: String(recordId),
        slug: fields.slug ?? '',
        status: fields.status ?? '',
        displayOrder: fields.displayOrder ?? 1000000,
        payload: fields.payload ?? {},
      },
    },
    { upsert: true },
  )
}

export async function mirrorReplaceToWebsite(collectionKey, normalizedDocs) {
  const WebsiteModel = getWebsiteMirrorModel(collectionKey)
  if (!WebsiteModel) return
  await WebsiteModel.deleteMany({ ownerId: '' })
  if (normalizedDocs.length) {
    await WebsiteModel.insertMany(
      normalizedDocs.map((doc) => ({
        ownerId: '',
        recordId: String(doc.recordId),
        slug: doc.slug ?? '',
        status: doc.status ?? '',
        displayOrder: doc.displayOrder ?? 1000000,
        payload: doc.payload ?? {},
      })),
    )
  }
}

export async function mirrorDeleteToWebsite(collectionKey, recordId) {
  const WebsiteModel = getWebsiteMirrorModel(collectionKey)
  if (!WebsiteModel) return
  await WebsiteModel.deleteOne({ ownerId: '', recordId: String(recordId) })
}
