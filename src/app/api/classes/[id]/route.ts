import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { updateCalendarEvent, deleteCalendarEvent } from '@/lib/google-calendar/calendar'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const { data, error } = await supabase
    .from('class_sessions')
    .select(`*, student:students(*, plan:pricing_plans(*))`)
    .eq('id', id)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json(data)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const admin = createAdminClient()

  const updatePayload: Record<string, unknown> = {}
  if (body.topic !== undefined) updatePayload.topic = body.topic
  if (body.notes !== undefined) updatePayload.notes = body.notes
  if (body.scheduled_at !== undefined) updatePayload.scheduled_at = new Date(body.scheduled_at).toISOString()
  if (body.duration_minutes !== undefined) updatePayload.duration_minutes = Number(body.duration_minutes)

  const { data: updated, error } = await admin
    .from('class_sessions')
    .update(updatePayload)
    .eq('id', id)
    .select(`*, student:students(*)`)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (updated.google_event_id) {
    try {
      const { data: token } = await admin
        .from('google_calendar_tokens')
        .select('*')
        .eq('admin_id', user.id)
        .single()
      if (token) {
        await updateCalendarEvent(token, updated.google_event_id, updated)
      }
    } catch (e) {
      // ignore calendar errors
    }
  }

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const admin = createAdminClient()

  const { data: session } = await admin
    .from('class_sessions')
    .select('google_event_id')
    .eq('id', id)
    .single()

  if (session?.google_event_id) {
    try {
      const { data: token } = await admin
        .from('google_calendar_tokens')
        .select('*')
        .eq('admin_id', user.id)
        .single()
      if (token) await deleteCalendarEvent(token, session.google_event_id)
    } catch {
      // ignorar errores de calendario
    }
  }

  const { error } = await admin.from('class_sessions').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
