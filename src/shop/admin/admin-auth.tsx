// Kapra Corner admin authentication.
// Client-side gate with a configurable password (VITE_ADMIN_PASSWORD).
// For production, place /shop/admin/ behind real server-side authentication
// (the static host cannot verify credentials per-request on its own).
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'kapra-admin-2026'
const SESSION_KEY = 'kapra-admin-session'
const SESSION_TTL = 8 * 60 * 60 * 1000 // 8 hours

export function isAdminAuthenticated(): boolean {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return false
    const { ts } = JSON.parse(raw) as { ts: number }
    return Date.now() - ts < SESSION_TTL
  } catch { return false }
}

export function adminLogin(password: string): boolean {
  if (password !== ADMIN_PASSWORD) return false
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ts: Date.now() })) } catch { /* ignore */ }
  return true
}

export function adminLogout(): void {
  try { sessionStorage.removeItem(SESSION_KEY) } catch { /* ignore */ }
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  useEffect(() => {
    if (ready && !isAdminAuthenticated()) navigate('/shop/admin/login/', { replace: true })
  }, [ready, navigate])
  if (!ready || !isAdminAuthenticated()) return <div className="grid min-h-screen place-items-center bg-cream text-sm text-slate-500">Checking admin access...</div>
  return <>{children}</>
}
