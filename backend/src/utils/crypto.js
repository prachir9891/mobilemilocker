import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto'
import { promisify } from 'node:util'
import { env } from '../config/env.js'

const scrypt = promisify(scryptCallback)
const encryptionKey = createHash('sha256').update(env.jwtSecret).digest()

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString('hex')
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const derived = await scrypt(password, salt, 64)
  return `${salt}:${derived.toString('hex')}`
}

export async function verifyPassword(password, storedHash) {
  if (!password || !storedHash || !storedHash.includes(':')) return false
  const [salt, keyHex] = storedHash.split(':')
  const key = Buffer.from(keyHex, 'hex')
  const derived = await scrypt(password, salt, key.length)
  return key.length === derived.length && timingSafeEqual(key, derived)
}

export function encryptText(plainText) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv)
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}

export function decryptText(payload) {
  if (!payload) return ''
  const [ivHex, tagHex, dataHex] = payload.split(':')
  if (!ivHex || !tagHex || !dataHex) return ''
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey, Buffer.from(ivHex, 'hex'))
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8')
}

export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB)
}

export function parseClientMeta(req) {
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 500)
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  const ip = forwarded || req.ip || req.socket?.remoteAddress || '127.0.0.1'

  let device = 'Desktop'
  if (/android/i.test(userAgent)) device = 'Android Phone'
  else if (/iphone|ipad|ipod/i.test(userAgent)) device = 'iPhone / iPad'
  else if (/mac os x|macintosh/i.test(userAgent)) device = 'Mac Desktop'
  else if (/windows/i.test(userAgent)) device = 'Windows PC'
  else if (/linux/i.test(userAgent)) device = 'Linux Desktop'

  let browser = 'Browser'
  if (/edg\//i.test(userAgent)) browser = 'Edge'
  else if (/chrome|crios/i.test(userAgent)) browser = 'Chrome'
  else if (/firefox|fxios/i.test(userAgent)) browser = 'Firefox'
  else if (/safari/i.test(userAgent)) browser = 'Safari'

  return { ip, userAgent, device, browser, city: '' }
}
