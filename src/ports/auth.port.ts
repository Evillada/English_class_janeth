import type { AuthUser, Credentials, Profile } from '@/domain'

/**
 * Port for authentication — implemented by Supabase (or other) adapter.
 */
export interface AuthPort {
  signIn(credentials: Credentials): Promise<{ user: AuthUser | null; error: Error | null }>
  getProfile(userId: string): Promise<Profile | null>
}
