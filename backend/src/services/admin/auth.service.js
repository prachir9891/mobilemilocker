import { randomUUID } from 'node:crypto'
import { isDbConnected } from '../../config/db.js'
import { env } from '../../config/env.js'
import { History } from '../../models/admin/History.model.js'
import { Session } from '../../models/admin/Session.model.js'
import { User } from '../../models/admin/User.model.js'
import { resolveUserPermissions, sanitizeUser } from '../../middleware/auth.middleware.js'
import { ApiError } from '../../utils/ApiError.js'
import { hashPassword, parseClientMeta, randomToken, safeEqual, verifyPassword } from '../../utils/crypto.js'
import { ensureMemoryDefaultAdmin, memoryStore } from '../../utils/memoryStore.js'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  const email = String(value || '').trim().toLowerCase()
  if (!emailRegex.test(email)) throw new ApiError(400, 'Enter a valid email address.')
  return email
}

export function validatePassword(value) {
  const password = String(value || '')
  if (password.length < 8) throw new ApiError(400, 'Password must be at least 8 characters.')
  return password
}

export async function getSessionState(req) {
  if (req.user && req.session) {
    return {
      ok: true,
      authenticated: true,
      canSetUp: false,
      csrf: req.session.csrf,
      user: sanitizeUser(req.user),
      permissions: await resolveUserPermissions(req.user),
    }
  }

  let canSetUp = false
  if (isDbConnected()) {
    await ensureDefaultAdmin()
    canSetUp = !(await User.exists({}))
  } else if (env.nodeEnv !== 'production') {
    await ensureMemoryDefaultAdmin()
    canSetUp = memoryStore.users.length === 0
  }

  return {
    ok: true,
    authenticated: false,
    canSetUp,
    csrf: req.csrfToken,
    user: null,
  }
}

