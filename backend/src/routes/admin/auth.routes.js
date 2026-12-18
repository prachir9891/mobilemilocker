import { Router } from 'express'
import {
  legacyAuthAction,
  loginAction,
  logoutAction,
  registerAction,
  sessionAction,
} from '../../controllers/admin/auth.controller.js'
import { requireDb, verifyCsrf } from '../../middleware/auth.middleware.js'

const router = Router()

router.get('/auth/session', requireDb, sessionAction)
router.post('/auth/login', requireDb, verifyCsrf, loginAction)
router.post('/auth/register', requireDb, verifyCsrf, registerAction)
router.post('/auth/logout', verifyCsrf, logoutAction)

router.get('/auth', requireDb, legacyAuthAction)
router.post('/auth', requireDb, verifyCsrf, legacyAuthAction)

export default router
