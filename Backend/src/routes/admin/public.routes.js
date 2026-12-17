import { Router } from 'express'
import {
  blogClickAction,
  bootstrapAction,
  publicInquiryAction,
  publicTrafficAction,
} from '../../controllers/admin/public.controller.js'

const router = Router()

router.get('/bootstrap', bootstrapAction)
router.post('/blogs/:slug/click', blogClickAction)
router.post('/inquiries', publicInquiryAction)
router.post('/traffic', publicTrafficAction)

export default router
