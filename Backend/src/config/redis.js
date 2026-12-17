import { createClient } from 'redis'
import { env } from '../config/env.js'

let client = null
let isReady = false

export async function connectRedis() {
  if (!env.redisUrl) {
    console.log('[Backend] REDIS_URL not set; skipping Redis connection.')
    return null
  }

  client = createClient({
    url: env.redisUrl,
    socket: {
      reconnectStrategy: false,
    },
  })

  client.on('ready', () => {
    isReady = true
    console.log('[Backend] Redis connected.')
  })

  client.on('error', (err) => {
    isReady = false
    console.warn('[Backend] Redis error:', err.message)
  })

  try {
    await client.connect()
    return client
  } catch (err) {
    isReady = false
    console.warn('[Backend] Redis unavailable, continuing without cache:', err.message)
    client = null
    return null
  }
}

export async function disconnectRedis() {
  if (client && client.isOpen) {
    await client.quit()
  }
  isReady = false
  client = null
}

export function getRedisClient() {
  return isReady ? client : null
}

export function getRedisStatus() {
  return isReady ? 'connected' : 'disconnected'
}
