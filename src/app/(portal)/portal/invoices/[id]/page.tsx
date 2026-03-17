'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ArrowLeft, Download, Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'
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

export default function PortalInvoiceDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [reportForm, setReportForm] = useState({ method: 'TRANSFER', reference: '', notes: '' })

  function fetchInvoice() {
    fetch(`/api/invoices/${id}`)
      .then(r => r.json())
      .then(data => { setInvoice(data); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchInvoice() }, [id])

  async function handleDownload() {
    if (!invoice) return
    setDownloading(true)
    const res = await fetch(`/api/invoices/${id}/pdf`)
    if (res.ok) {
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `factura-${invoice.invoice_number}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    }
    setDownloading(false)
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
        <Card className="animate-pulse border-0 shadow-sm"><CardContent className="p-6 h-48" /></Card>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Factura no encontrada</p>
        <Link href="/portal/invoices"><Button variant="link">Volver</Button></Link>
      </div>
    )
  }

  const paidAmount = (invoice.payments ?? [])
    .filter((p: { confirmed?: boolean }) => p.confirmed !== false)
    .reduce((sum: number, p: { amount: number }) => sum + p.amount, 0)
  const remaining = invoice.total - paidAmount

  async function handleReportPayment(e: React.FormEvent) {
    e.preventDefault()
    setReportLoading(true)
    const res = await fetch(`/api/invoices/${id}/report-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reportForm),
    })
    const data = await res.json().catch(() => ({}))
    setReportLoading(false)
    if (res.ok) {
      toast.success('Pago reportado. Lo confirmaremos al recibirlo.')
      setReportOpen(false)
      setReportForm({ method: 'TRANSFER', reference: '', notes: '' })
      fetchInvoice()
    } else {
      toast.error(data.error || 'Error al reportar el pago')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/portal/invoices">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{invoice.invoice_number}</h1>
          <p className="text-gray-500 text-sm mt-1">{invoice.student?.full_name}</p>
        </div>
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[invoice.status]}`}>
          {statusLabels[invoice.status]}
        </span>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="text-base">Detalle</CardTitle>
          <Button variant="outline" size="sm" onClick={handleDownload} disabled={downloading}>
            {downloading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Download className="w-4 h-4 mr-2" />}
            Descargar PDF
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">Período</p>
              <p className="text-sm text-gray-700 mt-0.5">
                {formatDate(invoice.period_start, 'dd/MM/yyyy')} — {formatDate(invoice.period_end, 'dd/MM/yyyy')}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Fecha de emisión</p>
              <p className="text-sm text-gray-700 mt-0.5">{formatDate(invoice.created_at)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Vencimiento</p>
              <p className="text-sm text-gray-700 mt-0.5">{formatDate(invoice.due_date)}</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Descripción</th>
                  <th className="text-center text-xs font-medium text-gray-500 uppercase pb-2">Cant.</th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase pb-2">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items?.map(item => (
                  <tr key={item.id} className="border-b border-gray-50">
                    <td className="py-2 text-sm text-gray-700">{item.description}</td>
                    <td className="py-2 text-sm text-gray-600 text-center">{item.quantity}</td>
                    <td className="py-2 text-sm font-medium text-gray-900 text-right">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between items-center pt-3">
              <p className="text-sm font-bold text-gray-700">Total</p>
              <p className="text-lg font-bold text-indigo-600">{formatCurrency(invoice.total)}</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Pagado</span>
              <span className="font-medium text-green-600">{formatCurrency(paidAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 font-medium">Saldo pendiente</span>
              <span className={`font-bold ${remaining > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(remaining)}</span>
            </div>
            {remaining > 0 && (invoice.status === 'PENDING' || invoice.status === 'OVERDUE') && (
              <Button className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700" onClick={() => setReportOpen(true)}>
                <Send className="w-4 h-4 mr-2" />
                Reportar pago (transferencia / QR / efectivo)
              </Button>
            )}
          </div>

          <Dialog open={reportOpen} onOpenChange={setReportOpen}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Reportar pago</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleReportPayment} className="space-y-4">
                <p className="text-sm text-slate-600">
                  Indica cómo realizaste el pago de <strong>{formatCurrency(remaining)}</strong>. Lo confirmaremos al verificar.
                </p>
                <div className="space-y-2">
                  <Label>Método</Label>
                  <select
                    value={reportForm.method}
                    onChange={e => setReportForm(f => ({ ...f, method: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  >
                    <option value="TRANSFER">Transferencia Bancolombia</option>
                    <option value="CARD">QR Bancolombia</option>
                    <option value="CASH">Efectivo</option>
                    <option value="OTHER">Otro</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Número de referencia (opcional)</Label>
                  <Input
                    value={reportForm.reference}
                    onChange={e => setReportForm(f => ({ ...f, reference: e.target.value }))}
                    placeholder="Ej: comprobante o último dígitos"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nota (opcional)</Label>
                  <Input
                    value={reportForm.notes}
                    onChange={e => setReportForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Detalles adicionales"
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>Cancelar</Button>
                  <Button type="submit" disabled={reportLoading}>
                    {reportLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Enviando...</> : 'Enviar reporte'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {invoice.notes && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">Notas</p>
              <p className="text-sm text-gray-700 mt-1">{invoice.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
