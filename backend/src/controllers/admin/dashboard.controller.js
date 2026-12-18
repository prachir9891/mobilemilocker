import { hasPermission } from '../../middleware/auth.middleware.js'
import { getDashboardSummary, recordWorkspaceTraffic, saveSearchTotals } from '../../services/admin/dashboard.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const getDashboardAction = asyncHandler(async (req, res) => {
  const result = await getDashboardSummary(req.query.days)
  result.canEditSearch = hasPermission(req.permissions, 'analytics', 'write')
  res.status(200).json(result)
})

export const postTrafficAction = asyncHandler(async (req, res) => {
  const result = await recordWorkspaceTraffic(req.session, req.body || {})
  res.status(200).json(result)
})

export const postSearchTotalsAction = asyncHandler(async (req, res) => {
  const result = await saveSearchTotals(req.body || {})
  res.status(200).json(result)
})
