const BASE = '/api'
const getToken = () => localStorage.getItem('volunai_token')

async function req(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  signup: (b) => req('POST', '/auth/signup', b),
  login: (b) => req('POST', '/auth/login', b),
  getOpportunities: (p={}) => { const qs = new URLSearchParams(p).toString(); return req('GET', `/opportunities${qs?'?'+qs:''}`) },
  getOpportunity: (id) => req('GET', `/opportunities/${id}`),
  applyToOpportunity: (id, b) => req('POST', `/opportunities/${id}/apply`, b),
  withdrawApplication: (id) => req('DELETE', `/opportunities/${id}/apply`),
  getMe: () => req('GET', '/users/me'),
  updateMe: (b) => req('PUT', '/users/me', b),
  getAiMatches: () => req('POST', '/users/me/ai-match', {}),
  chat: (b) => req('POST', '/chat', b),
}
