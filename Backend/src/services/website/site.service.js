import { isDbConnected } from '../../config/db.js'
import { env } from '../../config/env.js'
import { getWebsiteCollectionModel } from '../../models/website/Record.model.js'
import { getPublicSiteBootstrap, recordPublicTraffic, trackBlogClick } from '../admin/public.service.js'

async function readWebsiteCollection(collectionKey) {
  const Model = getWebsiteCollectionModel(collectionKey)
  const docs = await Model.find({ ownerId: '' })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()
  return docs.map((doc) => ({ ...doc.payload, id: doc.recordId }))
}

export async function getBootstrapData() {
  if (isDbConnected()) {
    const website = await getPublicSiteBootstrap(readWebsiteCollection, env.websiteDbName)
    if (website) return website
  }
  return getPublicSiteBootstrap()
}

export async function trackWebsiteBlogClick(slug) {
  const cleanSlug = String(slug || '').trim()
  const result = await trackBlogClick(cleanSlug)
  if (result.clicks !== undefined || !isDbConnected() || !cleanSlug) return result

  const Blogs = getWebsiteCollectionModel('blogs')
  const doc = await Blogs.findOne({ ownerId: '', 'payload.slug': cleanSlug })
  if (doc) {
    doc.payload = { ...doc.payload, clicks: (Number(doc.payload?.clicks) || 0) + 1 }
    doc.markModified('payload')
    await doc.save()
  }

  return result
}

export async function trackWebsiteTraffic(req, body) {
  return recordPublicTraffic(req, { ...body, visitId: req.ip })
}
