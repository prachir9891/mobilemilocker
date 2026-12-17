import { sanitizeUser } from '../../middleware/auth.middleware.js'
import {
  deleteStaff,
  getLoginHistory,
  getPasswordHistory,
  handlePasswordAction,
  listActivityLogs,
  listStaff,
  recordHeartbeat,
  saveStaff,
  updateProfile,
} from '../../services/admin/account.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const getProfileAction = asyncHandler(async (req, res) => {
  res.status(200).json({ ok: true, profile: sanitizeUser(req.user) })
})

export const updateProfileAction = asyncHandler(async (req, res) => {
  const result = await updateProfile(req.user, req.body || {})
  res.status(200).json(result)
})

export const getLoginHistoryAction = asyncHandler(async (req, res) => {
  const result = await getLoginHistory(req.user, req.session, req.query.page)
  res.status(200).json(result)
})

export const heartbeatLoginHistoryAction = asyncHandler(async (req, res) => {
  const result = await recordHeartbeat(req.session, Boolean(req.body?.active))
  res.status(200).json(result)
})

export const getPasswordAction = asyncHandler(async (req, res) => {
  const result = await getPasswordHistory(req.user)
  res.status(200).json(result)
})

export const postPasswordAction = asyncHandler(async (req, res) => {
  const result = await handlePasswordAction(req, req.body || {})
  res.status(200).json(result)
})

export const listStaffAction = asyncHandler(async (_req, res) => {
  const result = await listStaff()
  res.status(200).json(result)
})

export const saveStaffAction = asyncHandler(async (req, res) => {
  const id = req.params.id || req.query.id || ''
  const result = await saveStaff(req.user, id, req.body || {})
  res.status(id ? 200 : 201).json(result)
})

export const deleteStaffAction = asyncHandler(async (req, res) => {
  const id = req.params.id || req.query.id || ''
  const result = await deleteStaff(req.user, id)
  res.status(200).json(result)
})

export const listActivityAction = asyncHandler(async (_req, res) => {
  const result = await listActivityLogs()
  res.status(200).json(result)
})
