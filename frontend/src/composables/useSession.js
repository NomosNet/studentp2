import { computed, ref } from 'vue'
import { applyDevAuthSession } from '../config/devAuth'
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerPartner,
  registerUser,
  sendRegistrationCode,
} from '../services/authService'

const user = ref(null)
let storageLoaded = false
let storagePromise = null

function toUiUser(apiUser) {
  return {
    id: apiUser.id,
    email: apiUser.email,
    displayName: apiUser.full_name || apiUser.email,
    role: apiUser.role,
    isActive: apiUser.is_active,
  }
}

function readStorage() {
  if (storageLoaded) return Promise.resolve()
  if (storagePromise) return storagePromise

  storagePromise = (async () => {
    applyDevAuthSession(user)
    if (!user.value) {
      try {
        const apiUser = await getCurrentUser()
        user.value = toUiUser(apiUser)
      } catch {
        user.value = null
      }
    }
    storageLoaded = true
  })()

  return storagePromise
}

const DEMO_LOGINS = {
  admin: 'admin@studentpass.local',
  partner: 'partner@studentpass.local',
  manager: 'manager@studentpass.local',
}

function mapLoginValue(value) {
  const v = String(value || '').trim().toLowerCase()
  return DEMO_LOGINS[v] || String(value || '').trim()
}

export function useSession() {
  void readStorage()

  const isLoggedIn = computed(() => !!user.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isPartner = computed(() => user.value?.role === 'partner')
  const isManager = computed(() => user.value?.role === 'manager')
  const isCompanyCabinet = computed(() => isPartner.value || isManager.value)

  async function login({ email, password = '', code }) {
    const payload = { email: mapLoginValue(email), password }
    if (code !== undefined && code !== null && String(code).trim() !== '') {
      const raw = String(code).replace(/\D/g, '')
      const codeNum = Number.parseInt(raw, 10)
      if (!Number.isFinite(codeNum) || raw.length !== 6) {
        throw new Error('Введите 6-значный код из письма')
      }
      payload.code = codeNum
    }
    const data = await loginUser(payload)
    if (data?.requires_code) {
      return { requiresCode: true, message: data.message || 'Код отправлен на почту' }
    }
    const apiUser = await getCurrentUser()
    user.value = toUiUser(apiUser)
    return user.value
  }

  async function requestRegistrationCode({ email }) {
    await sendRegistrationCode({ email: String(email || '').trim() })
  }

  async function register({
    email,
    name,
    password = 'studentpass',
    code,
    companyName = '',
    phone = '',
    partner = false,
  }) {
    if (partner) {
      await registerPartner({
        email: String(email || '').trim(),
        full_name: String(name || '').trim(),
        company_name: String(companyName || '').trim() || 'Компания',
        phone: String(phone || '').trim() || '+7 (000) 000-00-00',
      })
      return
    }
    const raw = String(code ?? '').replace(/\D/g, '')
    const codeNum = Number.parseInt(raw, 10)
    if (!Number.isFinite(codeNum) || raw.length !== 6) {
      throw new Error('Введите 6-значный код из письма')
    }
    await registerUser({
      email: String(email || '').trim(),
      password,
      full_name: String(name || '').trim(),
      code: codeNum,
    })
  }

  async function logout() {
    try {
      await logoutUser()
    } catch {
      /* noop */
    }
    user.value = null
  }

  return {
    user,
    isLoggedIn,
    isAdmin,
    isPartner,
    isManager,
    isCompanyCabinet,
    login,
    register,
    requestRegistrationCode,
    logout,
    readStorage,
  }
}
