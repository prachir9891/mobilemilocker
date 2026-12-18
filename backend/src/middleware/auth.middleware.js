import { isDbConnected } from '../config/db.js'
import { env } from '../config/env.js'
import { getCollectionModel } from '../models/admin/Record.model.js'
import { Session } from '../models/admin/Session.model.js'
import { User } from '../models/admin/User.model.js'
import { ApiError } from '../utils/ApiError.js'
import { randomToken, safeEqual } from '../utils/crypto.js'
import { ensureMemoryCmsSeed, memoryStore } from '../utils/memoryStore.js'

export function sanitizeUser(user) {
  if (!user) return null
  const profile = user.profile || {}
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    state: user.state,
    shop: profile.shop || '',
    mobile: profile.mobile || '',
    address: profile.address || '',
  }
}

export function cookieOptions(maxAgeMs = env.sessionTtlMs) {
  const production = env.nodeEnv === 'production'
  return {
    httpOnly: true,
    sameSite: production ? 'none' : 'lax',
    secure: production,
    path: '/',
    maxAge: maxAgeMs,
  }
}

export async function attachSession(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.sessionCookie]
    if (rawToken) {
      if (isDbConnected()) {
        const session = await Session.findOne({
          token: rawToken,
          expiresAt: { $gt: new Date() },
        })
        if (session) {
          const user = await User.findOne({ _id: session.userId, state: 'active' })
          if (user) {
            req.session = session
            req.user = user
            req.csrfToken = session.csrf
            return next()
          }
        }
      } else if (env.useMemoryStore && env.nodeEnv !== 'production') {
        const { ensureMemoryDefaultAdmin } = await import('../utils/memoryStore.js')
        await ensureMemoryDefaultAdmin()
        const now = Date.now()
        const session = memoryStore.sessions.find(
          (item) => item.token === rawToken && new Date(item.expiresAt).getTime() > now,
        )
        if (session) {
          const user = memoryStore.users.find(
            (item) => String(item._id) === String(session.userId) && item.state === 'active',
          )
          if (user) {
            req.session = session
            req.user = user
            req.csrfToken = session.csrf
            return next()
          }
        }
      }
    }

    let csrf = req.cookies?.[env.csrfCookie]
    if (!csrf) {
      csrf = randomToken(24)
      res.cookie(env.csrfCookie, csrf, cookieOptions())
    }
    req.session = null
    req.user = null
    req.csrfToken = csrf
    return next()
  } catch (err) {
    return next(err)
  }
}

export function requireAuth(req, _res, next) {
  if (!req.user || !req.session) {
    return next(new ApiError(401, 'Please sign in to continue.'))
  }
  return next()
}

export function verifyCsrf(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const headerToken = String(req.headers['x-csrf-token'] || '')
  const expectedToken = req.session?.csrf || req.cookies?.[env.csrfCookie] || ''
  if (!headerToken || !expectedToken || !safeEqual(headerToken, expectedToken)) {
    return next(new ApiError(403, 'Invalid or missing CSRF token. Refresh and try again.'))
  }
  return next()
}

export function requireDb(_req, _res, next) {
  if (!isDbConnected() && !env.useMemoryStore) {
    return next(new ApiError(503, 'MongoDB is not connected. Configure MONGODB_URI and start MongoDB.'))
  }
  return next()
}

const DEFAULT_ROLE_POLICIES = {
  'super-admin': { scope: 'Administrator', modules: ['*'], isAdmin: true },
  editor: {
    scope: 'Read and write',
    modules: [
      'pages',
      'blogs',
      'categories',
      'tags',
      'faqs',
      'faq-seo',
      'casestudies',
      'products',
      'services',
      'pricing-plans',
      'sections',
      'clients',
      'videos',
      'header-menu',
      'footer-menu',
      'media',
      'notifications',
      'layouts',
      'seo',
      'analytics',
      'alerts',
    ],
    isAdmin: false,
  },
  staff: {
    scope: 'Read and write',
    modules: [
      'inquiries',
      'enrollments',
      'imei-drafts',
      'customer-settings',
      'kyc',
      'credit-requests',
      'orders',
      'payments',
      'support',
      'super-distributors',
      'national-stockists',
      'distributors',
      'retailers',
      'key-transactions',
      'analytics',
      'alerts',
      'media',
    ],
    isAdmin: false,
  },
  viewer: { scope: 'Read only', modules: ['*'], isAdmin: false },
  'read-only': { scope: 'Read only', modules: ['*'], isAdmin: false },
}

