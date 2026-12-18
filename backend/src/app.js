import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { attachSession } from './middleware/auth.middleware.js'
import { errorHandler } from './middleware/error.middleware.js'
import { notFoundHandler } from './middleware/notFound.middleware.js'
import apiRoutes, { adminRoutes } from './routes/index.js'
import { ApiError } from './utils/ApiError.js'

const app = express()
app.set('trust proxy', 1)
const allowedOrigins = env.corsOrigin.split(',').map((item) => item.trim()).filter(Boolean)
const isAllowedProductionVercelOrigin = (origin) =>
  env.nodeEnv === 'production' &&
  /^https:\/\/(?:mobilemi(?:lock(?:er)?)?(?:-[a-z0-9-]+)*|[a-z0-9-]+-prachi-5409)\.vercel\.app$/i.test(origin)

app.disable('x-powered-by')
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || isAllowedProductionVercelOrigin(origin)) {
      return callback(null, true)
    }
    if (env.nodeEnv !== 'production' && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) {
      return callback(null, true)
    }
    return callback(new ApiError(403, 'Not allowed by CORS'))
  },
  credentials: true,
}))
if (env.nodeEnv !== 'test') app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'))

app.use('/uploads', express.static(env.uploadsDir))
app.use('/api', apiRoutes)

const adminMiddleware = [
  express.json({ limit: '15mb' }),
  express.urlencoded({ extended: true, limit: '15mb' }),
  cookieParser(),
  attachSession,
]
app.use('/api/v1/admin', ...adminMiddleware, adminRoutes, notFoundHandler)
app.use('/api', ...adminMiddleware, adminRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
