import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { startOfMonth, endOfMonth, addDays } from 'date-fns'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const now = new Date()
  const monthStart = startOfMonth(now).toISOString()
  const monthEnd = endOfMonth(now).toISOString()
  const weekFromNow = addDays(now, 7).toISOString()
  const quincena1End = new Date(now.getFullYear(), now.getMonth(), 15, 23, 59, 59, 999).toISOString()
  const quincena2Start = new Date(now.getFullYear(), now.getMonth(), 16).toISOString()

  const [
    { data: payments },
    { data: paymentsQ1 },
    { data: paymentsQ2 },
    { data: pendingInvoices },
    { data: overdueInvoices },
    { data: monthlyExpenses },
    { data: upcomingClasses },
    { data: settings },
    { data: debtorInvoices },
  ] = await Promise.all([
    supabase.from('payments').select('amount, confirmed').gte('paid_at', monthStart).lte('paid_at', monthEnd),
    supabase.from('payments').select('amount, confirmed').gte('paid_at', monthStart).lte('paid_at', quincena1End),
    supabase.from('payments').select('amount, confirmed').gte('paid_at', quincena2Start).lte('paid_at', monthEnd),
    supabase.from('invoices').select('total').eq('status', 'PENDING'),
    supabase.from('invoices').select('total').eq('status', 'OVERDUE'),
    supabase.from('expenses').select('amount').gte('date', monthStart).lte('date', monthEnd),
    supabase.from('class_sessions').select('*, student:students(*)').gte('scheduled_at', now.toISOString()).lte('scheduled_at', weekFromNow).eq('status', 'SCHEDULED').order('scheduled_at').limit(10),
    supabase.from('app_settings').select('*').single(),
    supabase.from('invoices').select('total, student_id, student:students(id, full_name)').in('status', ['PENDING', 'OVERDUE']),
  ])

  const confirmed = (arr: any[]) => arr.filter((p: any) => p.confirmed !== false)
  const monthly_revenue = confirmed(payments ?? []).reduce((s: number, p: any) => s + p.amount, 0)
  const revenue_quincena_1 = confirmed(paymentsQ1 ?? []).reduce((s: number, p: any) => s + p.amount, 0)
  const revenue_quincena_2 = confirmed(paymentsQ2 ?? []).reduce((s: number, p: any) => s + p.amount, 0)
  const monthly_expenses = (monthlyExpenses ?? []).reduce((s: number, e: any) => s + e.amount, 0)
  const pending_amount = (pendingInvoices ?? []).reduce((s: number, i: any) => s + i.total, 0)
  const overdue_amount = (overdueInvoices ?? []).reduce((s: number, i: any) => s + i.total, 0)
  const monthly_goal = (settings as any)?.monthly_goal ?? 0

  const debtorMap = new Map<string, { student: any; amount: number }>()
  for (const inv of (debtorInvoices ?? [])) {
    const existing = debtorMap.get(inv.student_id)
    if (existing) existing.amount += inv.total
    else debtorMap.set(inv.student_id, { student: inv.student, amount: inv.total })
  }
  const top_debtors = Array.from(debtorMap.values()).sort((a, b) => b.amount - a.amount).slice(0, 5)

  return NextResponse.json({
    monthly_revenue,
    revenue_quincena_1,
    revenue_quincena_2,
    pending_invoices_count: (pendingInvoices ?? []).length,
    pending_invoices_amount: pending_amount,
    overdue_invoices_count: (overdueInvoices ?? []).length,
    overdue_invoices_amount: overdue_amount,
    monthly_expenses,
    net_income: monthly_revenue - monthly_expenses,
    monthly_goal,
    goal_percentage: monthly_goal > 0 ? (monthly_revenue / monthly_goal) * 100 : 0,
    upcoming_classes: upcomingClasses ?? [],
    top_debtors,
  })
}
