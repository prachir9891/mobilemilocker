import { randomUUID } from 'node:crypto'
import { isDbConnected } from '../../config/db.js'
import { History } from '../../models/admin/History.model.js'
import { Session } from '../../models/admin/Session.model.js'
import { User } from '../../models/admin/User.model.js'
import { sanitizeUser } from '../../middleware/auth.middleware.js'
import { ApiError } from '../../utils/ApiError.js'
import { decryptText, encryptText, hashPassword, parseClientMeta, verifyPassword } from '../../utils/crypto.js'
import { memoryStore } from '../../utils/memoryStore.js'
import { validateEmail, validatePassword } from './auth.service.js'

function formatLoginHistoryRows(rows, currentHistoryId) {
  const nowMs = Date.now()
  return rows.map((row) => {
    const loginMs = new Date(row.at).getTime()
    const lastSeenMs = new Date(row.lastSeenAt || row.at).getTime()
    const endedMs = row.endedAt ? new Date(row.endedAt).getTime() : null
    const durationSeconds = Math.max(0, Math.floor(((endedMs || lastSeenMs) - loginMs) / 1000))
    let status = 'Ended'
    if (!endedMs) {
      status = nowMs - lastSeenMs < 2 * 60 * 1000 ? 'Online' : 'Idle'
    }
    return {
      id: String(row._id),
      loginAt: row.at,
      current: String(row._id) === currentHistoryId,
      device: row.device || 'Desktop',
      browser: row.browser || 'Browser',
      city: row.city || '',
      ip: row.ip || '127.0.0.1',
      userAgent: row.userAgent || '',
      activeSeconds: row.activeSeconds || 0,
      durationSeconds,
      status,
      lastSeenAt: row.lastSeenAt || row.at,
      endedAt: row.endedAt || null,
    }
  })
}

function formatPasswordHistoryRows(rows) {
  return rows.map((row) => ({
    id: String(row._id),
    changedAt: row.at,
    hasPassword: Boolean(row.encryptedPassword),
    device: row.device || 'Desktop',
    userAgent: row.userAgent || '',
    ip: row.ip || '127.0.0.1',
  }))
}

