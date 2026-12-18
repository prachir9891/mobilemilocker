import { readdirSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { connectDB, disconnectDB } from '../config/db.js'
import { env } from '../config/env.js'
import { defaultCmsCollections } from '../config/seedData.js'
import { adminWorkspaceSeedCollections } from '../config/websiteSeedContent.js'
import { getCollectionModel } from '../models/admin/Record.model.js'
import { User } from '../models/admin/User.model.js'
import { mirrorReplaceToWebsite } from '../models/website/Record.model.js'
import { ensureDefaultAdmin } from '../services/admin/auth.service.js'
import { personalCollections } from '../services/admin/collection.service.js'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const rootDir = resolve(__dirname, '../../../mobilemilockerwebsite/mobilemilocker')

const LEGAL_SLUGS = new Set([
  '/disclaimer',
  '/terms-and-conditions',
  '/acceptable-use-policy',
  '/privacy-policy',
])

function scanWebsiteMediaAssets() {
  const allowed = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg'])
  const folders = [
    { rel: 'public/reference/site/images', urlPrefix: '/reference/site/images', prefix: 'site-img' },
    { rel: 'public/reference/www.adityagupta.co.in/clients', urlPrefix: '/reference/www.adityagupta.co.in/clients', prefix: 'client-img' },
  ]
  const records = [
    {
      id: 'media-site-logo',
      name: 'Mobile-EMI-Locker.svg',
      alt: 'Mobile EMI Locker Logo',
      url: '/reference/site/Mobile-EMI-Locker.svg',
      type: 'image/svg+xml',
      displayOrder: 0,
    },
  ]

  let order = 1
  for (const folder of folders) {
    const absFolder = resolve(rootDir, folder.rel)
    let entries = []
    try {
      entries = readdirSync(absFolder, { withFileTypes: true })
    } catch {
      continue
    }
    for (const entry of entries) {
      if (!entry.isFile()) continue
      const ext = extname(entry.name).toLowerCase()
      if (!allowed.has(ext)) continue
      const cleanAlt = entry.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
      records.push({
        id: `${folder.prefix}-${order}`,
        name: entry.name,
        alt: cleanAlt,
        url: `${folder.urlPrefix}/${entry.name}`,
        type: ext === '.svg' ? 'image/svg+xml' : `image/${ext.slice(1)}`,
        displayOrder: order,
      })
      order += 1
    }
  }
  return records
}

export async function syncNewWebsiteToMongo() {
  const PagesModel = getCollectionModel('pages')
  const existingPages = await PagesModel.find({ ownerId: '' }).lean()
  const legalHtmlBySlug = {}
  for (const doc of existingPages) {
    const slug = doc.slug || doc.payload?.slug
    if (LEGAL_SLUGS.has(slug) && doc.payload?.description && doc.payload.description.length > 200) {
      legalHtmlBySlug[slug] = doc.payload.description
    }
  }

  const summary = {}
  for (const [collectionKey, rawItems] of Object.entries(defaultCmsCollections)) {
    const items = rawItems.map((item, index) => {
      const recordId = String(item.id)
      const displayOrder = Number.isFinite(Number(item.displayOrder)) ? Number(item.displayOrder) : index
      const payload = { ...item, id: recordId, displayOrder }
      if (collectionKey === 'pages' && legalHtmlBySlug[payload.slug]) {
        payload.description = legalHtmlBySlug[payload.slug]
      }
      return {
        ownerId: '',
        recordId,
        slug: typeof payload.slug === 'string' ? payload.slug : '',
        status: typeof payload.status === 'string' ? payload.status : '',
        displayOrder,
        payload,
      }
    })

    const Model = getCollectionModel(collectionKey)
    await Model.deleteMany({ ownerId: '' })
    if (items.length) {
      await Model.insertMany(items)
    }
    await mirrorReplaceToWebsite(collectionKey, items)
    summary[collectionKey] = items.length
  }

  // Seed Media Library with NEW website assets (preserve any user-uploaded media in /uploads/)
  const mediaAssets = scanWebsiteMediaAssets()
  const MediaModel = getCollectionModel('media')
  await MediaModel.deleteMany({ ownerId: '', recordId: { $regex: '^(media-site-logo|site-img-|client-img-)' } })
  for (const item of mediaAssets) {
    await MediaModel.updateOne(
      { ownerId: '', recordId: item.id },
      {
        $set: {
          ownerId: '',
          recordId: item.id,
          slug: item.url,
          status: 'Active',
          displayOrder: item.displayOrder,
          payload: item,
        },
      },
      { upsert: true },
    )
  }
  summary.media = mediaAssets.length

  // Ensure default super-admin exists and has full Mobile EMI Locker profile defaults
  await ensureDefaultAdmin()
  const adminEmail = String(env.defaultAdminEmail || 'admin@mobileemilocker.com').trim().toLowerCase()
  const adminUser = (await User.findOne({ email: adminEmail })) || (await User.findOne({ state: 'active' }))
  if (adminUser) {
    const p = adminUser.profile || {}
    await User.updateOne(
      { _id: adminUser._id },
      {
        $set: {
          'profile.shop': p.shop || 'Mobile EMI Locker HQ',
          'profile.mobile': p.mobile || '8882653043',
          'profile.address': p.address || '11th Floor, Gaur City Centre, Noida, UP 201009',
        },
      },
    )
  }

  // Seed Distributors & Retailer Operations records only when empty or updating matching seed IDs
  for (const [collectionKey, rawItems] of Object.entries(adminWorkspaceSeedCollections)) {
    const ownerId = personalCollections.has(collectionKey) ? String(adminUser?._id || '') : ''
    if (personalCollections.has(collectionKey) && !ownerId) continue

    const Model = getCollectionModel(collectionKey)
    const existingCount = await Model.countDocuments({ ownerId })
    if (existingCount === 0) {
      const docs = rawItems.map((item, index) => ({
        ownerId,
        recordId: String(item.id),
        slug: typeof item.slug === 'string' ? item.slug : '',
        status: typeof item.status === 'string' ? item.status : '',
        displayOrder: index,
        payload: { ...item, id: String(item.id) },
      }))
      if (docs.length) await Model.insertMany(docs)
      summary[collectionKey] = docs.length
    } else {
      summary[collectionKey] = existingCount
    }
  }

  return summary
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await connectDB()
  try {
    const summary = await syncNewWebsiteToMongo()
    console.log('[SyncNewWebsite] Synced NEW website & Admin collections:', JSON.stringify(summary, null, 2))
  } finally {
    await disconnectDB()
  }
}
