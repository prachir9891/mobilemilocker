import { getBootstrapData, trackWebsiteBlogClick, trackWebsiteTraffic } from '../../services/website/site.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const bootstrapSiteAction = asyncHandler(async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.status(200).json(await getBootstrapData())
})

export const trackBlogClickAction = asyncHandler(async (req, res) => {
  res.status(200).json(await trackWebsiteBlogClick(req.params.slug))
})

export const trackTrafficAction = asyncHandler(async (req, res) => {
  res.status(200).json(await trackWebsiteTraffic(req, req.body))
})
