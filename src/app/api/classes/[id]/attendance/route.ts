import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getBiweeklyPeriod, getDueDate } from '@/lib/utils/dates'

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

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const { status } = body

  const is_billable = status === 'COMPLETED' || status === 'NO_SHOW'
  const admin = createAdminClient()

  const { data: classSession, error } = await admin
    .from('class_sessions')
    .update({ status, is_billable })
    .eq('id', id)
    .select(`*, student:students(*, plan:pricing_plans(*))`)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (status === 'COMPLETED' && classSession?.student_id && classSession?.student?.plan_id) {
    const student = classSession.student as { id: string; plan?: { price_per_class: number } }
    const scheduledAt = new Date(classSession.scheduled_at)
    const period = getBiweeklyPeriod(scheduledAt)
    const periodStart = period.start.toISOString()
    const periodEnd = period.end.toISOString()
    const scheduledAtStr = scheduledAt.toISOString()

    const { data: existingInvoice } = await admin
      .from('invoices')
      .select('id, subtotal, total')
      .eq('student_id', classSession.student_id)
      .eq('status', 'PENDING')
      .lte('period_start', scheduledAtStr)
      .gte('period_end', scheduledAtStr)
      .limit(1)
      .maybeSingle()

    const unitPrice = student.plan?.price_per_class ?? 0
    const item = {
      invoice_id: existingInvoice?.id,
      class_id: id,
      description: `English class — ${scheduledAt.toLocaleDateString('es-CO')}`,
      quantity: 1,
      unit_price: unitPrice,
      total: unitPrice,
    }

    if (existingInvoice) {
      await admin.from('invoice_items').insert({
        invoice_id: existingInvoice.id,
        class_id: item.class_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.total,
      })
      const newTotal = (existingInvoice.total ?? 0) + unitPrice
      await admin
        .from('invoices')
        .update({ subtotal: newTotal, total: newTotal })
        .eq('id', existingInvoice.id)
    } else {
      const invoiceNumber = await generateInvoiceNumber(admin)
      const dueDate = getDueDate(new Date(), 15)

      const { data: newInvoice, error: invError } = await admin
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          student_id: classSession.student_id,
          period_start: periodStart,
          period_end: periodEnd,
          subtotal: unitPrice,
          total: unitPrice,
          status: 'PENDING',
          due_date: dueDate.toISOString(),
          notes: null,
        })
        .select('id')
        .single()

      if (!invError && newInvoice) {
        await admin.from('invoice_items').insert({
          invoice_id: newInvoice.id,
          class_id: item.class_id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total: item.total,
        })
      }
    }
  }

  const { data: updated } = await admin
    .from('class_sessions')
    .select(`*, student:students(*)`)
    .eq('id', id)
    .single()

  return NextResponse.json(updated ?? classSession)
}
