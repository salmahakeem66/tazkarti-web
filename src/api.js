const AUTH_STORAGE_KEY = 'tazkarti.auth'
export const SESSION_EXPIRED_EVENT = 'tazkarti:session-expired'

function readStoredToken() {
  try {
    return JSON.parse(sessionStorage.getItem(AUTH_STORAGE_KEY) || 'null')?.accessToken ?? null
  } catch {
    return null
  }
}

function errorMessage(payload) {
  if (typeof payload === 'string') return payload || 'The request could not be completed.'
  const fieldErrors = payload?.errors ? Object.values(payload.errors).flat().filter(Boolean) : []
  if (fieldErrors.length) return fieldErrors.join(' ')
  return payload?.detail || payload?.title || payload?.message || 'The request could not be completed.'
}

export async function apiRequest(path, options = {}) {
  const { auth = true, ...requestOptions } = options
  const headers = new Headers(requestOptions.headers || {})
  const token = auth ? readStoredToken() : null

  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (requestOptions.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(path, { ...requestOptions, headers })

  if (response.status === 401 && token) {
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    throw new Error('Your session has expired. Please sign in again.')
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('json')
    ? await response.json()
    : await response.text()

  if (!response.ok) throw new Error(errorMessage(payload))

  return payload
}
