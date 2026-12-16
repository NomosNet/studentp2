import { apiRequest } from './apiClient'

export async function loginUser(payload) {
  const { email, password, code } = payload
  const body = { email, password }
  if (code !== undefined && code !== null && code !== '') {
    body.code = typeof code === 'number' ? code : Number.parseInt(String(code).replace(/\D/g, ''), 10)
  }
  return apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

/** Запрос кода подтверждения на email перед регистрацией (обычный пользователь). */
export async function sendRegistrationCode({ email }) {
  return apiRequest('/api/v1/auth/send_code', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function registerUser(payload) {
  const { email, password, full_name, code } = payload
  const body = {
    email,
    password,
    full_name,
    code: typeof code === 'number' ? code : Number.parseInt(String(code).replace(/\D/g, ''), 10),
  }
  const data = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  // API может вернуть 200 с текстом об ошибке кода
  if (data?.message && /код не подходит/i.test(data.message)) {
    throw new Error(data.message)
  }
  return data
}

export async function registerPartner(payload) {
  return apiRequest('/api/v1/auth/register-partner', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function getCurrentUser() {
  return apiRequest('/api/v1/auth/me')
}

export async function logoutUser() {
  return apiRequest('/api/v1/auth/logout', { method: 'POST' })
}