export async function updateProfile(user, body) {
  const name = String(body.name || user.name || '').trim()
  if (!name) throw new ApiError(400, 'Enter your name.')

  const profile = {
    ...(user.profile || {}),
    shop: String(body.shop ?? user.profile?.shop ?? '').trim(),
    mobile: String(body.mobile ?? user.profile?.mobile ?? '').trim(),
    address: String(body.address ?? user.profile?.address ?? '').trim(),
  }

  if (!isDbConnected()) {
    user.name = name
    user.profile = profile
    memoryStore.history.push({
      _id: randomUUID(),
      userId: user._id,
      actorName: user.name,
      type: 'profile-updated',
      at: new Date(),
      detail: 'Updated profile details',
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
    return { ok: true, profile: sanitizeUser(user) }
  }

  const updated = await User.findByIdAndUpdate(
    user._id,
    { $set: { name, profile } },
    { new: true },
  )

  await History.create({
    userId: user._id,
    actorName: updated.name,
    type: 'profile-updated',
    detail: 'Updated profile details',
  })

  return { ok: true, profile: sanitizeUser(updated) }
}

export async function getLoginHistory(user, session, pageParam) {
  const page = Math.max(1, Number.parseInt(pageParam || '1', 10) || 1)
  const limit = 25
  const skip = (page - 1) * limit
  const currentHistoryId = session?.historyId ? String(session.historyId) : ''

  if (!isDbConnected()) {
    const all = memoryStore.history
      .filter((row) => String(row.userId) === String(user._id) && row.type === 'login')
      .sort((a, b) => new Date(b.at) - new Date(a.at))
    const rows = all.slice(skip, skip + limit)
    return { ok: true, history: formatLoginHistoryRows(rows, currentHistoryId), total: all.length }
  }

  const filter = { userId: user._id, type: 'login' }
  const [rows, total] = await Promise.all([
    History.find(filter).sort({ at: -1 }).skip(skip).limit(limit).lean(),
    History.countDocuments(filter),
  ])

  return { ok: true, history: formatLoginHistoryRows(rows, currentHistoryId), total }
}

export async function recordHeartbeat(session, active) {
  if (session?.historyId) {
    if (!isDbConnected()) {
      const entry = memoryStore.history.find(
        (row) => String(row._id) === String(session.historyId),
      )
      if (entry) {
        entry.lastSeenAt = new Date()
        if (active) entry.activeSeconds = (entry.activeSeconds || 0) + 30
      }
      return { ok: true }
    }

    await History.updateOne(
      { _id: session.historyId },
      {
        $set: { lastSeenAt: new Date() },
        ...(active ? { $inc: { activeSeconds: 30 } } : {}),
      },
    )
  }
  return { ok: true }
}

export async function getPasswordHistory(user) {
  if (!isDbConnected()) {
    const rows = memoryStore.history
      .filter((row) => String(row.userId) === String(user._id) && row.type === 'password-changed')
      .sort((a, b) => new Date(b.at) - new Date(a.at))
      .slice(0, 50)
    return { ok: true, history: formatPasswordHistoryRows(rows) }
  }

  const rows = await History.find({ userId: user._id, type: 'password-changed' })
    .select('+encryptedPassword')
    .sort({ at: -1 })
    .limit(50)
    .lean()

  return { ok: true, history: formatPasswordHistoryRows(rows) }
}

export async function handlePasswordAction(req, body) {
  if (!isDbConnected()) {
    const user = memoryStore.users.find((item) => String(item._id) === String(req.user._id))
    if (!user) throw new ApiError(404, 'Account not found.')

    if (body.action === 'reveal') {
      if (!(await verifyPassword(String(body.currentPassword || ''), user.password))) {
        throw new ApiError(403, 'Current account password is incorrect.')
      }
      const entry = memoryStore.history.find(
        (item) =>
          String(item._id) === String(body.id) &&
          String(item.userId) === String(req.user._id) &&
          item.type === 'password-changed',
      )
      if (!entry?.encryptedPassword) {
        throw new ApiError(404, 'Historical password entry not found.')
      }
      return { ok: true, password: decryptText(entry.encryptedPassword) }
    }

    const currentPassword = String(body.currentPassword || '')
    const newPassword = validatePassword(body.newPassword)
    const confirmPassword = String(body.confirmPassword || '')

    if (!(await verifyPassword(currentPassword, user.password))) {
      throw new ApiError(400, 'Current password is incorrect.')
    }
    if (newPassword !== confirmPassword) {
      throw new ApiError(400, 'New passwords do not match.')
    }

    user.password = await hashPassword(newPassword)
    memoryStore.sessions = memoryStore.sessions.filter(
      (item) =>
        String(item.userId) !== String(req.user._id) ||
        String(item._id) === String(req.session._id),
    )

    const meta = parseClientMeta(req)
    memoryStore.history.push({
      _id: randomUUID(),
      userId: req.user._id,
      actorName: req.user.name,
      type: 'password-changed',
      at: new Date(),
      lastSeenAt: new Date(),
      endedAt: null,
      activeSeconds: 0,
      detail: 'Password updated',
      encryptedPassword: encryptText(newPassword),
      ...meta,
    })

    return getPasswordHistory(req.user)
  }

  const userWithPass = await User.findById(req.user._id).select('+password')
  if (!userWithPass) throw new ApiError(404, 'Account not found.')

  if (body.action === 'reveal') {
    const currentPassword = String(body.currentPassword || '')
    if (!(await verifyPassword(currentPassword, userWithPass.password))) {
      throw new ApiError(403, 'Current account password is incorrect.')
    }
    const entry = await History.findOne({
      _id: body.id,
      userId: req.user._id,
      type: 'password-changed',
    }).select('+encryptedPassword')
    if (!entry || !entry.encryptedPassword) {
      throw new ApiError(404, 'Historical password entry not found.')
    }
    return { ok: true, password: decryptText(entry.encryptedPassword) }
  }

  const currentPassword = String(body.currentPassword || '')
  const newPassword = validatePassword(body.newPassword)
  const confirmPassword = String(body.confirmPassword || '')

  if (!(await verifyPassword(currentPassword, userWithPass.password))) {
    throw new ApiError(400, 'Current password is incorrect.')
  }
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, 'New passwords do not match.')
  }

  userWithPass.password = await hashPassword(newPassword)
  await userWithPass.save()

  await Session.deleteMany({ userId: req.user._id, _id: { $ne: req.session._id } })

  const meta = parseClientMeta(req)
  await History.create({
    userId: req.user._id,
    actorName: req.user.name,
    type: 'password-changed',
    at: new Date(),
    detail: 'Password updated',
    encryptedPassword: encryptText(newPassword),
    ...meta,
  })

  return getPasswordHistory(req.user)
}

export async function listStaff() {
  if (!isDbConnected()) {
    return {
      ok: true,
      records: memoryStore.users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.state,
      })),
    }
  }

  const users = await User.find().sort({ createdAt: 1 }).lean()
  return {
    ok: true,
    records: users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.state,
    })),
  }
}

