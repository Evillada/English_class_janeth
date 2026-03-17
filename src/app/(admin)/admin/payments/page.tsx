'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Banknote, Loader2, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { formatDate, formatCurrency } from '@/lib/utils/dates'

interface PaymentRow {
  id: string
  amount: number
  method: string
  reference?: string | null
  notes?: string | null
  paid_at: string
  confirmed: boolean
  invoice?: { id: string; invoice_number: string; total: number; student?: { full_name: string } }
}

const methodLabels: Record<string, string> = {
  TRANSFER: 'Transferencia',
  CARD: 'QR / Tarjeta',
  CASH: 'Efectivo',
  OTHER: 'Otro',
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([])
  const [loading, setLoading] = useState(true)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  function fetchPayments() {
    fetch('/api/payments?pending=true')
      .then(r => r.json())
      .then(data => { setPayments(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { fetchPayments() }, [])

  async function handleConfirm(paymentId: string) {
    setConfirmingId(paymentId)
    const res = await fetch(`/api/payments/${paymentId}/confirm`, { method: 'PATCH' })
    setConfirmingId(null)
    if (res.ok) {
      toast.success('Pago confirmado')
      fetchPayments()
    } else {
      toast.error('Error al confirmar')
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-slate-200 rounded w-48 animate-pulse" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Pagos pendientes</h1>
        <p className="text-slate-500 text-sm mt-0.5">Reportados por acudientes. Confirma al recibir el pago.</p>
      </div>

      {payments.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="py-12 text-center">
            <Banknote className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No hay pagos pendientes de confirmar</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {payments.map((p) => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {p.invoice?.invoice_number ?? 'Factura'} — {p.invoice?.student?.full_name ?? 'Estudiante'}
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {formatCurrency(p.amount)} · {methodLabels[p.method] ?? p.method}
                      {p.reference && ` · Ref: ${p.reference}`}
                    </p>
                    {p.notes && <p className="text-xs text-slate-400 mt-1">{p.notes}</p>}
                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(p.paid_at, "dd/MM/yyyy HH:mm")}</p>
                  </div>
                  <Button
                    onClick={() => handleConfirm(p.id)}
                    disabled={confirmingId === p.id}
                    className="bg-emerald-500 hover:bg-emerald-600 shrink-0"
                  >
                    {confirmingId === p.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Confirmar pago
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
