import { once } from 'node:events'
import { createServer } from 'node:http'
import app from './src/app.js'
import { connectDB, disconnectDB } from './src/config/db.js'
import { env } from './src/config/env.js'
import { connectRedis, disconnectRedis } from './src/config/redis.js'
import { ensureDefaultAdmin } from './src/services/admin/auth.service.js'
import { ensureMongoCmsSeed } from './src/services/admin/collection.service.js'

async function start() {
  const production = env.nodeEnv === 'production'
  if (production) {
    if (env.useMemoryStore) throw new Error('AUTH_STORE=memory is available during development only.')
    if (!process.env.MONGODB_URI?.trim()) throw new Error('Set MONGODB_URI for production.')
    if (!process.env.JWT_SECRET?.trim()) throw new Error('Set JWT_SECRET for production.')
  }

  let ready = false
  const server = createServer((req, res) => {
    if (ready) return app(req, res)

    res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '1' })
    res.end(JSON.stringify({ ok: false, error: 'Backend is starting.' }))
  })

  async function shutdown() {
    await new Promise((resolve) => server.close(resolve))
    await disconnectRedis()
    await disconnectDB()
  }

  // Reserve the port before connecting or seeding when both Vite apps try to start the backend.
  await once(server.listen(env.port, env.host), 'listening')
  try {
    if (!env.useMemoryStore) {
      await connectDB()
      await ensureDefaultAdmin()
      if (process.env.SEED_DEFAULT_CMS !== 'false') await ensureMongoCmsSeed()
      await connectRedis()
    }
    ready = true
    console.log(`[Backend] Listening at http://${env.host}:${server.address().port}`)
  } catch (err) {
    await shutdown()
    throw err
  }

  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

try {
  await start()
} catch (err) {
  if (err.code === 'EADDRINUSE') {
    console.error(`[Backend] Port ${env.port} is already in use. Stop the previous server or set BACKEND_PORT.`)
  } else {
    console.error('[Backend] Startup failed:', err.message)
  }
  await disconnectRedis()
  await disconnectDB()
  process.exitCode = 1
}
