import { ApiError } from '../../utils/ApiError.js'
import { createPublicInquiry } from '../admin/public.service.js'

function cleanText(value, max = 500) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max)
}

export function validateInquiryPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApiError(400, 'Invalid request payload.')
  }

  if (payload.website) throw new ApiError(400, 'Invalid request payload.')
  const id = typeof payload.id === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(payload.id) ? payload.id : ''
  const name = cleanText(payload.name, 120)
  const email = cleanText(payload.email, 254).toLowerCase()
  const phone = cleanText(payload.phone || payload.number, 24)
  const requirement = cleanText(payload.requirement, 200)
  const budget = cleanText(payload.budget, 120)
  const message = cleanText(payload.message, 4000)
  const page = cleanText(payload.page, 240) || '/'

  if (!name) throw new ApiError(400, 'Please enter your name.')
  if (!email && !phone) throw new ApiError(400, 'Please provide an email address or phone number.')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address.')
  }
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
    throw new ApiError(400, 'Please enter a valid phone number.')
  }

  return { id, name, email, phone, requirement, budget, message, page }
}

export async function createInquiry(payload) {
  const data = validateInquiryPayload(payload)
  const { id } = await createPublicInquiry(data)
  return { _id: id, ...data }
}
