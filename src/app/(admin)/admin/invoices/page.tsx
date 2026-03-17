'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Download, Eye, FileText } from 'lucide-react'
import type { Invoice } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils/dates'

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PENDING: 'bg-blue-100 text-blue-700',
  PAID: 'bg-emerald-100 text-emerald-700',
  OVERDUE: 'bg-red-100 text-red-700',
  VOID: 'bg-gray-100 text-gray-400',
}
const statusLabels: Record<string, string> = {
  DRAFT: 'Borrador', PENDING: 'Pendiente', PAID: 'Pagada', OVERDUE: 'Vencida', VOID: 'Anulada',
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const router = useRouter()

  useEffect(() => {
    fetch('/api/invoices')
      .then(r => r.json())
      .then(data => { setInvoices(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = filter === 'ALL' ? invoices : invoices.filter(i => i.status === filter)

  async function downloadPdf(inv: Invoice, e: React.MouseEvent) {
    e.stopPropagation()
    const res = await fetch(`/api/invoices/${inv.id}/pdf`)
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `factura-${inv.invoice_number}.pdf`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Facturas</h1>
          <p className="text-slate-500 text-sm mt-0.5">{invoices.length} facturas totales</p>
        </div>
        <Link href="/admin/invoices/generate">
          <Button className="bg-amber-500 hover:bg-amber-600 w-full sm:w-auto shadow-md">
            <Plus className="w-4 h-4 mr-2" />
            Generar factura
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas</SelectItem>
            <SelectItem value="DRAFT">Borrador</SelectItem>
            <SelectItem value="PENDING">Pendiente</SelectItem>
            <SelectItem value="PAID">Pagada</SelectItem>
            <SelectItem value="OVERDUE">Vencida</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-gray-500">{filtered.length} resultados</span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No hay facturas</p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-2">
            {filtered.map(inv => (
              <div
                key={inv.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer active:bg-gray-50 transition-colors"
                onClick={() => router.push(`/admin/invoices/${inv.id}`)}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{inv.student?.full_name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{inv.invoice_number}</p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${statusColors[inv.status]}`}>
                    {statusLabels[inv.status]}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-bold text-gray-900">{formatCurrency(inv.total)}</p>
                    <p className="text-xs text-gray-400">Vence: {formatDate(inv.due_date)}</p>
                  </div>
                  <button
                    onClick={(e) => downloadPdf(inv, e)}
                    className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Card className="border-0 shadow-sm hidden md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Número</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Estudiante</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Período</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Total</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Estado</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Vence</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(inv => (
                      <tr
                        key={inv.id}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => router.push(`/admin/invoices/${inv.id}`)}
                      >
                        <td className="px-5 py-4 text-sm font-mono text-gray-700">{inv.invoice_number}</td>
                        <td className="px-5 py-4 text-sm font-medium text-gray-900">{inv.student?.full_name}</td>
                        <td className="px-5 py-4 text-xs text-gray-500">
                          {formatDate(inv.period_start)} — {formatDate(inv.period_end)}
                        </td>
                        <td className="px-5 py-4 text-sm font-semibold text-gray-900">{formatCurrency(inv.total)}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[inv.status]}`}>
                            {statusLabels[inv.status]}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-600">{formatDate(inv.due_date)}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={(e) => { e.stopPropagation(); router.push(`/admin/invoices/${inv.id}`) }}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => downloadPdf(inv, e)}
                              className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 transition-colors"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
