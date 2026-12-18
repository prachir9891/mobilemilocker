import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createConnection } from 'node:net'
import { setTimeout } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const backendDir = fileURLToPath(new URL('./', import.meta.url))
const backendEntry = fileURLToPath(new URL('./server.js', import.meta.url))
const hostname = '127.0.0.1'

let settings = {}
try {
  settings = dotenv.parse(readFileSync(new URL('./.env', import.meta.url)))
} catch (err) {
  if (err.code !== 'ENOENT') throw err
}

const port = Number(process.env.BACKEND_PORT || settings.BACKEND_PORT || settings.PORT || 3019)
const target = `http://${hostname}:${port}`

export const backendProxy = {
  '/api': { target, changeOrigin: true },
  '/uploads': { target, changeOrigin: true },
}

function isBackendPortOpen() {
  return new Promise((resolve) => {
    const socket = createConnection({ host: hostname, port })
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    socket.once('error', () => resolve(false))
  })
}

async function waitForBackend(logger) {
  const deadline = Date.now() + 15_000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(target + '/api/health', { signal: AbortSignal.timeout(500) })
      const health = await response.json()
      if (response.ok) {
        if (health.service !== 'mobile-emi-locker-backend') {
          logger.error(`[Backend] A different service is using port ${port}. Set BACKEND_PORT in Backend/.env.`)
          return false
        }
        return true
      }
    } catch {
      // The backend may still be starting.
    }
    await setTimeout(150)
  }
  logger.warn(`[Backend] The API at ${target} is still unavailable.`)
  return false
}

export function autoStartBackend() {
  let starting = null

  async function ensureBackend(logger) {
    if (starting) return starting
    starting = (async () => {
      if (!(await isBackendPortOpen())) {
        const spawned = spawn(process.execPath, [backendEntry], {
          cwd: backendDir,
          env: { ...process.env, BACKEND_PORT: String(port) },
          stdio: 'inherit',
        })
        const stop = () => {
          if (spawned.exitCode === null && spawned.signalCode === null) spawned.kill('SIGTERM')
        }
        process.once('exit', stop)
        spawned.once('exit', () => process.off('exit', stop))
        spawned.once('error', (err) => {
          process.off('exit', stop)
          logger.error(`[Backend] Could not start: ${err.message}`)
        })
        spawned.unref()
      }
      return waitForBackend(logger)
    })()
    try {
      return await starting
    } finally {
      starting = null
    }
  }

  function addRecoveryMiddleware(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!/^\/(?:api|uploads)(?:\/|\?|$)/.test(req.url || '')) return next()
      try {
        if (await isBackendPortOpen()) return next()
        if (await ensureBackend(server.config.logger)) return next()
      } catch (error) {
        server.config.logger.error(`[Backend] Could not recover: ${error.message}`)
      }
      res.writeHead(503, { 'Content-Type': 'application/json', 'Retry-After': '1' })
      res.end(JSON.stringify({ ok: false, error: 'Backend is unavailable. Please try again.' }))
    })
  }

  return {
    name: 'auto-start-shared-backend',
    async configureServer(server) {
      await ensureBackend(server.config.logger)
      addRecoveryMiddleware(server)
    },
    async configurePreviewServer(server) {
      await ensureBackend(server.config.logger)
      addRecoveryMiddleware(server)
    },
  }
}
