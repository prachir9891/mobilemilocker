export async function requestJson(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
  })
  const data = await response.json()
  if (!response.ok)
    throw new Error(data.error || 'The request could not be completed.')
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
