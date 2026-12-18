import { Router } from 'express'
import { submitInquiry } from '../../controllers/website/inquiry.controller.js'

const router = Router()

router.post('/', submitInquiry)

export default router
