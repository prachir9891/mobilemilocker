import { env } from '../config/env.js'

export function errorHandler(err, _req, res, _next) {
  const statusCode = err?.statusCode || err?.status || 500
  const message =
    err?.type === 'entity.parse.failed'
      ? 'Invalid JSON payload.'
      : err?.message || 'Internal server error.'

  if (statusCode === 500) {
    console.error('[Backend]', err)
  }

  res.status(statusCode).json({
    ok: false,
    error: message,
    ...(err?.errors?.length ? { errors: err.errors } : {}),
    ...(env.nodeEnv === 'development' && statusCode >= 500 ? { stack: err?.stack } : {}),
  })
}
