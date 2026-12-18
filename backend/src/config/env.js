import dotenv from 'dotenv'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const backendDir = fileURLToPath(new URL('../../', import.meta.url))

dotenv.config({ path: resolve(backendDir, '.env') })
if (existsSync('/etc/secrets/.env')) {
  dotenv.config({ path: '/etc/secrets/.env', override: false })
}

const onRender = process.env.RENDER === 'true'
const nodeEnv = process.env.NODE_ENV || 'development'
const port = onRender
  ? process.env.PORT || 10000
  : process.env.BACKEND_PORT || process.env.PORT || 3019
const configuredOrigins = process.env.CORS_ORIGIN ||
  'http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:5188,http://localhost:5188'
const renderAdminOrigin = onRender && process.env.RENDER_EXTERNAL_HOSTNAME
  ? process.env.ADMIN_ORIGIN || ''
  : ''
const productionProjectOrigins =
  nodeEnv === 'production'
    ? 'https://mobilemilock.vercel.app,https://mobilemilocker.vercel.app,https://mobilemilocker-pl2b.vercel.app,https://mobilemi.vercel.app'
    : ''

export const env = {
  nodeEnv,
  port: Number(port),
  host: onRender ? '0.0.0.0' : process.env.HOST || '127.0.0.1',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mobileemilockeradmin',
  websiteDbName: process.env.WEBSITE_DB_NAME || 'mobileemilockerwebsite',
  useMemoryStore: process.env.AUTH_STORE === 'memory',
  fallbackRecordsPath: resolve(backendDir, process.env.FALLBACK_RECORDS_PATH || 'data/fallback-records.json'),
  uploadsDir: resolve(backendDir, process.env.UPLOADS_DIR || 'uploads'),
  redisUrl: process.env.REDIS_URL || '',
  corsOrigin: [configuredOrigins, renderAdminOrigin, productionProjectOrigins].filter(Boolean).join(','),
  jwtSecret: process.env.JWT_SECRET || 'change-this-admin-secret-in-production',
  setupToken: process.env.EMI_SETUP_TOKEN || '',
  defaultAdminName: process.env.DEFAULT_ADMIN_NAME || 'Super Admin',
  defaultAdminEmail: process.env.DEFAULT_ADMIN_EMAIL || '',
  defaultAdminPassword: process.env.DEFAULT_ADMIN_PASSWORD || '',
  sessionCookie: 'emi_admin_session',
  csrfCookie: 'emi_admin_csrf',
  sessionTtlMs: 7 * 24 * 60 * 60 * 1000,
}
