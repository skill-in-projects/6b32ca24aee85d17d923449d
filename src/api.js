// Calls to the Capture Desk backend. Errors carry the backend's message and code.
export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function api(path, options = {}) {
  const apiUrl = window.CONFIG?.API_URL || ''
  const response = await fetch(`${apiUrl}/api/capture${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new ApiError(data.error || 'Something went wrong.', response.status, data.code)
  }
  return data
}
