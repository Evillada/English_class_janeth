import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { InvoicePDFDocument } from '@/components/pdf/InvoiceTemplate'
import React from 'react'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params

  const { data: invoice } = await supabase
    .from('invoices')
    .select(`*, student:students(*, parent:profiles!parent_id(*), plan:pricing_plans(*)), invoice_items(*), payments(*)`)
    .eq('id', id)
    .single()

  if (!invoice) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role === 'GUARDIAN' && invoice.student?.parent_id !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data: settings } = await supabase.from('app_settings').select('*').single()

  const pdfBuffer = await renderToBuffer(
    React.createElement(InvoicePDFDocument, { invoice, settings }) as any
  )

  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="factura-${invoice.invoice_number}.pdf"`,
    },
  })
}
