const apiBase = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export function apiUrl(path) {
  if (!apiBase || /^https?:\/\//i.test(path)) return path
  return apiBase + (path.startsWith('/') ? path : '/' + path)
}

export function apiFetch(path, options = {}) {
  return fetch(apiUrl(path), {
    credentials: apiBase ? 'include' : 'same-origin',
    cache: 'no-store',
    ...options,
  })
}

export async function requestJson(path, options = {}) {
  const response = await apiFetch(path, options)
  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    throw new Error(
      response.ok
        ? 'Backend API returned non-JSON content. Check your Vercel API proxy or backend server.'
        : 'Backend API is unavailable (HTTP ' + response.status + ').',
    )
  }
  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'The request could not be completed.')
  }
  return data
}

export function getSession(options) {
  return requestJson('/api/v1/admin/auth/session', options)
}

export async function sendJson(path, data, method = 'POST') {
  const { csrf } = await getSession()
  return requestJson(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
    body: JSON.stringify(data ?? {}),
  })
}

export function submitWorkspaceRecord(collection, values) {
  return sendJson('/api/collections/' + collection, values)
}
