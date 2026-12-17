import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { env } from '../config/env.js'
import { defaultCmsCollections } from '../config/seedData.js'
import { hashPassword } from './crypto.js'

export const memoryStore = {
  users: [],
  sessions: [],
  history: [],
  records: new Map(),
  traffic: new Map(),
  searchTotals: new Map(),
  emailOutbox: [],
  notificationReads: new Set(),
}

let memorySeedPromise = null
let memoryCmsSeeded = false

export function ensureMemoryCmsSeed() {
  if (memoryCmsSeeded) return

  try {
    const snapshot = JSON.parse(readFileSync(env.fallbackRecordsPath, 'utf8'))
    for (const record of snapshot.records) {
      memoryStore.records.set(`${record.collectionName}:${record.recordId}`, record)
    }
    memoryCmsSeeded = true
    return
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
  }

  memoryCmsSeeded = true

  for (const [collectionName, items] of Object.entries(defaultCmsCollections)) {
    items.forEach((item, index) => {
      const recordId = String(item.id)
      const displayOrder = Number.isFinite(Number(item.displayOrder)) ? Number(item.displayOrder) : index
      memoryStore.records.set(`${collectionName}:${recordId}`, {
        collectionName,
        recordId,
        slug: typeof item.slug === 'string' ? item.slug : '',
        status: typeof item.status === 'string' ? item.status : '',
        displayOrder,
        payload: { ...item, id: recordId },
        createdAt: new Date(),
      })
    })
  }
}

export async function ensureMemoryDefaultAdmin() {
  ensureMemoryCmsSeed()

  if (!env.defaultAdminEmail || !env.defaultAdminPassword) return null
  const email = String(env.defaultAdminEmail).trim().toLowerCase()
  const existing = memoryStore.users.find((user) => user.email === email)
  if (existing) return existing

  if (!memorySeedPromise) {
    memorySeedPromise = (async () => {
      try {
        const again = memoryStore.users.find((user) => user.email === email)
        if (again) return again

        const user = {
          _id: randomUUID(),
          name: env.defaultAdminName || 'Super Admin',
          email,
          password: await hashPassword(env.defaultAdminPassword),
          role: 'super-admin',
          state: 'active',
          profile: {
            shop: 'Mobile EMI Locker HQ',
            mobile: '',
            address: '',
          },
          createdAt: new Date(),
        }
        memoryStore.users.push(user)
        memoryStore.history.push({
          _id: randomUUID(),
          userId: user._id,
          actorName: user.name,
          type: 'seed-admin',
          at: new Date(),
          detail: `Default super administrator seeded (${email})`,
          lastSeenAt: new Date(),
          endedAt: null,
          activeSeconds: 0,
          ip: '127.0.0.1',
          userAgent: '',
          device: 'Server',
          browser: 'System',
          city: '',
          encryptedPassword: '',
        })
        console.log(`[Backend] In-memory default super-admin ready: ${email}`)
        return user
      } finally {
        memorySeedPromise = null
      }
    })()
  }

  return memorySeedPromise
}
