import { randomUUID } from 'node:crypto'
import { isDbConnected } from '../../config/db.js'
import { EmailOutbox } from '../../models/admin/EmailOutbox.model.js'
import { History } from '../../models/admin/History.model.js'
import { getCollectionModel } from '../../models/admin/Record.model.js'
import { mirrorUpsertToWebsite } from '../../models/website/Record.model.js'
import { ApiError } from '../../utils/ApiError.js'
import { ensureMemoryCmsSeed, memoryStore } from '../../utils/memoryStore.js'
import { recordWorkspaceTraffic } from './dashboard.service.js'

async function readStore(collectionName) {
  if (!isDbConnected()) {
    ensureMemoryCmsSeed()
    return Array.from(memoryStore.records.values())
      .filter((doc) => doc.collectionName === collectionName)
      .sort((a, b) => a.displayOrder - b.displayOrder || new Date(b.createdAt) - new Date(a.createdAt))
      .map((doc) => ({ ...doc.payload, id: doc.recordId }))
  }

  const Model = getCollectionModel(collectionName)
  const docs = await Model.find({ ownerId: '' })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean()
  return docs.map((doc) => ({ ...doc.payload, id: doc.recordId }))
}

function isPublishedBlog(blog, today) {
  if (blog.enabled === false) return false
  const status = String(blog.status || '').trim().toLowerCase()
  if (!status || status === 'published') return true
  if (status === 'scheduled' && blog.date && blog.date <= today) return true
  return false
}

function isPublishedRecord(item) {
  if (item?.enabled === false) return false
  const status = String(item?.status || '').trim().toLowerCase()
  return !status || status === 'published' || status === 'active'
}

export async function getPublicSiteBootstrap(readCollection = readStore, source) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  const [
    allPages,
    allBlogs,
    categories,
    tags,
    allFaqs,
    faqSeoRecords,
    allCaseStudies,
    allHeaderMenu,
    allFooterMenu,
    allProducts,
    allServices,
    allPricingPlans,
    allSections,
    allClients,
    allVideos,
    settingsList,
    allNotifications,
    layouts,
  ] = await Promise.all([
    readCollection('pages'),
    readCollection('blogs'),
    readCollection('categories'),
    readCollection('tags'),
    readCollection('faqs'),
    readCollection('faq-seo'),
    readCollection('casestudies'),
    readCollection('header-menu'),
    readCollection('footer-menu'),
    readCollection('products'),
    readCollection('services'),
    readCollection('pricing-plans'),
    readCollection('sections'),
    readCollection('clients'),
    readCollection('videos'),
    readCollection('settings'),
    readCollection('notifications'),
    readCollection('layouts'),
  ])

  if (
    source &&
    ![allPages, allBlogs, allFaqs, allCaseStudies, allHeaderMenu, allPricingPlans, allSections, allClients, allVideos].some(
      (records) => records.length,
    )
  ) {
    return null
  }

  const pages = allPages.filter((item) => !item.status || item.status === 'Published')
  const publishedPageSlugs = new Set(pages.map((item) => item.slug))
  const hiddenPageSlugs = [...new Set(allPages.flatMap((item) => [
    ...(item.status && item.status !== 'Published' ? [item.slug] : []),
    ...(item.originalSlug && item.originalSlug !== item.slug ? [item.originalSlug] : []),
  ]).filter((slug) => slug && !publishedPageSlugs.has(slug)))]

  const blogs = allBlogs.filter((item) => isPublishedBlog(item, today))
  const hiddenBlogSlugs = allBlogs
    .filter((item) => !isPublishedBlog(item, today))
    .map((item) => item.slug)

  const settings = {}
  for (const item of settingsList) {
    if (item.name) settings[item.name] = item.value || ''
  }

  return {
    ok: true,
    ...(source && { source }),
    pages,
    hiddenPageSlugs,
    blogs,
    hiddenBlogSlugs,
    categories: categories.filter(isPublishedRecord),
    tags: tags.filter(isPublishedRecord),
    faqs: allFaqs.filter(isPublishedRecord),
    faqSeo: faqSeoRecords[0]?.value || {},
    casestudies: allCaseStudies.filter((item) => !item.status || item.status === 'Published'),
    headerMenu: allHeaderMenu
      .filter((item) => !item.status || item.status === 'Active')
      .sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999)),
    footerMenu: allFooterMenu
      .filter((item) => !item.status || item.status === 'Active')
      .sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999)),
    products: allProducts.filter((item) => !item.status || item.status === 'Published'),
    services: allServices.filter((item) => !item.status || item.status === 'Published'),
    pricingPlans: allPricingPlans.filter(isPublishedRecord),
    sections: allSections.filter(isPublishedRecord),
    clients: allClients.filter(isPublishedRecord),
    videos: allVideos.filter(isPublishedRecord),
    settings,
    notifications: allNotifications.filter((item) => item.status === 'Published'),
    layouts: layouts.filter((item) => item.status !== 'Deleted'),
  }
}

