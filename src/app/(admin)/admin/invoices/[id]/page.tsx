'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ArrowLeft, Download, Loader2, CheckCircle } from 'lucide-react'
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

export default function InvoiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')
  const [downloading, setDownloading] = useState(false)

  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    method: 'TRANSFER',
    reference: '',
    notes: '',
  })

  useEffect(() => {
    fetch(`/api/invoices/${id}`)
      .then(r => r.json())
      .then(data => { setInvoice(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  async function handleDownload() {
    setDownloading(true)
    const res = await fetch(`/api/invoices/${id}/pdf`)
    if (res.ok) {
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `factura-${invoice?.invoice_number}.pdf`
      a.click()
      window.URL.revokeObjectURL(url)
    }
    setDownloading(false)
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault()
    if (!paymentForm.amount) {
      setPaymentError('El monto es requerido')
      return
    }
    setPaymentLoading(true)
    setPaymentError('')

    const res = await fetch(`/api/invoices/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        payment: {
          amount: Number(paymentForm.amount),
          method: paymentForm.method,
          reference: paymentForm.reference || null,
          notes: paymentForm.notes || null,
        },
      }),
    })

    if (res.ok) {
      const updated = await res.json()
      setInvoice(updated)
      setPaymentDialogOpen(false)
      setPaymentForm({ amount: '', method: 'TRANSFER', reference: '', notes: '' })
    } else {
      const data = await res.json()
      setPaymentError(data.error || 'Error al registrar el pago')
    }
    setPaymentLoading(false)
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <Card className="animate-pulse border-0 shadow-sm"><CardContent className="p-6 h-48" /></Card>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Factura no encontrada</p>
        <Link href="/admin/invoices"><Button variant="link">Volver</Button></Link>
      </div>
    )
  }

  const paidAmount = invoice.payments?.reduce((sum, p) => sum + p.amount, 0) ?? 0
  const remaining = invoice.total - paidAmount

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/invoices">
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-0 shadow-sm lg:col-span-2">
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
                <p className="text-xs text-gray-500">Estudiante</p>
                <p className="text-sm font-medium text-gray-900 mt-0.5">{invoice.student?.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Período</p>
                <p className="text-sm text-gray-700 mt-0.5">
                  {formatDate(invoice.period_start, 'dd/MM/yyyy')} — {formatDate(invoice.period_end, 'dd/MM/yyyy')}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Emitida</p>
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

            {invoice.notes && (
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Notas</p>
                <p className="text-sm text-gray-700 mt-1">{invoice.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Pagos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total</span>
                <span className="font-medium">{formatCurrency(invoice.total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Pagado</span>
                <span className="font-medium text-green-600">{formatCurrency(paidAmount)}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-gray-100 pt-2">
                <span className="text-gray-700 font-medium">Pendiente</span>
                <span className={`font-bold ${remaining > 0 ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(remaining)}</span>
              </div>

              {invoice.status !== 'PAID' && invoice.status !== 'VOID' && (
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 mt-2"
                  onClick={() => {
                    setPaymentForm(prev => ({ ...prev, amount: String(remaining) }))
                    setPaymentDialogOpen(true)
                  }}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Registrar pago
                </Button>
              )}
            </CardContent>
          </Card>

          {(invoice.payments?.length ?? 0) > 0 && (
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">Historial de pagos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {invoice.payments?.map(payment => (
                  <div key={payment.id} className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-gray-900">{formatDate(payment.paid_at, 'dd/MM/yyyy')}</p>
                      <p className="text-xs text-gray-500">{payment.method}</p>
                      {payment.reference && <p className="text-xs text-gray-500">Ref: {payment.reference}</p>}
                    </div>
                    <p className="text-sm font-medium text-green-600">{formatCurrency(payment.amount)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Registrar pago</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePayment} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Monto *</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={paymentForm.amount}
                onChange={e => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Método de pago</Label>
              <Select value={paymentForm.method} onValueChange={v => setPaymentForm(prev => ({ ...prev, method: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH">Efectivo</SelectItem>
                  <SelectItem value="TRANSFER">Transferencia</SelectItem>
                  <SelectItem value="CARD">Tarjeta</SelectItem>
                  <SelectItem value="OTHER">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reference">Referencia</Label>
              <Input
                id="reference"
                placeholder="Número de transferencia..."
                value={paymentForm.reference}
                onChange={e => setPaymentForm(prev => ({ ...prev, reference: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_notes">Notas</Label>
              <Textarea
                id="payment_notes"
                placeholder="Observaciones..."
                value={paymentForm.notes}
                onChange={e => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                rows={2}
              />
            </div>
            {paymentError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{paymentError}</p>}
            <div className="flex gap-3">
              <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={paymentLoading}>
                {paymentLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registrando...</> : 'Registrar pago'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>Cancelar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