export async function saveStaff(actor, id, body) {
  const name = String(body.name || '').trim()
  if (!name) throw new ApiError(400, 'Administrator name is required.')
  const email = validateEmail(body.email)
  const role = String(body.role || 'staff').trim()
  const state = ['active', 'pending', 'inactive'].includes(body.status) ? body.status : 'active'

  if (!isDbConnected()) {
    if (id) {
      const target = memoryStore.users.find((u) => String(u._id) === String(id))
      if (!target) throw new ApiError(404, 'Administrator not found.')
      if (memoryStore.users.some((u) => u.email === email && String(u._id) !== String(id))) {
        throw new ApiError(409, 'Another user already uses this email.')
      }
      target.name = name
      target.email = email
      target.role = role
      target.state = state
      if (body.password) target.password = await hashPassword(validatePassword(body.password))
      if (state !== 'active') {
        memoryStore.sessions = memoryStore.sessions.filter(
          (s) => String(s.userId) !== String(target._id),
        )
      }
      memoryStore.history.push({
        _id: randomUUID(),
        userId: actor._id,
        actorName: actor.name,
        type: 'staff-updated',
        at: new Date(),
        detail: `Updated ${email} (${role}, ${state})`,
      })
      return {
        ok: true,
        record: { id: String(target._id), name: target.name, email: target.email, role: target.role, status: target.state },
      }
    }

    if (memoryStore.users.some((u) => u.email === email)) {
      throw new ApiError(409, 'An administrator with this email already exists.')
    }
    const created = {
      _id: randomUUID(),
      name,
      email,
      password: await hashPassword(validatePassword(body.password)),
      role,
      state,
      profile: {},
      createdAt: new Date(),
    }
    memoryStore.users.push(created)
    memoryStore.history.push({
      _id: randomUUID(),
      userId: actor._id,
      actorName: actor.name,
      type: 'staff-created',
      at: new Date(),
      detail: `Created ${email} (${role})`,
    })
    return {
      ok: true,
      record: { id: String(created._id), name: created.name, email: created.email, role: created.role, status: created.state },
    }
  }

  if (id) {
    const target = await User.findById(id)
    if (!target) throw new ApiError(404, 'Administrator not found.')
    const duplicate = await User.findOne({ email, _id: { $ne: id } })
    if (duplicate) throw new ApiError(409, 'Another user already uses this email.')

    target.name = name
    target.email = email
    target.role = role
    target.state = state
    if (body.password) {
      target.password = await hashPassword(validatePassword(body.password))
    }
    await target.save()
    if (state !== 'active') {
      await Session.deleteMany({ userId: target._id })
    }

    await History.create({
      userId: actor._id,
      actorName: actor.name,
      type: 'staff-updated',
      detail: `Updated ${email} (${role}, ${state})`,
    })

    return {
      ok: true,
      record: { id: String(target._id), name: target.name, email: target.email, role: target.role, status: target.state },
    }
  }

  const duplicate = await User.findOne({ email })
  if (duplicate) throw new ApiError(409, 'An administrator with this email already exists.')
  const password = validatePassword(body.password)

  const created = await User.create({
    name,
    email,
    password: await hashPassword(password),
    role,
    state,
  })

  await History.create({
    userId: actor._id,
    actorName: actor.name,
    type: 'staff-created',
    detail: `Created ${email} (${role})`,
  })

  return {
    ok: true,
    record: { id: String(created._id), name: created.name, email: created.email, role: created.role, status: created.state },
  }
}

export async function deleteStaff(actor, id) {
  if (!id) throw new ApiError(400, 'Administrator ID is required.')
  if (String(actor._id) === String(id)) {
    throw new ApiError(400, 'You cannot delete your own active account.')
  }

  if (!isDbConnected()) {
    const index = memoryStore.users.findIndex((u) => String(u._id) === String(id))
    if (index < 0) throw new ApiError(404, 'Administrator not found.')
    const [target] = memoryStore.users.splice(index, 1)
    memoryStore.sessions = memoryStore.sessions.filter((s) => String(s.userId) !== String(id))
    memoryStore.history.push({
      _id: randomUUID(),
      userId: actor._id,
      actorName: actor.name,
      type: 'staff-deleted',
      at: new Date(),
      detail: `Deleted ${target.email}`,
    })
    return { ok: true }
  }

  const target = await User.findById(id)
  if (!target) throw new ApiError(404, 'Administrator not found.')
  await Session.deleteMany({ userId: target._id })
  await User.deleteOne({ _id: target._id })

  await History.create({
    userId: actor._id,
    actorName: actor.name,
    type: 'staff-deleted',
    detail: `Deleted ${target.email}`,
  })

  return { ok: true }
}

export async function listActivityLogs() {
  if (!isDbConnected()) {
    const rows = [...memoryStore.history].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 200)
    return {
      ok: true,
      records: rows.map((row) => ({
        id: String(row._id),
        name: row.actorName || 'System',
        type: row.type,
        detail: row.detail || '',
        at: row.at,
      })),
    }
  }

  const rows = await History.find().sort({ at: -1 }).limit(200).populate('userId', 'name').lean()
  return {
    ok: true,
    records: rows.map((row) => ({
      id: String(row._id),
      name: row.userId?.name || row.actorName || 'System',
      type: row.type,
      detail: row.detail || '',
      at: row.at,
    })),
  }
}
