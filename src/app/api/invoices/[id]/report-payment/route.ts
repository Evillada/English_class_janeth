import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id: invoiceId } = await params
  const body = await req.json()
  const { method = 'TRANSFER', reference = '', notes = '' } = body

  const { data: invoice, error: invError } = await supabase
    .from('invoices')
    .select('id, total, status, student:students(parent_id)')
    .eq('id', invoiceId)
    .single()

  if (invError || !invoice) {
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 })
  }

  const inv = invoice as { id: string; total: number; status?: string; student?: { parent_id?: string } | null }
  const student = inv.student
  if (student?.parent_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (inv.status === 'PAID') {
    return NextResponse.json({ error: 'This invoice is already paid' }, { status: 400 })
  }

  const admin = createAdminClient()

  const { data: payments } = await admin.from('payments').select('amount, confirmed').eq('invoice_id', invoiceId)
  const totalPaid = (payments ?? []).filter(p => (p as { confirmed?: boolean }).confirmed !== false).reduce((s: number, p: { amount: number }) => s + p.amount, 0)
  const remaining = inv.total - totalPaid
  if (remaining <= 0) return NextResponse.json({ error: 'Invoice already fully paid' }, { status: 400 })

  const validMethods = ['TRANSFER', 'CASH', 'CARD', 'OTHER']
  const payMethod = validMethods.includes(method) ? method : 'TRANSFER'

  const { error: insertError } = await admin.from('payments').insert({
    invoice_id: invoiceId,
    amount: remaining,
    method: payMethod,
    reference: String(reference || '').trim() || null,
    notes: String(notes || '').trim() || null,
    paid_at: new Date().toISOString(),
    confirmed: false,
  })

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, message: 'Payment reported. We will confirm once received.' }, { status: 201 })
}