export async function trackBlogClick(slug) {
  const cleanSlug = String(slug || '').trim()
  if (!cleanSlug) return { ok: true }

  if (!isDbConnected()) {
    ensureMemoryCmsSeed()
    for (const doc of memoryStore.records.values()) {
      if (doc.collectionName === 'blogs' && doc.payload?.slug === cleanSlug) {
        doc.payload.clicks = (Number(doc.payload.clicks) || 0) + 1
        return { ok: true, clicks: doc.payload.clicks }
      }
    }
    return { ok: true }
  }

  const Blogs = getCollectionModel('blogs')
  const doc = await Blogs.findOne({ ownerId: '', 'payload.slug': cleanSlug })
  if (doc) {
    doc.payload = { ...doc.payload, clicks: (Number(doc.payload?.clicks) || 0) + 1 }
    doc.markModified('payload')
    await doc.save()
    await mirrorUpsertToWebsite('blogs', doc.recordId, {
      slug: doc.slug,
      status: doc.status,
      displayOrder: doc.displayOrder,
      payload: doc.payload,
    })
    return { ok: true, clicks: doc.payload.clicks }
  }
  return { ok: true }
}

export async function createPublicInquiry(body) {
  const name = String(body.name || '').trim().slice(0, 120)
  const email = String(body.email || '').trim().toLowerCase().slice(0, 254)
  const phone = String(body.phone || '').trim().slice(0, 24)
  const requirement = String(body.requirement || '').trim().slice(0, 200)
  const budget = String(body.budget || '').trim().slice(0, 120)
  const message = String(body.message || '').trim().slice(0, 4000)
  const page = String(body.page || '/').trim().slice(0, 240)

  if (!name) throw new ApiError(400, 'Please enter your name.')
  if (!email && !phone) throw new ApiError(400, 'Please provide an email address or phone number.')

  const recordId = String(body.id || randomUUID())
  const subject = [requirement, budget].filter(Boolean).join(' · ') || `Website inquiry (${page})`
  const payload = {
    id: recordId,
    name,
    email,
    phone,
    subject,
    requirement,
    budget,
    message,
    page,
    status: 'New',
    notes: '',
    createdAt: new Date().toISOString(),
  }

  if (!isDbConnected()) {
    ensureMemoryCmsSeed()
    const existing = memoryStore.records.get(`inquiries:${recordId}`)
    if (existing) return { ok: true, id: recordId, record: existing.payload }
    memoryStore.records.set(`inquiries:${recordId}`, {
      collectionName: 'inquiries',
      recordId,
      slug: '',
      status: 'New',
      displayOrder: 1000000,
      payload,
      createdAt: new Date(),
    })
    memoryStore.history.push({
      _id: randomUUID(),
      userId: null,
      actorName: name,
      type: 'website-inquiry',
      at: new Date(),
      detail: `${name} (${page})`,
    })
    return { ok: true, id: recordId, record: payload }
  }

  const Inquiries = getCollectionModel('inquiries')
  const inquiryFields = {
    ownerId: '',
    recordId,
    slug: '',
    status: 'New',
    displayOrder: 1000000,
    payload,
  }
  const inserted = await Inquiries.updateOne(
    { ownerId: '', recordId },
    { $setOnInsert: inquiryFields },
    { upsert: true },
  )
  if (!inserted.upsertedCount) return { ok: true, id: recordId }
  await mirrorUpsertToWebsite('inquiries', recordId, inquiryFields)

  if (email) {
    await EmailOutbox.create({
      inquiryId: recordId,
      recipient: email,
      subject: `Inquiry received: ${subject}`,
      body: message || 'Thank you for contacting Mobile EMI Locker.',
      state: 'queued',
    })
  }

  await History.create({
    userId: null,
    actorName: name,
    type: 'website-inquiry',
    detail: `${name} (${page})`,
  })

  return { ok: true, id: recordId, record: payload }
}

export async function recordPublicTraffic(req, body) {
  const visitId = String(body.visitId || req.ip || 'website').slice(0, 80)
  return recordWorkspaceTraffic({ _id: `site:${visitId}` }, body)
}
