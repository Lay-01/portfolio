import { invalidatePortfolioCache } from '../hooks/usePortfolio'

// Endpoints whose 401 must NOT trigger the auth redirect —
// a failed sign-in attempt must surface its error, not reload the page.
const NO_REDIRECT_ON_401 = ['/api/admin/login', '/api/admin/setup']

// Base URL for API calls - configurable via VITE_API_BASE_URL env var
// In local dev: uses relative paths (proxied by Vite)
// In production: can be set to Vercel URL like "https://your-project.vercel.app/api"
const API_BASE_URL = (import.meta as unknown as { env: Record<string, string> }).env?.VITE_API_BASE_URL || ''

export function buildUrl(endpoint: string): string {
  if (!API_BASE_URL) return endpoint
  // Ensure no double slashes
  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  return `${base}${path}`
}

export async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('admin_token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers.Authorization = `Bearer ${token}`

  // 20s timeout — Neon cold starts can be slow; surface an error instead of hanging forever.
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, 20_000)
  if (options.signal) {
    if (options.signal.aborted) controller.abort()
    else options.signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  let res: Response
  try {
    res = await fetch(buildUrl(endpoint), { ...options, headers, signal: controller.signal })
  } catch (err) {
    if (timedOut) throw new Error('Request timed out — the server may be waking up. Please try again.')
    throw err
  } finally {
    clearTimeout(timer)
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && !NO_REDIRECT_ON_401.some((e) => endpoint.startsWith(e))) {
      localStorage.removeItem('admin_token')
      window.location.href = '/admin'
    }
    const err = new Error((data as Record<string, unknown>)?.error ? String((data as Record<string, unknown>).error) : `HTTP ${res.status}`) as Error & { status: number }
    err.status = res.status
    throw err
  }
  return data as T
}

export function loginAdmin(email: string, password: string) {
  return apiCall<{ token: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function logoutAdmin() {
  localStorage.removeItem('admin_token')
  window.location.href = '/'
}

export function checkAuthStatus() {
  return apiCall<{ setupRequired: boolean }>('/api/admin/status')
}

export function setupAdmin(email: string, password: string) {
  return apiCall<{ token: string }>('/api/admin/setup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function savePortfolio(key: string, value: unknown) {
  const res = await apiCall(`/api/admin/portfolio/${key}`, {
    method: 'PUT',
    body: JSON.stringify(value),
  })
  invalidatePortfolioCache()
  return res
}

/**
 * Upload a local image file straight to the image bucket (Postgres `images`
 * table via PUT /api/admin/images/<name>) and return its served path,
 * e.g. "/images/projects/1730...-photo.png". No manual URL entry needed.
 */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.\-_]+/g, '-').replace(/^-+/, '')
  const name = `images/${folder}/${Date.now()}-${safeName || 'image'}`
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Could not read the selected file'))
    reader.readAsDataURL(file)
  })
  const base64 = dataUrl.split(',')[1] || ''
  await apiCall(`/api/admin/images/${name}`, {
    method: 'PUT',
    body: JSON.stringify({ data: base64, contentType: file.type || 'application/octet-stream' }),
  })
  return `/${name}`
}