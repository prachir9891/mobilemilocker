import { env } from '../../config/env.js'
import { cookieOptions } from '../../middleware/auth.middleware.js'
import { getSessionState, loginUser, logoutUser, registerUser } from '../../services/admin/auth.service.js'
import { ApiError } from '../../utils/ApiError.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const sessionAction = asyncHandler(async (req, res) => {
  const result = await getSessionState(req)
  res.status(200).json(result)
})

export const loginAction = asyncHandler(async (req, res) => {
  const { token, csrf, user, permissions } = await loginUser(req, req.body || {})
  res.cookie(env.sessionCookie, token, cookieOptions())
  res.cookie(env.csrfCookie, csrf, cookieOptions())
  res.status(200).json({ ok: true, user, csrf, permissions })
})

export const registerAction = asyncHandler(async (req, res) => {
  const result = await registerUser(req.body || {})
  res.status(201).json(result)
})

export const logoutAction = asyncHandler(async (req, res) => {
  const result = await logoutUser(req)
  res.clearCookie(env.sessionCookie, { path: '/' })
  res.status(200).json(result)
})

export const legacyAuthAction = asyncHandler(async (req, res, next) => {
  const action = String(req.query.action || 'session')
  if (action === 'session' && req.method === 'GET') return sessionAction(req, res, next)
  if (action === 'login' && req.method === 'POST') return loginAction(req, res, next)
  if (action === 'register' && req.method === 'POST') return registerAction(req, res, next)
  if (action === 'logout' && req.method === 'POST') return logoutAction(req, res, next)
  throw new ApiError(404, 'Auth action not found.')
})
