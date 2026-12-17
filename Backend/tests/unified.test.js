import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, describe, it } from 'node:test'

const tempDir = mkdtempSync(join(tmpdir(), 'mobile-emi-locker-test-'))
process.env.NODE_ENV = 'test'
process.env.AUTH_STORE = 'memory'
process.env.RENDER = 'true'
process.env.RENDER_EXTERNAL_HOSTNAME = 'api.mobileemilocker.com'
process.env.ADMIN_ORIGIN = 'https://admin.mobileemilocker.com'
process.env.CORS_ORIGIN = 'https://website.example.com'
process.env.FALLBACK_RECORDS_PATH = join(tempDir, 'fallback-records.json')
process.env.UPLOADS_DIR = join(tempDir, 'uploads')
process.env.DEFAULT_ADMIN_EMAIL = 'admin@mobileemilocker.com'
process.env.DEFAULT_ADMIN_PASSWORD = 'Admin@123456'
process.env.DEFAULT_ADMIN_NAME = 'Super Admin'

const { default: app } = await import('../src/app.js')
const { ensureMemoryDefaultAdmin, memoryStore } = await import('../src/utils/memoryStore.js')

let server = null
let baseUrl = ''

// Tiny valid 1x1 transparent PNG
const TINY_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

class CookieJar {
  constructor() {
    this.cookies = new Map()
  }

  capture(res) {
    const rawCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
    for (const raw of rawCookies) {
      const [pair] = raw.split(';')
      const eq = pair.indexOf('=')
      if (eq < 0) continue
      const name = pair.slice(0, eq).trim()
      const value = pair.slice(eq + 1).trim()
      if (!value) this.cookies.delete(name)
      else this.cookies.set(name, value)
    }
  }

  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ')
  }

  get(name) {
    return this.cookies.get(name) || ''
  }
}

async function api(path, { method = 'GET', body, jar, headers = {} } = {}) {
  const reqHeaders = { ...headers }
  if (jar) {
    const cookieHeader = jar.header()
    if (cookieHeader) reqHeaders.Cookie = cookieHeader
    const csrf = jar.get('emi_admin_csrf')
    if (csrf && !reqHeaders['X-CSRF-Token'] && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      reqHeaders['X-CSRF-Token'] = decodeURIComponent(csrf)
    }
  }
  if (body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json'
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: reqHeaders,
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })
  if (jar) jar.capture(res)
  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json() : await res.text()
  return { status: res.status, headers: res.headers, data }
}

async function loginWithCsrf(email, password, path = '/api/auth/login') {
  const jar = new CookieJar()
  await api('/api/auth/session', { jar })
  const res = await api(path, {
    method: 'POST',
    jar,
    body: { email, password },
  })
  return { jar, res }
}

