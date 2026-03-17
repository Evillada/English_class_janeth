'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar, FileText, CheckCircle2 } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils/dates'

export default function PortalHome() {
  const [data, setData] = useState<{ classes: any[]; invoices: any[] } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/classes?upcoming=true').then(r => r.json()),
      fetch('/api/invoices').then(r => r.json()),
    ]).then(([classes, invoices]) => {
      setData({ classes: Array.isArray(classes) ? classes : [], invoices: Array.isArray(invoices) ? invoices : [] })
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const nextClass = data?.classes?.find((c) => c.status === 'SCHEDULED' && new Date(c.scheduled_at) > new Date())
  const pendingInvoices = data?.invoices?.filter((i) => i.status === 'PENDING' || i.status === 'OVERDUE') ?? []
  const pendingAmount = pendingInvoices.reduce((sum: number, i) => sum + i.total, 0)

  const now = new Date()
  const monthClasses = data?.classes?.filter((c) => {
    const d = new Date(c.scheduled_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }) ?? []
  const attended = monthClasses.filter((c) => c.status === 'COMPLETED').length

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 bg-gray-200 rounded w-40 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Bienvenido</h1>
        <p className="text-gray-500 text-sm mt-0.5">Aquí está el resumen de tus clases</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-indigo-50 rounded-xl">
                <Calendar className="w-5 h-5 text-indigo-600" />
              </div>
              <p className="text-sm font-medium text-gray-500">Próxima clase</p>
            </div>
            {nextClass ? (
              <>
                <p className="font-semibold text-gray-900">{formatDate(nextClass.scheduled_at, "EEEE d 'de' MMMM")}</p>
                <p className="text-sm text-gray-500 mt-0.5">{formatDate(nextClass.scheduled_at, 'HH:mm')} · {nextClass.duration_minutes}min</p>
              </>
            ) : (
              <p className="text-gray-400 text-sm">Sin clases programadas</p>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-amber-50 rounded-xl">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
              <p className="text-sm font-medium text-gray-500">Saldo pendiente</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(pendingAmount)}</p>
            <p className="text-xs text-gray-400 mt-0.5">{pendingInvoices.length} factura(s) por pagar</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm sm:col-span-2 lg:col-span-1">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-emerald-50 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-sm font-medium text-gray-500">Asistencia este mes</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{attended}/{monthClasses.length}</p>
            <p className="text-xs text-gray-400 mt-0.5">clases completadas</p>
          </CardContent>
        </Card>
      </div>

      {pendingInvoices.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Facturas pendientes</h2>
          <div className="space-y-2">
            {pendingInvoices.slice(0, 3).map((inv) => (
              <div key={inv.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{inv.invoice_number}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Vence: {formatDate(inv.due_date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900 text-sm">{formatCurrency(inv.total)}</p>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${inv.status === 'OVERDUE' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                    {inv.status === 'OVERDUE' ? 'Vencida' : 'Pendiente'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
