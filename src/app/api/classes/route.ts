import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createCalendarEvent } from '@/lib/google-calendar/calendar'

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const url = new URL(req.url)
  const studentId = url.searchParams.get('student_id')
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  const billable = url.searchParams.get('billable')
  const upcoming = url.searchParams.get('upcoming') === 'true'

  let query = supabase
    .from('class_sessions')
    .select(`*, student:students(*, plan:pricing_plans(*))`)
    .order('scheduled_at', { ascending: false })

  if (profile?.role === 'GUARDIAN') {
    const { data: guardianStudents } = await supabase
      .from('students')
      .select('id')
      .eq('parent_id', user.id)
    const ids = (guardianStudents ?? []).map((s: { id: string }) => s.id)
    if (ids.length > 0) {
      query = query.in('student_id', ids)
    }
  } else if (studentId) {
    query = query.eq('student_id', studentId)
  }

  if (from && to) {
    query = query.gte('scheduled_at', new Date(from).toISOString()).lte('scheduled_at', new Date(to).toISOString())
  }

  if (billable === 'true') {
    query = query.eq('is_billable', true)
  }

  if (upcoming) {
    query = query.gte('scheduled_at', new Date().toISOString()).order('scheduled_at', { ascending: true })
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const admin = createAdminClient()

  const { data: inserted, error } = await admin
    .from('class_sessions')
    .insert({
      student_id: body.student_id,
      scheduled_at: new Date(body.scheduled_at).toISOString(),
      duration_minutes: Number(body.duration_minutes) || 60,
      topic: body.topic || null,
      notes: body.notes || null,
      status: 'SCHEDULED',
      is_billable: true,
    })
    .select(`*, student:students(*)`)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Si Google Calendar está conectado, crear evento y guardar google_event_id
  try {
    const { data: token } = await admin
      .from('google_calendar_tokens')
      .select('*')
      .eq('admin_id', user.id)
      .single()
    if (token && inserted) {
      const eventId = await createCalendarEvent(token, inserted)
      if (eventId) {
        await admin.from('class_sessions').update({ google_event_id: eventId }).eq('id', inserted.id)
        inserted.google_event_id = eventId
      }
    }
  } catch {
    // ignorar errores de calendario
  }

  return NextResponse.json(inserted, { status: 201 })
}