export async function loginUser(req, body) {
  const email = validateEmail(body.email)
  const password = String(body.password || '')
  if (!password) throw new ApiError(400, 'Enter your password.')

  const meta = parseClientMeta(req)
  const token = randomToken(32)
  const csrf = randomToken(24)

  if (!isDbConnected()) {
    await ensureMemoryDefaultAdmin()
    const user = memoryStore.users.find((item) => item.email === email && item.state === 'active')
    if (!user || !(await verifyPassword(password, user.password))) {
      throw new ApiError(401, 'Invalid email or password.')
    }

    const historyId = randomUUID()
    memoryStore.history.push({
      _id: historyId,
      userId: user._id,
      actorName: user.name,
      type: 'login',
      at: new Date(),
      lastSeenAt: new Date(),
      endedAt: null,
      activeSeconds: 0,
      detail: `${meta.device} · ${meta.browser}`,
      encryptedPassword: '',
      ...meta,
    })

    memoryStore.sessions.push({
      _id: randomUUID(),
      token,
      csrf,
      userId: user._id,
      expiresAt: new Date(Date.now() + env.sessionTtlMs),
      historyId,
    })

    return { token, csrf, user: sanitizeUser(user), permissions: await resolveUserPermissions(user) }
  }

  await ensureDefaultAdmin()
  const user = await User.findOne({ email, state: 'active' }).select('+password')
  if (!user || !(await verifyPassword(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password.')
  }

  const history = await History.create({
    userId: user._id,
    actorName: user.name,
    type: 'login',
    at: new Date(),
    lastSeenAt: new Date(),
    detail: `${meta.device} · ${meta.browser}`,
    ...meta,
  })

  await Session.create({
    token,
    csrf,
    userId: user._id,
    expiresAt: new Date(Date.now() + env.sessionTtlMs),
    historyId: history._id,
  })

  return {
    token,
    csrf,
    user: sanitizeUser(user),
    permissions: await resolveUserPermissions(user),
  }
}

export async function registerUser(body) {
  const name = String(body.name || '').trim()
  if (!name) throw new ApiError(400, 'Enter your full name.')
  const email = validateEmail(body.email)
  const password = validatePassword(body.password)

  if (!isDbConnected()) {
    await ensureMemoryDefaultAdmin()
    if (memoryStore.users.some((item) => item.email === email)) {
      throw new ApiError(409, 'An account with this email already exists.')
    }
    const isFirst = memoryStore.users.length === 0
    const user = {
      _id: randomUUID(),
      name,
      email,
      password: await hashPassword(password),
      role: isFirst ? 'super-admin' : 'staff',
      state: isFirst ? 'active' : 'pending',
      profile: {
        shop: String(body.shop || '').trim(),
        mobile: String(body.mobile || '').trim(),
        address: String(body.address || body.city || '').trim(),
      },
      createdAt: new Date(),
    }
    memoryStore.users.push(user)
    memoryStore.history.push({
      _id: randomUUID(),
      userId: user._id,
      actorName: user.name,
      type: 'register',
      at: new Date(),
      detail: isFirst ? 'Initial super administrator created' : 'Account registered (pending approval)',
      lastSeenAt: new Date(),
      endedAt: null,
      activeSeconds: 0,
      ip: '127.0.0.1',
      userAgent: '',
      device: 'Server',
      browser: 'System',
      city: '',
      encryptedPassword: '',
    })
    return { ok: true, pending: !isFirst, user: sanitizeUser(user) }
  }

  const existing = await User.findOne({ email })
  if (existing) throw new ApiError(409, 'An account with this email already exists.')

  const hasUsers = Boolean(await User.exists({}))
  if (!hasUsers && env.nodeEnv === 'production' &&
      (!env.setupToken || !safeEqual(String(body.setupToken || ''), env.setupToken))) {
    throw new ApiError(403, 'A valid installation setup token is required.')
  }

  const isFirst = !hasUsers
  const user = await User.create({
    name,
    email,
    password: await hashPassword(password),
    role: isFirst ? 'super-admin' : 'staff',
    state: isFirst ? 'active' : 'pending',
    profile: {
      shop: String(body.shop || '').trim(),
      mobile: String(body.mobile || '').trim(),
      address: String(body.address || body.city || '').trim(),
    },
  })

  await History.create({
    userId: user._id,
    actorName: user.name,
    type: 'register',
    detail: isFirst ? 'Initial super administrator created' : 'Account registered (pending approval)',
  })

  return {
    ok: true,
    pending: !isFirst,
    user: sanitizeUser(user),
  }
}

export async function logoutUser(req) {
  if (req.session) {
    if (!isDbConnected()) {
      if (req.session.historyId) {
        const historyEntry = memoryStore.history.find(
          (item) => String(item._id) === String(req.session.historyId),
        )
        if (historyEntry) historyEntry.endedAt = new Date()
      }
      const idx = memoryStore.sessions.findIndex(
        (item) => String(item._id) === String(req.session._id),
      )
      if (idx >= 0) memoryStore.sessions.splice(idx, 1)
      return { ok: true }
    }

    if (req.session.historyId) {
      await History.updateOne(
        { _id: req.session.historyId },
        { $set: { endedAt: new Date() } },
      )
    }
    await Session.deleteOne({ _id: req.session._id })
  }
  return { ok: true }
}

let seedPromise = null

export async function ensureDefaultAdmin() {
  if (!isDbConnected()) return null
  if (!env.defaultAdminEmail || !env.defaultAdminPassword) return null
  if (seedPromise) return seedPromise

  seedPromise = (async () => {
    try {
      const email = validateEmail(env.defaultAdminEmail)
      if (await User.exists({ email })) return null

      const password = validatePassword(env.defaultAdminPassword)
      const user = await User.create({
        name: env.defaultAdminName,
        email,
        password: await hashPassword(password),
        role: 'super-admin',
        state: 'active',
        profile: {
          shop: 'Mobile EMI Locker HQ',
          mobile: '',
          address: '',
        },
      })

      await History.create({
        userId: user._id,
        actorName: user.name,
        type: 'seed-admin',
        detail: `Default super administrator seeded (${email})`,
      })

      console.log(`[Backend] Seeded default super-admin: ${email}`)
      return sanitizeUser(user)
    } finally {
      seedPromise = null
    }
  })()

  return seedPromise
}
