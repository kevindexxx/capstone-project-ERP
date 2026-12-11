import axios from 'axios'

export const TOKEN_KEY = 'sevenluck_token'
export const UNAUTHORIZED_EVENT = 'sevenluck:unauthorized'

function resolveApiBaseUrl() {
  const raw =
    typeof import.meta.env.VITE_API_BASE_URL === 'string'
      ? import.meta.env.VITE_API_BASE_URL.trim()
      : ''

  if (raw) {
    return raw.replace(/\/+$/, '')
  }

  if (import.meta.env.PROD) {
    console.error(
      '[Sevenluck ERP] Konfigurasi environment tidak lengkap: VITE_API_BASE_URL belum diatur untuk build production. Atur VITE_API_BASE_URL (mis. https://<nama-service-render>.onrender.com/api/v1) pada Environment Variables Cloudflare Pages.'
    )
  }

  return '/api/v1'
}

export const API_BASE_URL = resolveApiBaseUrl()

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

let isHandlingUnauthorized = false

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthToken(token) {
  isHandlingUnauthorized = false
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY)
}

api.interceptors.request.use(
  (config) => {
    const token = getAuthToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

function handleUnauthorized(error) {
  const url = error?.config?.url || ''

  // Login gagal karena password salah juga bisa 401: jangan logout/redirect.
  if (url.includes('/auth/login')) {
    return Promise.reject(error)
  }

  clearAuthToken()

  if (!isHandlingUnauthorized && typeof window !== 'undefined') {
    isHandlingUnauthorized = true

    // Event dibuat cancelable agar AuthContext dapat menangani redirect SPA
    // sekaligus menampilkan toast tanpa kehilangan state karena hard reload.
    const unauthorizedEvent = new CustomEvent(UNAUTHORIZED_EVENT, {
      detail: { reason: 'UNAUTHORIZED', url },
      cancelable: true
    })
    const handledByApp = !window.dispatchEvent(unauthorizedEvent)

    if (!handledByApp && !window.location.pathname.startsWith('/login')) {
      window.location.assign('/login')
    }
  }

  return Promise.reject(error)
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      return handleUnauthorized(error)
    }
    return Promise.reject(error)
  }
)

export default api
