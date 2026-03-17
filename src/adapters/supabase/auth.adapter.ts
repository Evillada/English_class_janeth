import type { AuthPort } from '@/ports'
import type { Credentials, Profile } from '@/domain'
import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase implementation of AuthPort.
 * Single place for auth + profile — easy to test and swap.
 */
export function createSupabaseAuthAdapter(supabase: SupabaseClient): AuthPort {
  return {
    async signIn(credentials: Credentials) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      })
      if (error) return { user: null as any, error }
      return {
        user: data?.user
          ? { id: data.user.id, email: data.user.email ?? undefined }
          : null,
        error: null,
      }
    },

    async getProfile(userId: string): Promise<Profile | null> {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, role, full_name, phone, created_at, updated_at')
        .eq('id', userId)
        .single()
      if (error || !data) return null
      return data as Profile
    },
  }
}
