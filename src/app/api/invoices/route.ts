import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function generateInvoiceNumber(admin: ReturnType<typeof createAdminClient>): Promise<string> {
  const year = new Date().getFullYear()
  const month = new Date().getMonth() + 1
  const { count } = await admin
    .from('invoices')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', `${year}-01-01`)
  const seq = String((count ?? 0) + 1).padStart(3, '0')
  return `INV-${year}-${String(month).padStart(2, '0')}-${seq}`
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const url = new URL(req.url)
  const studentId = url.searchParams.get('student_id')

  if (profile?.role === 'ADMIN') {
    let query = supabase
      .from('invoices')
      .select(`*, student:students(*), payments(*)`)
      .order('created_at', { ascending: false })
    if (studentId) query = query.eq('student_id', studentId)
    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  }

  // GUARDIAN: only invoices for their students
  const { data: guardianStudents } = await supabase
    .from('students')
    .select('id')
    .eq('parent_id', user.id)
  const ids = (guardianStudents ?? []).map((s: { id: string }) => s.id)

  const { data, error } = await supabase
    .from('invoices')
    .select(`*, student:students(*), payments(*)`)
    .in('student_id', ids.length > 0 ? ids : [''])
    .order('created_at', { ascending: false })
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
  const { student_id, period_start, period_end, class_ids, due_date, notes } = body

  const admin = createAdminClient()

  const { data: student } = await admin
    .from('students')
    .select(`*, plan:pricing_plans(*)`)
    .eq('id', student_id)
    .single()

  if (!student?.plan) return NextResponse.json({ error: 'Student or plan not found' }, { status: 400 })

  const { data: classes } = await admin
    .from('class_sessions')
    .select('*')
    .in('id', class_ids)
    .eq('is_billable', true)

  const items = (classes ?? []).map((cls: any) => ({
    class_id: cls.id,
    description: `Clase de inglés — ${new Date(cls.scheduled_at).toLocaleDateString('es-CO')}`,
    quantity: 1,
    unit_price: student.plan.price_per_class,
    total: student.plan.price_per_class,
  }))

  const subtotal = items.reduce((sum: number, item: any) => sum + item.total, 0)
  const invoice_number = await generateInvoiceNumber(admin)

  const { data: invoice, error } = await admin
    .from('invoices')
    .insert({
      invoice_number,
      student_id,
      period_start: new Date(period_start).toISOString(),
      period_end: new Date(period_end).toISOString(),
      subtotal,
      total: subtotal,
      status: 'PENDING',
      due_date: new Date(due_date).toISOString(),
      notes: notes || null,
    })
    .select('*')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (items.length > 0) {
    await admin.from('invoice_items').insert(items.map((item: any) => ({ ...item, invoice_id: invoice.id })))
  }

  return NextResponse.json(invoice, { status: 201 })
}
