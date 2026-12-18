import {
  createPublicInquiry,
  getPublicSiteBootstrap,
  recordPublicTraffic,
  trackBlogClick,
} from '../../services/admin/public.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const bootstrapAction = asyncHandler(async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json(await getPublicSiteBootstrap())
})

export const blogClickAction = asyncHandler(async (req, res) => {
  res.status(200).json(await trackBlogClick(req.params.slug))
})

export const publicInquiryAction = asyncHandler(async (req, res) => {
  const result = await createPublicInquiry(req.body || {})
  res.status(201).json(result)
})

export const publicTrafficAction = asyncHandler(async (req, res) => {
  const result = await recordPublicTraffic(req, req.body || {})
  res.status(200).json(result)
})
