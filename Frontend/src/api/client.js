export const API_URL = import.meta.env.VITE_API_URL ?? '/api'

export async function apiRequest(
  path,
  { method = 'GET', body, token, baseUrl = API_URL } = {},
) {
  if (!baseUrl) throw new Error('No API address configured')

  const res = await fetch(baseUrl.replace(/\/$/, '') + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(5000),
  }).catch((cause) => {
    const message = cause.name === 'TimeoutError'
      ? 'The API timed out. Check the backend and its database connection.'
      : 'The browser could not reach the API. Check the API address, backend, and allowed website origins.'
    throw new Error(message, { cause })
  })
  if (!res.ok) {
    const problem = await res.json().catch(() => null)
    const message = problem?.error || 'The API or its proxy returned HTTP ' + res.status
    const error = new Error(problem?.code ? message + ' (' + problem.code + ')' : message)
    error.status = res.status
    throw error
  }
  if (res.status === 204) return null // 204 = no body
  return res.json()
}
