'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createSupabaseAuthAdapter } from '@/adapters/supabase'
import { login } from '@/application/auth'

export type LoginState = { error?: string }

const hasSupabaseEnv = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!hasSupabaseEnv()) {
    return {
      error:
        'Falta configuración. Añade NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en tu archivo .env (copia .env.example).',
    }
  }

  const email = (formData.get('email') as string) ?? ''
  const password = (formData.get('password') as string) ?? ''

  const supabase = await createClient()
  const auth = createSupabaseAuthAdapter(supabase)
  const outcome = await login(email, password, auth)

  if (!outcome.ok) {
    return { error: outcome.message }
  }

  redirect(outcome.redirectTo)
}
