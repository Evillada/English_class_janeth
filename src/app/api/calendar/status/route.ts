import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data: token } = await supabase
    .from('google_calendar_tokens')
    .select('calendar_id, updated_at')
    .eq('admin_id', user.id)
    .single()

  if (!token) {
    return NextResponse.json({ connected: false })
  }

  return NextResponse.json({
    connected: true,
    calendar_id: token.calendar_id,
    updated_at: token.updated_at,
  })
}
