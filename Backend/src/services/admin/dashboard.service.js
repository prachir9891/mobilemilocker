import { isDbConnected } from '../../config/db.js'
import { getCollectionModel } from '../../models/admin/Record.model.js'
import { SearchTotal } from '../../models/admin/SearchTotal.model.js'
import { WorkspaceTraffic } from '../../models/admin/WorkspaceTraffic.model.js'
import { ApiError } from '../../utils/ApiError.js'
import { ensureMemoryCmsSeed, memoryStore } from '../../utils/memoryStore.js'

const istDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function toIstDay(date = new Date()) {
  return istDateFormat.format(date)
}

function buildDayRange(days) {
  const result = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(now.getTime() - i * 86400000)
    result.push(toIstDay(dt))
  }
  return result
}

function aggregateDashboard(days, counts, trafficRows, searchRows) {
  const dateList = buildDayRange(days)
  const searchMap = new Map(searchRows.map((row) => [row.day, row]))
  const dayBuckets = new Map(
    dateList.map((date) => [
      date,
      {
        date,
        visitsSet: new Set(),
        views: 0,
        clicks: 0,
        searchImpressions: searchMap.get(date)?.impressions ?? null,
        searchClicks: searchMap.get(date)?.clicks ?? null,
      },
    ]),
  )

  const pageMap = new Map()
  const sourceMap = new Map()
  const totalVisitsSet = new Set()
  let totalViews = 0
  let totalClicks = 0

  for (const row of trafficRows) {
    const bucket = dayBuckets.get(row.day)
    if (bucket) {
      bucket.visitsSet.add(`${row.day}:${row.visitId}`)
      bucket.views += row.views || 0
      bucket.clicks += row.clicks || 0
    }
    totalVisitsSet.add(`${row.day}:${row.visitId}`)
    totalViews += row.views || 0
    totalClicks += row.clicks || 0

    const pageEntry = pageMap.get(row.path) || { path: row.path, views: 0, clicks: 0 }
    pageEntry.views += row.views || 0
    pageEntry.clicks += row.clicks || 0
    pageMap.set(row.path, pageEntry)

    const sourceEntry = sourceMap.get(row.source) || { source: row.source, views: 0 }
    sourceEntry.views += row.views || 0
    sourceMap.set(row.source, sourceEntry)
  }

  let searchImpressions = null
  let searchClicks = null
  for (const row of searchRows) {
    searchImpressions = (searchImpressions ?? 0) + (row.impressions || 0)
    searchClicks = (searchClicks ?? 0) + (row.clicks || 0)
  }

  return {
    ok: true,
    days,
    canEditSearch: true,
    counts,
    totals: {
      visits: totalVisitsSet.size,
      views: totalViews,
      clicks: totalClicks,
      searchImpressions,
      searchClicks,
    },
    daily: Array.from(dayBuckets.values()).map(({ visitsSet, ...rest }) => ({
      ...rest,
      visits: visitsSet.size,
    })),
    topPages: Array.from(pageMap.values()).sort((a, b) => b.views - a.views).slice(0, 20),
    sources: Array.from(sourceMap.values()).sort((a, b) => b.views - a.views),
  }
}

export async function getDashboardSummary(daysParam) {
  const requested = Number(daysParam)
  const days = [7, 30, 90].includes(requested) ? requested : 30
  const startDay = buildDayRange(days)[0]

  if (!isDbConnected()) {
    ensureMemoryCmsSeed()
    const countOf = (name) =>
      Array.from(memoryStore.records.values()).filter((doc) => doc.collectionName === name).length
    const trafficRows = Array.from(memoryStore.traffic.values()).filter((row) => row.day >= startDay)
    const searchRows = Array.from(memoryStore.searchTotals.values()).filter((row) => row.day >= startDay)
    return aggregateDashboard(
      days,
      {
        pages: countOf('pages'),
        inquiries: countOf('inquiries'),
        blogs: countOf('blogs'),
        casestudies: countOf('casestudies'),
        faqs: countOf('faqs'),
      },
      trafficRows,
      searchRows,
    )
  }

  const [pagesCount, inquiriesCount, blogsCount, casestudiesCount, faqsCount, trafficRows, searchRows] =
    await Promise.all([
      getCollectionModel('pages').countDocuments({ ownerId: '' }),
      getCollectionModel('inquiries').countDocuments({ ownerId: '' }),
      getCollectionModel('blogs').countDocuments({ ownerId: '' }),
      getCollectionModel('casestudies').countDocuments({ ownerId: '' }),
      getCollectionModel('faqs').countDocuments({ ownerId: '' }),
      WorkspaceTraffic.find({ day: { $gte: startDay } }).lean(),
      SearchTotal.find({ day: { $gte: startDay } }).lean(),
    ])

  return aggregateDashboard(
    days,
    {
      pages: pagesCount,
      inquiries: inquiriesCount,
      blogs: blogsCount,
      casestudies: casestudiesCount,
      faqs: faqsCount,
    },
    trafficRows,
    searchRows,
  )
}

export async function recordWorkspaceTraffic(session, body) {
  const kind = body.kind === 'click' ? 'clicks' : 'views'
  const path = String(body.path || '/').slice(0, 240)
  const source = String(body.source || 'Direct').slice(0, 120)
  const day = toIstDay()
  const visitId = String(session?._id || 'workspace')

  if (!isDbConnected()) {
    const key = `${day}|${path}|${visitId}|${source}`
    const current = memoryStore.traffic.get(key) || { day, path, visitId, source, views: 0, clicks: 0 }
    current[kind] += 1
    memoryStore.traffic.set(key, current)
    return { ok: true }
  }

  await WorkspaceTraffic.updateOne(
    { day, path, visitId, source },
    { $inc: { [kind]: 1 } },
    { upsert: true },
  )
  return { ok: true }
}

export async function saveSearchTotals(body) {
  const day = String(body.day || '').trim()
  const impressions = Number(body.impressions)
  const clicks = Number(body.clicks)

  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day))) {
    throw new ApiError(400, 'Enter a valid YYYY-MM-DD date.')
  }
  if (!Number.isInteger(impressions) || impressions < 0 || !Number.isInteger(clicks) || clicks < 0) {
    throw new ApiError(400, 'Impressions and clicks must be non-negative whole numbers.')
  }

  if (!isDbConnected()) {
    memoryStore.searchTotals.set(day, { day, impressions, clicks })
    return { ok: true }
  }

  await SearchTotal.updateOne(
    { day },
    { $set: { impressions, clicks } },
    { upsert: true },
  )
  return { ok: true }
}
