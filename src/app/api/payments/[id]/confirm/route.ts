import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id: paymentId } = await params
  const admin = createAdminClient()

  const { data: payment, error: payError } = await admin
    .from('payments')
    .select('id, invoice_id, amount')
    .eq('id', paymentId)
    .single()

  if (payError || !payment) {
    return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
  }

  const { error: updateError } = await admin
    .from('payments')
    .update({ confirmed: true })
    .eq('id', paymentId)

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  const { data: allPayments } = await admin.from('payments').select('amount, confirmed').eq('invoice_id', payment.invoice_id)
  const totalPaid = (allPayments ?? [])
    .filter((p: { confirmed?: boolean }) => p.confirmed !== false)
    .reduce((s: number, p: { amount: number }) => s + p.amount, 0)

  const { data: inv } = await admin.from('invoices').select('total').eq('id', payment.invoice_id).single()
  const newStatus = totalPaid >= (inv?.total ?? 0) ? 'PAID' : 'PENDING'
  await admin.from('invoices').update({ status: newStatus }).eq('id', payment.invoice_id)

  return NextResponse.json({ success: true })
}
