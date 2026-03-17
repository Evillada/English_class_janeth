'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import type { Invoice } from '@/types'
import { formatDate, formatCurrency } from '@/lib/utils/dates'

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PENDING: 'bg-blue-100 text-blue-700',
  PAID: 'bg-green-100 text-green-700',
  OVERDUE: 'bg-red-100 text-red-700',
  VOID: 'bg-gray-100 text-gray-400',
}

const statusLabels: Record<string, string> = {
  DRAFT: 'Borrador',
  PENDING: 'Pendiente',
  PAID: 'Pagada',
  OVERDUE: 'Vencida',
  VOID: 'Anulada',
}

export default function PortalInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/invoices')
      .then(r => r.json())
      .then(data => { setInvoices(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  async function handleDownload(invoiceId: string, invoiceNumber: string) {
    const res = await fetch(`/api/invoices/${invoiceId}/pdf`)
    if (res.ok) {
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `factura-${invoiceNumber}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse border-0 shadow-sm">
            <CardContent className="p-4 h-20" />
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mis facturas</h1>
        <p className="text-gray-500 text-sm mt-1">{invoices.length} facturas</p>
      </div>

      {invoices.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No hay facturas registradas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {invoices.map(invoice => (
            <Card key={invoice.id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-indigo-600">{invoice.invoice_number}</p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[invoice.status]}`}>
                        {statusLabels[invoice.status]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Período: {formatDate(invoice.period_start, 'dd/MM/yyyy')} — {formatDate(invoice.period_end, 'dd/MM/yyyy')}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">Vence: {formatDate(invoice.due_date)}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <p className="text-base font-bold text-gray-900">{formatCurrency(invoice.total)}</p>
                    <div className="flex items-center gap-2">
                      <Link href={`/portal/invoices/${invoice.id}`} className="text-xs text-indigo-600 hover:underline">
                        Ver detalle
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleDownload(invoice.id, invoice.invoice_number)}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