describe('Unified Backend API & CRUD Compatibility Suite', () => {
  before(async () => {
    await ensureMemoryDefaultAdmin()
    server = app.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const addr = server.address()
    baseUrl = `http://127.0.0.1:${addr.port}`
  })

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('serves health checks on both /api/health and /api/v1/admin/health', async () => {
    const r1 = await api('/api/health')
    assert.equal(r1.status, 200)
    assert.equal(r1.data.ok, true)
    assert.ok(r1.data.service)

    const r2 = await api('/api/v1/admin/health')
    assert.equal(r2.status, 200)
    assert.equal(r2.data.ok, true)
  })

  it('allows the deployed admin origin and configured website origin', async () => {
    const preflight = (origin) => api('/api/v1/admin/auth/login', {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'POST' },
    })

    for (const origin of ['https://admin.mobileemilocker.com', 'https://website.example.com']) {
      const response = await preflight(origin)
      assert.equal(response.status, 204)
      assert.equal(response.headers.get('access-control-allow-origin'), origin)
      assert.equal(response.headers.get('access-control-allow-credentials'), 'true')
    }

    const denied = await preflight('https://unrelated.vercel.app')
    assert.equal(denied.status, 403)
    assert.equal(denied.headers.get('access-control-allow-origin'), null)
  })

  it('enforces authentication, CSRF protection, password update, and staff lifecycle', async () => {
    // 1. Unauthenticated protected route fails with 401
    const unauthStaff = await api('/api/staff')
    assert.equal(unauthStaff.status, 401)

    // 2. Unauthenticated session state sets CSRF cookie
    const jar = new CookieJar()
    const unauth = await api('/api/auth', { jar })
    assert.equal(unauth.status, 200)
    assert.equal(unauth.data.authenticated, false)
    assert.ok(jar.get('emi_admin_csrf'))

    // 3. Invalid login fails with 401 (with valid CSRF token)
    const badLogin = await api('/api/auth?action=login', {
      method: 'POST',
      jar,
      body: { email: 'admin@mobileemilocker.com', password: 'WrongPassword!' },
    })
    assert.equal(badLogin.status, 401)

    // 4. Default admin login via legacy query route succeeds and issues session + csrf cookies
    const login = await api('/api/auth?action=login', {
      method: 'POST',
      jar,
      body: { email: 'admin@mobileemilocker.com', password: 'Admin@123456' },
    })
    assert.equal(login.status, 200)
    assert.equal(login.data.ok, true)
    assert.equal(login.data.user.email, 'admin@mobileemilocker.com')
    assert.ok(jar.get('emi_admin_session'))
    assert.ok(jar.get('emi_admin_csrf'))

    // 5. /api/v1/admin/auth recognizes authenticated session
    const sessionCheck = await api('/api/v1/admin/auth', { jar })
    assert.equal(sessionCheck.status, 200)
    assert.equal(sessionCheck.data.authenticated, true)

    // 6. CSRF rejection on mutation without X-CSRF-Token
    const csrfFail = await fetch(`${baseUrl}/api/collections/blogs`, {
      method: 'POST',
      headers: {
        Cookie: jar.header(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: 'Should Fail Without CSRF' }),
    })
    assert.equal(csrfFail.status, 403)

    // 7. Profile GET & PATCH
    const profileGet = await api('/api/profile', { jar })
    assert.equal(profileGet.status, 200)
    assert.equal(profileGet.data.ok, true)

    const profilePatch = await api('/api/profile', {
      method: 'PATCH',
      jar,
      body: { name: 'Super Admin Updated', mobile: '+919999999999' },
    })
    assert.equal(profilePatch.status, 200)
    assert.equal(profilePatch.data.profile.name, 'Super Admin Updated')

    // 8. Login history & activity
    const historyRes = await api('/api/v1/admin/login-history?page=1', { jar })
    assert.equal(historyRes.status, 200)
    assert.equal(historyRes.data.ok, true)
    assert.ok(Array.isArray(historyRes.data.history))

    const activityRes = await api('/api/activity', { jar })
    assert.equal(activityRes.status, 200)
    assert.equal(activityRes.data.ok, true)
    assert.ok(Array.isArray(activityRes.data.records))

    // 9. Password GET & POST (/api/v1/admin/password)
    const pwGet = await api('/api/v1/admin/password', { jar })
    assert.equal(pwGet.status, 200)

    const pwUpdate = await api('/api/v1/admin/password', {
      method: 'POST',
      jar,
      body: {
        currentPassword: 'Admin@123456',
        newPassword: 'NewAdmin@123456',
        confirmPassword: 'NewAdmin@123456',
      },
    })
    assert.equal(pwUpdate.status, 200)
    assert.equal(pwUpdate.data.ok, true)

    // 10. Create staff user, log in as staff, deactivate -> login blocked, then delete
    const staffCreate = await api('/api/staff', {
      method: 'POST',
      jar,
      body: {
        name: 'Editor One',
        email: 'editor@mobileemilocker.com',
        password: 'Editor@123456',
        role: 'editor',
      },
    })
    assert.equal(staffCreate.status, 201)
    assert.equal(staffCreate.data.ok, true)
    const staffId = staffCreate.data.record.id

    const editorAttempt1 = await loginWithCsrf('editor@mobileemilocker.com', 'Editor@123456')
    assert.equal(editorAttempt1.res.status, 200)

    const deactivate = await api(`/api/staff/${staffId}`, {
      method: 'PATCH',
      jar,
      body: {
        name: 'Editor One',
        email: 'editor@mobileemilocker.com',
        role: 'editor',
        status: 'inactive',
      },
    })
    assert.equal(deactivate.status, 200)
    assert.equal(deactivate.data.record.status, 'inactive')

    const blockedEditorLogin = await loginWithCsrf('editor@mobileemilocker.com', 'Editor@123456')
    assert.equal(blockedEditorLogin.res.status, 401)

    const staffDel = await api(`/api/staff/${staffId}`, {
      method: 'DELETE',
      jar,
    })
    assert.equal(staffDel.status, 200)

    // 11. Logout clears session
    const logoutRes = await api('/api/auth/logout', { method: 'POST', jar })
    assert.equal(logoutRes.status, 200)
    const afterLogout = await api('/api/auth', { jar })
    assert.equal(afterLogout.data.authenticated, false)

    // Restore default password for subsequent tests
    const relogin = await loginWithCsrf('admin@mobileemilocker.com', 'NewAdmin@123456')
    assert.equal(relogin.res.status, 200)
    const pwRestore = await api('/api/password', {
      method: 'POST',
      jar: relogin.jar,
      body: {
        currentPassword: 'NewAdmin@123456',
        newPassword: 'Admin@123456',
        confirmPassword: 'Admin@123456',
      },
    })
    assert.equal(pwRestore.status, 200)
  })

  it('performs CMS CRUD for blogs, FAQs, and case studies and reflects changes in Website bootstrap', async () => {
    const { jar, res: loginRes } = await loginWithCsrf(
      'admin@mobileemilocker.com',
      'Admin@123456',
    )
    assert.equal(loginRes.status, 200)

    // 1. Create Blog from Admin
    const createdBlog = await api('/api/collections/blogs', {
      method: 'POST',
      jar,
      body: {
        title: 'Unified Backend Launch Guide',
        slug: 'unified-backend-launch-guide',
        excerpt: 'Single Express API powering admin and website.',
        content: 'Full article body for unified backend.',
        status: 'published',
        category: 'Engineering',
      },
    })
    assert.equal(createdBlog.status, 200)
    assert.equal(createdBlog.data.ok, true)
    const blogId = createdBlog.data.record.id

    // Verify Blog appears in Website bootstrap
    const bootAfterCreate = await api('/api/site/bootstrap')
    assert.equal(bootAfterCreate.status, 200)
    assert.equal(bootAfterCreate.data.ok, true)
    const foundBlog = bootAfterCreate.data.blogs.find((b) => b.id === blogId)
    assert.ok(foundBlog, 'Newly created blog should appear in website bootstrap')
    assert.equal(foundBlog.title, 'Unified Backend Launch Guide')

    // Track Blog click from Website
    const clickRes = await api('/api/site/blogs/unified-backend-launch-guide/click', {
      method: 'POST',
    })
    assert.equal(clickRes.status, 200)
    assert.equal(clickRes.data.ok, true)

    // Update Blog from Admin
    const updatedBlog = await api(`/api/collections/blogs/${blogId}`, {
      method: 'PUT',
      jar,
      body: {
        title: 'Unified Backend Launch Guide v2',
        slug: 'unified-backend-launch-guide',
        status: 'published',
      },
    })
    assert.equal(updatedBlog.status, 200)
    assert.equal(updatedBlog.data.record.title, 'Unified Backend Launch Guide v2')

    // Optimistic concurrency 409 check on bulk reorder
    const blogsList = await api('/api/collections/blogs', { jar })
    assert.equal(blogsList.status, 200)
    const staleRes = await api('/api/collections/blogs', {
      method: 'POST',
      jar,
      body: { revision: 'stale-revision-hash', records: blogsList.data.records },
    })
    assert.equal(staleRes.status, 409)

    const validReorder = await api('/api/collections/blogs', {
      method: 'POST',
      jar,
      body: { revision: blogsList.data.revision, records: blogsList.data.records },
    })
    assert.equal(validReorder.status, 200)

    // Delete Blog and verify removed from website bootstrap
    const delBlog = await api(`/api/collections/blogs/${blogId}`, {
      method: 'DELETE',
      jar,
    })
    assert.equal(delBlog.status, 200)

    const bootAfterDelete = await api('/api/site/bootstrap')
    assert.equal(
      bootAfterDelete.data.blogs.some((b) => b.id === blogId),
      false,
    )

    // 2. Create & Delete FAQ + Case Study
    const faqRes = await api('/api/collections/faqs', {
      method: 'POST',
      jar,
      body: {
        question: 'Does unified backend preserve schemas?',
        answer: 'Yes, Admin and Website schemas stay separated.',
        status: 'published',
      },
    })
    assert.equal(faqRes.status, 200)
    const csRes = await api('/api/collections/casestudies', {
      method: 'POST',
      jar,
      body: {
        title: 'Retail Chain EMI Scale',
        slug: 'retail-chain-emi-scale',
        status: 'Published',
      },
    })
    assert.equal(csRes.status, 200)

    const siteAfterFaq = await api('/api/site/bootstrap')
    assert.ok(siteAfterFaq.data.faqs.some((f) => f.id === faqRes.data.record.id))
    assert.ok(siteAfterFaq.data.casestudies.some((c) => c.id === csRes.data.record.id))

    await api(`/api/collections/faqs/${faqRes.data.record.id}`, { method: 'DELETE', jar })
    await api(`/api/collections/casestudies/${csRes.data.record.id}`, {
      method: 'DELETE',
      jar,
    })

    // 3. SEO, dashboard, and website traffic
    assert.equal(typeof siteAfterFaq.data.faqSeo, 'object')
    const adminSeo = await api('/api/seo', { jar })
    assert.equal(adminSeo.status, 200)

    const dashboardRes = await api('/api/dashboard?days=30', { jar })
    assert.equal(dashboardRes.status, 200)
    assert.equal(dashboardRes.data.ok, true)

    const trafficRes = await api('/api/site/traffic', {
      method: 'POST',
      body: { path: '/blogs' },
    })
    assert.equal(trafficRes.status, 200)
  })

  it('edits and deletes pages and menu links in the admin and public site', async () => {
    const { jar } = await loginWithCsrf('admin@mobileemilocker.com', 'Admin@123456')
    const page = await api('/api/collections/pages/page-about-us', {
      method: 'PUT', jar, body: { name: 'About our company', slug: '/about-our-company', metaTitle: 'About Devolyt' },
    })
    assert.equal(page.status, 200)
    const editedPage = (await api('/api/site/bootstrap')).data
    assert.equal(editedPage.pages.find((item) => item.id === 'page-about-us').originalSlug, '/about-us')
    assert.ok(editedPage.hiddenPageSlugs.includes('/about-us'))
    assert.equal((await api('/api/collections/pages/page-about-us', { method: 'DELETE', jar })).status, 200)
    assert.equal((await api('/api/collections/pages', { jar })).data.records.some((item) => item.id === 'page-about-us'), false)
    assert.ok((await api('/api/site/bootstrap')).data.hiddenPageSlugs.includes('/about-us'))
    assert.ok((await api('/api/site/bootstrap')).data.hiddenPageSlugs.includes('/about-our-company'))

    for (const collection of ['header-menu', 'footer-menu']) {
      const records = (await api(`/api/collections/${collection}`, { jar })).data.records
      const item = records[0]
      const updated = await api(`/api/collections/${collection}/${item.id}`, {
        method: 'PUT', jar, body: { name: 'Updated link' },
      })
      assert.equal(updated.status, 200)
      const key = collection === 'header-menu' ? 'headerMenu' : 'footerMenu'
      assert.equal((await api('/api/site/bootstrap')).data[key].find((entry) => entry.id === item.id).name, 'Updated link')
      for (const entry of records) {
        assert.equal((await api(`/api/collections/${collection}/${entry.id}`, { method: 'DELETE', jar })).status, 200)
      }
      assert.equal((await api(`/api/collections/${collection}`, { jar })).data.records.length, 0)
      assert.equal((await api('/api/site/bootstrap')).data[key].length, 0)
    }
  })

  it('manages website controls and retailer-owned records', async () => {
    const { jar } = await loginWithCsrf('admin@mobileemilocker.com', 'Admin@123456')
    const seoId = encodeURIComponent('pages:page-pricing')
    assert.equal((await api(`/api/seo?id=${seoId}`, { method: 'POST', jar, body: { metaTitle: 'Custom title' } })).status, 200)
    assert.equal((await api(`/api/seo?id=${seoId}`, { method: 'DELETE', jar })).status, 200)
    assert.equal((await api('/api/seo', { jar })).data.records.find(item => item.id === 'pages:page-pricing').metaTitle, '')

    memoryStore.emailOutbox.push({ _id: 'mail-test', recipient: 'a@example.com', subject: 'First', body: 'Draft', state: 'queued', attempts: 0 })
    assert.equal((await api('/api/email?id=mail-test', { method: 'PUT', jar, body: { recipient: 'b@example.com', subject: 'Updated', body: 'New text' } })).status, 200)
    assert.equal((await api('/api/email', { jar })).data.records.find(item => item.id === 'mail-test').recipient, 'b@example.com')
    assert.equal((await api('/api/email?id=mail-test', { method: 'DELETE', jar })).status, 200)
    assert.equal((await api('/api/email', { jar })).data.records.some(item => item.id === 'mail-test'), false)

    for (const collection of ['enrollments', 'imei-drafts', 'kyc', 'credit-requests', 'orders', 'payments']) {
      const created = await api(`/api/collections/${collection}`, { method: 'POST', jar, body: { name: 'Original', status: 'pending' } })
      const id = created.data.record.id
      const updated = await api(`/api/collections/${collection}/${id}`, { method: 'PUT', jar, body: { name: 'Changed' } })
      assert.equal(updated.data.record.name, 'Changed')
      assert.equal((await api(`/api/collections/${collection}/${id}`, { method: 'DELETE', jar })).status, 200)
      assert.equal((await api(`/api/collections/${collection}`, { jar })).data.records.some(item => item.id === id), false)
    }
  })

  it('adds, edits and deletes tags and website notifications', async () => {
    const { jar } = await loginWithCsrf('admin@mobileemilocker.com', 'Admin@123456')
    for (const [collection, body, key] of [
      ['tags', { name: 'Device security', slug: 'device-security' }, 'tags'],
      ['notifications', { name: 'Launch', message: 'Coming soon', status: 'Published' }, 'notifications'],
    ]) {
      const created = await api(`/api/collections/${collection}`, { method: 'POST', jar, body })
      assert.equal(created.status, 200)
      const id = created.data.record.id
      const edited = await api(`/api/collections/${collection}?id=${encodeURIComponent(id)}`, { method: 'POST', jar, body: { name: 'Updated' } })
      assert.equal(edited.status, 200)
      assert.equal((await api('/api/site/bootstrap')).data[key].find(item => item.id === id).name, 'Updated')
      assert.equal((await api(`/api/collections/${collection}?id=${encodeURIComponent(id)}`, { method: 'DELETE', jar })).status, 200)
      assert.equal((await api(`/api/collections/${collection}`, { jar })).data.records.some(item => item.id === id), false)
      assert.equal((await api('/api/site/bootstrap')).data[key].some(item => item.id === id), false)
    }
  })

  it('handles website inquiries, media upload/serve/delete, and super-distributor lifecycle', async () => {
    const { jar, res: loginRes } = await loginWithCsrf(
      'admin@mobileemilocker.com',
      'Admin@123456',
    )
    assert.equal(loginRes.status, 200)

    // 1. Inquiry validation and submission
    const invalidInquiry = await api('/api/inquiries', {
      method: 'POST',
      body: { name: '' },
    })
    assert.equal(invalidInquiry.status, 400)

    const validInquiry = await api('/api/inquiries', {
      method: 'POST',
      body: {
        name: 'Test Lead',
        email: 'lead@example.com',
        phone: '+919876543210',
        requirement: 'Custom CRM Development',
        message: 'Interested in EMI Locker.',
        page: '/contact',
      },
    })
    assert.equal(validInquiry.status, 201)
    assert.equal(validInquiry.data.ok, true)

    const retryBody = { id: 'f13ea320-8d6f-4f66-ae28-0223c61667ae', name: 'Retry Lead', number: '+919876543210', email: 'retry@example.com', message: 'Hello' }
    const firstAttempt = await api('/api/inquiries', { method: 'POST', body: retryBody })
    const retry = await api('/api/inquiries', { method: 'POST', body: retryBody })
    assert.equal(firstAttempt.status, 201)
    assert.equal(retry.data.id, firstAttempt.data.id)

    const inquiriesList = await api('/api/collections/inquiries', { jar })
    assert.equal(inquiriesList.status, 200)
    assert.ok(inquiriesList.data.records.some((r) => r.email === 'lead@example.com'))
    assert.equal(inquiriesList.data.records.filter((r) => r.id === retryBody.id).length, 1)
    assert.equal(inquiriesList.data.records.find((r) => r.id === retryBody.id).phone, retryBody.number)

    const alertsRes = await api('/api/alerts', { jar })
    assert.equal(alertsRes.status, 200)
    assert.equal(alertsRes.data.ok, true)

    // 2. Media upload, static file fetch, and deletion
    const mediaUpload = await api('/api/media', {
      method: 'POST',
      jar,
      body: {
        name: 'pixel.png',
        alt: 'Test Pixel',
        data: TINY_PNG_DATA_URL,
      },
    })
    assert.equal(mediaUpload.status, 201)
    const uploadedRecord = mediaUpload.data.record
    assert.ok(uploadedRecord.url.startsWith('/uploads/'))

    const mediaEdit = await api(`/api/media?id=${uploadedRecord.id}`, {
      method: 'POST', jar, body: { name: 'updated.png', alt: 'Updated description' },
    })
    assert.equal(mediaEdit.status, 200)
    assert.equal(mediaEdit.data.record.url, uploadedRecord.url)
    assert.equal(mediaEdit.data.record.alt, 'Updated description')
    assert.equal((await api('/api/media', { jar })).data.records.find(item => item.id === uploadedRecord.id).name, 'updated.png')

    const staticFetch = await fetch(`${baseUrl}${uploadedRecord.url}`)
    assert.equal(staticFetch.status, 200)

    const mediaDelete = await api(`/api/media/${uploadedRecord.id}`, {
      method: 'DELETE',
      jar,
    })
    assert.equal(mediaDelete.status, 200)
    assert.equal((await api('/api/media', { jar })).data.records.some(item => item.id === uploadedRecord.id), false)

    // 3. Super Distributor create, approve KYC, soft-delete, restore
    const sdCreate = await api('/api/super-distributors', {
      method: 'POST',
      jar,
      body: {
        fullName: 'Acme Distributors',
        email: 'acme@distributors.test',
        phone: '9876543210',
        city: 'Delhi',
        state: 'Delhi',
      },
    })
    assert.equal(sdCreate.status, 201)
    assert.equal(sdCreate.data.ok, true)
    const sdId = sdCreate.data.record.id

    const sdApprove = await api(`/api/super-distributors/${sdId}`, {
      method: 'POST',
      jar,
      body: { action: 'approve' },
    })
    assert.equal(sdApprove.status, 200)
    assert.equal(sdApprove.data.record.kycStatus, 'verified')

    const sdDelete = await api(`/api/super-distributors/${sdId}`, {
      method: 'POST',
      jar,
      body: { action: 'delete' },
    })
    assert.equal(sdDelete.status, 200)
    assert.equal(sdDelete.data.record.status, 'deleted')

    const sdRestore = await api(`/api/super-distributors/${sdId}`, {
      method: 'POST',
      jar,
      body: { action: 'restore' },
    })
    assert.equal(sdRestore.status, 200)
    assert.equal(sdRestore.data.record.status, 'active')
  })

  it('publishes pricing-plans, sections, clients, and videos safely and enforces RBAC', async () => {
    const { jar: adminJar, res: adminLoginRes } = await loginWithCsrf(
      'admin@mobileemilocker.com',
      'Admin@123456',
    )
    assert.equal(adminLoginRes.status, 200)

    // Check public bootstrap does not leak private records and returns new collections
    const publicBoot = await api('/api/site/bootstrap')
    assert.equal(publicBoot.status, 200)
    assert.ok(Array.isArray(publicBoot.data.pricingPlans) && publicBoot.data.pricingPlans.length >= 3)
    assert.ok(Array.isArray(publicBoot.data.sections) && publicBoot.data.sections.length >= 18)
    assert.ok(Array.isArray(publicBoot.data.clients) && publicBoot.data.clients.length >= 15)
    assert.ok(Array.isArray(publicBoot.data.videos) && publicBoot.data.videos.length >= 4)
    assert.equal(publicBoot.data.inquiries, undefined)
    assert.equal(publicBoot.data.users, undefined)
    assert.equal(publicBoot.data.roles, undefined)

    // Create Draft pricing plan -> hidden publicly -> Published -> visible publicly -> Delete
    const draftPlan = await api('/api/collections/pricing-plans', {
      method: 'POST',
      jar: adminJar,
      body: {
        name: 'Enterprise Draft Plan',
        slug: '/pricing#enterprise-draft',
        price: '20,00,000',
        status: 'Draft',
        displayOrder: 99,
      },
    })
    assert.equal(draftPlan.status, 200)
    const draftPlanId = draftPlan.data.record.id

    const bootAfterDraft = await api('/api/site/bootstrap')
    assert.equal(bootAfterDraft.data.pricingPlans.some((p) => p.id === draftPlanId), false)

    const pubPlan = await api(`/api/collections/pricing-plans?id=${encodeURIComponent(draftPlanId)}`, {
      method: 'POST',
      jar: adminJar,
      body: { ...draftPlan.data.record, status: 'Published' },
    })
    assert.equal(pubPlan.status, 200)
    const bootAfterPub = await api('/api/site/bootstrap')
    assert.equal(bootAfterPub.data.pricingPlans.some((p) => p.id === draftPlanId), true)

    const delPlan = await api(`/api/collections/pricing-plans?id=${encodeURIComponent(draftPlanId)}`, {
      method: 'DELETE',
      jar: adminJar,
    })
    assert.equal(delPlan.status, 200)

    // Draft section/client/video publishing check
    const secDraft = await api('/api/collections/sections', {
      method: 'POST',
      jar: adminJar,
      body: { name: 'Promo', sectionKey: 'promo-test', title: 'Hidden', status: 'Draft' },
    })
    assert.equal(secDraft.status, 200)
    assert.equal(
      (await api('/api/site/bootstrap')).data.sections.some((s) => s.sectionKey === 'promo-test'),
      false,
    )
    await api(`/api/collections/sections?id=${encodeURIComponent(secDraft.data.record.id)}`, {
      method: 'POST',
      jar: adminJar,
      body: { ...secDraft.data.record, status: 'Published' },
    })
    assert.equal(
      (await api('/api/site/bootstrap')).data.sections.some((s) => s.sectionKey === 'promo-test'),
      true,
    )
    await api(`/api/collections/sections?id=${encodeURIComponent(secDraft.data.record.id)}`, {
      method: 'DELETE',
      jar: adminJar,
    })

    // RBAC: Viewer cannot write; Editor can write CMS modules but cannot manage staff/roles/settings
    const createViewer = await api('/api/staff', {
      method: 'POST',
      jar: adminJar,
      body: {
        name: 'Viewer User',
        email: 'rbac-viewer@mobileemilocker.com',
        password: 'Viewer@123456',
        role: 'viewer',
        status: 'active',
      },
    })
    assert.equal(createViewer.status, 201)

    const createEditor = await api('/api/staff', {
      method: 'POST',
      jar: adminJar,
      body: {
        name: 'Editor User',
        email: 'rbac-editor@mobileemilocker.com',
        password: 'Editor@123456',
        role: 'editor',
        status: 'active',
      },
    })
    assert.equal(createEditor.status, 201)

    const { jar: viewerJar, res: viewerLogin } = await loginWithCsrf(
      'rbac-viewer@mobileemilocker.com',
      'Viewer@123456',
    )
    assert.equal(viewerLogin.status, 200)
    assert.equal(viewerLogin.data.permissions.scope, 'Read only')

    const viewerRead = await api('/api/collections/pages', { jar: viewerJar })
    assert.equal(viewerRead.status, 200)
    const viewerWriteDenied = await api('/api/collections/pages', {
      method: 'POST',
      jar: viewerJar,
      body: { name: 'Denied', slug: '/denied', status: 'Draft' },
    })
    assert.equal(viewerWriteDenied.status, 403)

    const { jar: editorJar, res: editorLogin } = await loginWithCsrf(
      'rbac-editor@mobileemilocker.com',
      'Editor@123456',
    )
    assert.equal(editorLogin.status, 200)
    assert.equal(editorLogin.data.permissions.isAdmin, false)

    const editorWriteClient = await api('/api/collections/clients', {
      method: 'POST',
      jar: editorJar,
      body: { name: 'Editor Client', image: '/reference/site/images/RocketPay.webp', status: 'Draft' },
    })
    assert.equal(editorWriteClient.status, 200)
    await api(`/api/collections/clients?id=${encodeURIComponent(editorWriteClient.data.record.id)}`, {
      method: 'DELETE',
      jar: adminJar,
    })

    const editorStaffDenied = await api('/api/staff', {
      method: 'POST',
      jar: editorJar,
      body: { name: 'Blocked', email: 'blocked@mobileemilocker.com', password: 'Password1!', role: 'staff' },
    })
    assert.equal(editorStaffDenied.status, 403)

    const editorRolesDenied = await api('/api/collections/roles', {
      method: 'POST',
      jar: editorJar,
      body: { name: 'bad-role', scope: 'Administrator' },
    })
    assert.equal(editorRolesDenied.status, 403)

    const editorSettingsDenied = await api('/api/collections/settings', {
      method: 'POST',
      jar: editorJar,
      body: { name: 'siteName', value: 'Hacked' },
    })
    assert.equal(editorSettingsDenied.status, 403)
  })
})
