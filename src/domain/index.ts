/**
 * Domain types and pure functions.
 * No framework dependencies — functional models only.
 */

export type Role = 'ADMIN' | 'GUARDIAN'
export type Level = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type AttendanceStatus = 'SCHEDULED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED'
export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE' | 'VOID'
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'CARD' | 'OTHER'

export interface Profile {
  id: string
  email: string
  role: Role
  full_name: string
  phone?: string | null
  created_at: string
  updated_at: string
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email?: string
}

export interface LoginResult {
  ok: true
  user: AuthUser
  profile: Profile
  redirectTo: '/admin' | '/portal'
}

export interface LoginError {
  ok: false
  message: string
}

export type LoginOutcome = LoginResult | LoginError

// ——— Pure domain functions ———

export const isAdmin = (profile: Profile): boolean => profile.role === 'ADMIN'

export const loginRedirectFor = (profile: Profile): '/admin' | '/portal' =>
  isAdmin(profile) ? '/admin' : '/portal'

export function createCredentials(email: string, password: string): Credentials {
  return { email: email.trim().toLowerCase(), password }
}

export function validateCredentials(c: Credentials): { valid: boolean; error?: string } {
  if (!c.email) return { valid: false, error: 'Email requerido' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return { valid: false, error: 'Email inválido' }
  if (!c.password || c.password.length < 6) return { valid: false, error: 'Contraseña inválida' }
  return { valid: true }
}
