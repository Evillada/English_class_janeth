import { NextRequest, NextResponse } from 'next/server'
import { oauth2Client } from '@/lib/google-calendar/oauth'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', req.url))
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.redirect(new URL('/portal', req.url))

  const code = req.nextUrl.searchParams.get('code')
  if (!code) return NextResponse.redirect(new URL('/admin/settings/integrations?error=no_code', req.url))

  const { tokens } = await oauth2Client.getToken(code)
  oauth2Client.setCredentials(tokens)

  const admin = createAdminClient()

  const { data: existing } = await admin
    .from('google_calendar_tokens')
    .select('id')
    .eq('admin_id', user.id)
    .single()

  if (existing) {
    await admin.from('google_calendar_tokens').update({
      access_token: tokens.access_token!,
      ...(tokens.refresh_token ? { refresh_token: tokens.refresh_token } : {}),
      expiry_date: tokens.expiry_date ?? 0,
      scope: tokens.scope ?? '',
    }).eq('admin_id', user.id)
  } else {
    await admin.from('google_calendar_tokens').insert({
      admin_id: user.id,
      access_token: tokens.access_token!,
      refresh_token: tokens.refresh_token!,
      expiry_date: tokens.expiry_date ?? 0,
      scope: tokens.scope ?? '',
    })
  }

  return NextResponse.redirect(new URL('/admin/settings/integrations?connected=true', req.url))
}
