import type { AuthPort } from '@/ports'
import {
  createCredentials,
  validateCredentials,
  loginRedirectFor,
  type LoginOutcome,
  type LoginResult,
  type LoginError,
} from '@/domain'

const AUTH_ERROR_MESSAGE = 'Credenciales incorrectas. Verifica tu email y contraseña.'

/**
 * Login use case: validates credentials, signs in, loads profile, returns redirect.
 * Pure application logic — no Supabase/Next here.
 */
export async function login(
  email: string,
  password: string,
  auth: AuthPort
): Promise<LoginOutcome> {
  const credentials = createCredentials(email, password)
  const validation = validateCredentials(credentials)
  if (!validation.valid) {
    return { ok: false, message: validation.error ?? AUTH_ERROR_MESSAGE } satisfies LoginError
  }

  const { user, error: signError } = await auth.signIn(credentials)
  if (signError || !user) {
    return { ok: false, message: AUTH_ERROR_MESSAGE } satisfies LoginError
  }

  const profile = await auth.getProfile(user.id)
  if (!profile) {
    return { ok: false, message: 'No se pudo cargar el perfil.' } satisfies LoginError
  }

  const redirectTo = loginRedirectFor(profile)
  return {
    ok: true,
    user: { id: user.id, email: user.email },
    profile,
    redirectTo,
  } satisfies LoginResult
}
