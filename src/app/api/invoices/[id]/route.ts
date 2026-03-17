import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const { data, error } = await supabase
    .from('invoices')
    .select(`*, student:students(*, parent:profiles!parent_id(*), plan:pricing_plans(*)), invoice_items(*), payments(*)`)
    .eq('id', id)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 404 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role === 'GUARDIAN' && data.student?.parent_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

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

  if (body.payment) {
    await admin.from('payments').insert({
      invoice_id: id,
      amount: body.payment.amount,
      method: body.payment.method || 'TRANSFER',
      reference: body.payment.reference || null,
      notes: body.payment.notes || null,
      paid_at: new Date().toISOString(),
    })
    const { data: allPayments } = await admin.from('payments').select('amount').eq('invoice_id', id)
    const totalPaid = (allPayments ?? []).reduce((sum: number, p: any) => sum + p.amount, 0)
    const { data: inv } = await admin.from('invoices').select('total').eq('id', id).single()
    const newStatus = totalPaid >= (inv?.total ?? 0) ? 'PAID' : 'PENDING'
    await admin.from('invoices').update({ status: newStatus }).eq('id', id)
  } else {
    await admin.from('invoices').update(body).eq('id', id)
  }

  const { data } = await supabase
    .from('invoices')
    .select(`*, student:students(*), invoice_items(*), payments(*)`)
    .eq('id', id)
    .single()

  return NextResponse.json(data)
}
