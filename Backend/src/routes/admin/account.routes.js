import { Router } from 'express'
import {
  deleteStaffAction,
  getLoginHistoryAction,
  getPasswordAction,
  getProfileAction,
  heartbeatLoginHistoryAction,
  listActivityAction,
  listStaffAction,
  postPasswordAction,
  saveStaffAction,
  updateProfileAction,
} from '../../controllers/admin/account.controller.js'
import { requireAuth, requireDb, requirePermission, verifyCsrf } from '../../middleware/auth.middleware.js'

const router = Router()
const protect = [requireDb, requireAuth, verifyCsrf]

router.get('/profile', ...protect, getProfileAction)
router.post('/profile', ...protect, updateProfileAction)
router.patch('/profile', ...protect, updateProfileAction)

router.get('/password', ...protect, getPasswordAction)
router.post('/password', ...protect, postPasswordAction)

router.get('/login-history', ...protect, getLoginHistoryAction)
router.post('/login-history', ...protect, heartbeatLoginHistoryAction)

const requireStaffPerm = requirePermission('staff')
const requireActivityPerm = requirePermission('analytics')

router.get('/staff', ...protect, requireStaffPerm, listStaffAction)
router.post('/staff', ...protect, requireStaffPerm, saveStaffAction)
router.put('/staff/:id', ...protect, requireStaffPerm, saveStaffAction)
router.patch('/staff/:id', ...protect, requireStaffPerm, saveStaffAction)
router.delete('/staff', ...protect, requireStaffPerm, deleteStaffAction)
router.delete('/staff/:id', ...protect, requireStaffPerm, deleteStaffAction)

router.get('/users', ...protect, requireStaffPerm, listStaffAction)
router.post('/users', ...protect, requireStaffPerm, saveStaffAction)
router.put('/users/:id', ...protect, requireStaffPerm, saveStaffAction)
router.patch('/users/:id', ...protect, requireStaffPerm, saveStaffAction)
router.delete('/users', ...protect, requireStaffPerm, deleteStaffAction)
router.delete('/users/:id', ...protect, requireStaffPerm, deleteStaffAction)

router.get('/activity', ...protect, requireActivityPerm, listActivityAction)

export default router