const COLLECTION_PERMISSION_ALIASES = {
  'pricing-plans': ['pricing-plans', 'products', 'pages'],
  sections: ['sections', 'pages', 'layouts'],
  clients: ['clients', 'casestudies', 'pages'],
  videos: ['videos', 'media', 'pages'],
  roles: ['roles', 'staff'],
}

export async function resolveUserPermissions(user) {
  if (!user) return { role: '', scope: 'Read only', modules: [], isAdmin: false, canWrite: false }
  const roleKey = String(user.role || 'staff').trim().toLowerCase()
  if (roleKey === 'super-admin') {
    return {
      role: 'super-admin',
      scope: 'Administrator',
      modules: ['*'],
      isAdmin: true,
      canWrite: true,
    }
  }

  let roleDocs = []
  if (isDbConnected()) {
    const Roles = getCollectionModel('roles')
    const docs = await Roles.find({ ownerId: '' }).lean()
    roleDocs = docs.map((d) => d.payload || {})
  } else {
    ensureMemoryCmsSeed()
    roleDocs = Array.from(memoryStore.records.values())
      .filter((d) => d.collectionName === 'roles')
      .map((d) => d.payload || {})
  }

  const matched = roleDocs.find(
    (item) =>
      String(item.name || '').trim().toLowerCase() === roleKey &&
      String(item.status || 'Active').trim().toLowerCase() !== 'inactive',
  )

  if (matched) {
    const scope = String(matched.scope || 'Read only').trim()
    const rawModules = String(matched.modules || '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
    return {
      role: user.role,
      scope,
      modules: rawModules.length ? rawModules : ['*'],
      isAdmin: scope === 'Administrator',
      canWrite: scope !== 'Read only',
    }
  }

  const fallback = DEFAULT_ROLE_POLICIES[roleKey]
  if (fallback) {
    return { role: user.role, ...fallback, canWrite: fallback.scope !== 'Read only' }
  }
  return { role: user.role, scope: 'Read only', modules: [], isAdmin: false, canWrite: false }
}

export function hasPermission(permissions, moduleKey, mode = 'read') {
  if (!permissions) return false
  if (permissions.isAdmin) return true
  const cleanModule = String(moduleKey || '').trim().toLowerCase()
  if (cleanModule === 'staff' || cleanModule === 'roles') return false
  if (cleanModule === 'settings' && mode === 'write' && permissions.scope !== 'Administrator') {
    return false
  }
  if (mode === 'write' && permissions.scope === 'Read only') return false

  const allowed = permissions.modules || []
  if (allowed.includes('*') || allowed.includes('all')) return true
  const aliases = COLLECTION_PERMISSION_ALIASES[cleanModule] || [cleanModule]
  return aliases.some((alias) => allowed.includes(alias))
}

export function requirePermission(moduleResolver) {
  return async (req, _res, next) => {
    try {
      if (!req.user) return next(new ApiError(401, 'Please sign in to continue.'))
      const moduleKey =
        typeof moduleResolver === 'function' ? moduleResolver(req) : String(moduleResolver || '')
      const permissions = req.permissions || (await resolveUserPermissions(req.user))
      req.permissions = permissions
      const mode = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? 'read' : 'write'
      if (!hasPermission(permissions, moduleKey, mode)) {
        return next(new ApiError(403, 'You do not have permission to perform this action.'))
      }
      return next()
    } catch (err) {
      return next(err)
    }
  }
}
