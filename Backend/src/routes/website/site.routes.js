import { Router } from 'express'
import {
  bootstrapSiteAction,
  trackBlogClickAction,
  trackTrafficAction,
} from '../../controllers/website/site.controller.js'

const router = Router()

router.get('/bootstrap', bootstrapSiteAction)
router.post('/blogs/:slug/click', trackBlogClickAction)
router.post('/traffic', trackTrafficAction)

export default router
