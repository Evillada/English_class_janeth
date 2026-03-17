import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) return NextResponse.json({ error: 'Cron not configured' }, { status: 503 })
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .from('invoices')
    .update({ status: 'OVERDUE' })
    .eq('status', 'PENDING')
    .lt('due_date', new Date().toISOString())
    .select('id')

  return NextResponse.json({ updated: (data ?? []).length, error: error?.message })
}
