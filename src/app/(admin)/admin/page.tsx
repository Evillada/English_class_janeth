'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DollarSign, FileText, TrendingUp, Calendar, AlertCircle } from 'lucide-react'
import type { DashboardStats } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils/dates'

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Resumen de tu negocio</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse border-0 shadow-md">
              <CardContent className="p-6">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
                <div className="h-8 bg-slate-200 rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const statCards = [
    {
      title: 'Ingresos del mes',
      value: formatCurrency(stats?.monthly_revenue ?? 0),
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Ingresos por quincena',
      value: formatCurrency(stats?.revenue_quincena_1 ?? 0) + ' / ' + formatCurrency(stats?.revenue_quincena_2 ?? 0),
      sub: 'Quincena 1 (días 1-15) · Quincena 2 (días 16-fin)',
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Facturas pendientes',
      value: formatCurrency(stats?.pending_invoices_amount ?? 0),
      sub: `${stats?.pending_invoices_count ?? 0} facturas`,
      icon: FileText,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Facturas vencidas',
      value: formatCurrency(stats?.overdue_invoices_amount ?? 0),
      sub: `${stats?.overdue_invoices_count ?? 0} vencidas`,
      icon: AlertCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
    {
      title: 'Balance neto',
      value: formatCurrency(stats?.net_income ?? 0),
      sub: `Meta: ${Math.round(stats?.goal_percentage ?? 0)}%`,
      icon: TrendingUp,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Resumen de tu negocio</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card key={card.title} className="border-0 shadow-md overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-slate-600">{card.title}</p>
                <div className={`p-2.5 rounded-xl ${card.bg} shadow-sm`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">{card.value}</p>
              {'sub' in card && card.sub && <p className="text-xs text-slate-500 mt-1">{card.sub}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {(stats?.monthly_goal ?? 0) > 0 && (
        <Card className="border-0 shadow-md bg-gradient-to-br from-violet-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-700">Meta mensual</p>
              <p className="text-sm font-bold text-violet-600">{Math.round(stats?.goal_percentage ?? 0)}%</p>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-violet-500 to-indigo-500 h-3 rounded-full transition-all"
                style={{ width: `${Math.min(stats?.goal_percentage ?? 0, 100)}%` }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <p className="text-xs text-slate-500">{formatCurrency(stats?.monthly_revenue ?? 0)} recaudado</p>
              <p className="text-xs text-slate-500">Meta: {formatCurrency(stats?.monthly_goal ?? 0)}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-md bg-gradient-to-br from-amber-50/50 to-white">
          <CardHeader>
            <CardTitle className="text-base text-slate-800">Quién debe</CardTitle>
          </CardHeader>
          <CardContent>
            {(stats?.top_debtors?.length ?? 0) === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">Sin deudas pendientes</p>
            ) : (
              <div className="space-y-3">
                {stats?.top_debtors?.slice(0, 5).map(({ student, amount }) => (
                  <div key={student.id} className="flex items-center justify-between py-1">
                    <p className="text-sm font-medium text-slate-900">{student.full_name}</p>
                    <Badge variant="destructive" className="text-xs shadow-sm">
                      {formatCurrency(amount)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50/50 to-white">
          <CardHeader>
            <CardTitle className="text-base text-slate-800">Próximas clases</CardTitle>
          </CardHeader>
          <CardContent>
            {(stats?.upcoming_classes?.length ?? 0) === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">No hay clases programadas</p>
            ) : (
              <div className="space-y-3">
                {stats?.upcoming_classes?.slice(0, 5).map((cls) => (
                  <div key={cls.id} className="flex items-center justify-between py-1">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{cls.student?.full_name}</p>
                      <p className="text-xs text-slate-500">{formatDate(cls.scheduled_at, 'dd/MM HH:mm')}</p>
                    </div>
                    <Badge className="text-xs bg-blue-100 text-blue-700 border-0">{cls.duration_minutes}min</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
