import { NextRequest, NextResponse } from 'next/server'
import { getAuthUrl } from '@/lib/google-calendar/oauth'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Usar siempre la URI del .env para que coincida exactamente con Google Cloud
  const envUri = process.env.GOOGLE_REDIRECT_URI
  const redirectUri = envUri || `${req.nextUrl.origin}/api/calendar/callback`
  const url = getAuthUrl(redirectUri)
  return NextResponse.redirect(url)
}
