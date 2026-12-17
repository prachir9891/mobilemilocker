import { Router } from 'express'
import {
  getDistributorsAction,
  postDistributorsAction,
} from '../../controllers/admin/distributor.controller.js'
import { requireAuth, requireDb, requirePermission, verifyCsrf } from '../../middleware/auth.middleware.js'

const router = Router()
const protect = [requireDb, requireAuth, verifyCsrf, requirePermission('super-distributors')]

router.get('/', ...protect, getDistributorsAction)
router.get('/:id', ...protect, getDistributorsAction)
router.post('/', ...protect, postDistributorsAction)
router.post('/:id', ...protect, postDistributorsAction)

export default router
