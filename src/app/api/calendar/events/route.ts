import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { listUpcomingCalendarEvents } from '@/lib/google-calendar/calendar'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admin = createAdminClient()
  const { data: token } = await admin
    .from('google_calendar_tokens')
    .select('*')
    .eq('admin_id', user.id)
    .single()

  if (!token) {
    return NextResponse.json({ events: [], connected: false })
  }

  try {
    const events = await listUpcomingCalendarEvents(token, 30)
    return NextResponse.json({ events, connected: true })
  } catch {
    return NextResponse.json({ events: [], connected: true })
  }
}
