import { getHealthStatus } from '../services/health.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const healthCheck = asyncHandler(async (_req, res) => {
  const health = getHealthStatus()
  res.setHeader('Cache-Control', 'no-store')
  res.status(health.ok ? 200 : 503).json(health)
})
