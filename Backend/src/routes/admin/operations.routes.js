import { Router } from 'express'
import {
  deleteEmailAction,
  deleteMediaAction,
  deleteSeoAction,
  getAlertsAction,
  getEmailAction,
  getMediaAction,
  getSeoAction,
  postAlertsAction,
  postEmailAction,
  postMediaAction,
  postSeoAction,
  updateEmailAction,
} from '../../controllers/admin/operations.controller.js'
import { requireAuth, requireDb, requirePermission, verifyCsrf } from '../../middleware/auth.middleware.js'

const router = Router()
const protect = [requireDb, requireAuth, verifyCsrf]
const mediaPerm = requirePermission('media')
const seoPerm = requirePermission('seo')
const emailPerm = requirePermission('email')
const alertsPerm = requirePermission('alerts')

router.get('/media', ...protect, mediaPerm, getMediaAction)
router.post('/media', ...protect, mediaPerm, postMediaAction)
router.delete('/media', ...protect, mediaPerm, deleteMediaAction)
router.delete('/media/:id', ...protect, mediaPerm, deleteMediaAction)

router.get('/seo', ...protect, seoPerm, getSeoAction)
router.post('/seo', ...protect, seoPerm, postSeoAction)
router.delete('/seo', ...protect, seoPerm, deleteSeoAction)
router.post('/seo/:id', ...protect, seoPerm, postSeoAction)
router.put('/seo/:id', ...protect, seoPerm, postSeoAction)
router.patch('/seo/:id', ...protect, seoPerm, postSeoAction)

router.get('/email', ...protect, emailPerm, getEmailAction)
router.post('/email', ...protect, emailPerm, postEmailAction)
router.post('/email/:id', ...protect, emailPerm, postEmailAction)
router.put('/email', ...protect, emailPerm, updateEmailAction)
router.delete('/email', ...protect, emailPerm, deleteEmailAction)

router.get('/alerts', ...protect, alertsPerm, getAlertsAction)
router.post('/alerts', ...protect, alertsPerm, postAlertsAction)

export default router
