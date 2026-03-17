'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Loader2 } from 'lucide-react'
import type { Student, ClassSession } from '@/types'
import { formatDate, formatCurrency, getBiweeklyPeriod, getDueDate } from '@/lib/utils/dates'
import { format, addDays } from 'date-fns'

function getPeriodLabel(start: Date, end: Date): string {
  return `${format(start, 'dd/MM/yyyy')} — ${format(end, 'dd/MM/yyyy')}`
}

function generatePeriodOptions(): { label: string; start: Date; end: Date }[] {
  const now = new Date()
  const periods: { label: string; start: Date; end: Date }[] = []
  for (let i = -2; i <= 2; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    const firstHalf = {
      start: new Date(d.getFullYear(), d.getMonth(), 1),
      end: new Date(d.getFullYear(), d.getMonth(), 15, 23, 59, 59),
    }
    const secondHalf = {
      start: new Date(d.getFullYear(), d.getMonth(), 16),
      end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59),
    }
    periods.push({ label: getPeriodLabel(firstHalf.start, firstHalf.end), ...firstHalf })
    periods.push({ label: getPeriodLabel(secondHalf.start, secondHalf.end), ...secondHalf })
  }
  return periods.reverse()
}

export default function GenerateInvoicePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [classes, setClasses] = useState<ClassSession[]>([])
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([])
  const [fetchingClasses, setFetchingClasses] = useState(false)

  const periods = generatePeriodOptions()
  const currentPeriod = getBiweeklyPeriod(new Date())

  const [form, setForm] = useState({
    student_id: '',
    period_start: format(currentPeriod.start, "yyyy-MM-dd'T'HH:mm"),
    period_end: format(currentPeriod.end, "yyyy-MM-dd'T'HH:mm"),
    due_date: format(getDueDate(new Date(), 15), 'yyyy-MM-dd'),
    notes: '',
  })

  useEffect(() => {
    fetch('/api/students')
      .then(r => r.json())
      .then((data: Student[]) => setStudents(data.filter(s => s.is_active && s.plan_id)))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!form.student_id || !form.period_start || !form.period_end) return
    setFetchingClasses(true)
    fetch(`/api/classes?student_id=${form.student_id}&from=${form.period_start}&to=${form.period_end}&billable=true`)
      .then(r => r.json())
      .then((data: ClassSession[]) => {
        const billable = Array.isArray(data) ? data.filter(c => c.is_billable && c.status !== 'CANCELLED') : []
        setClasses(billable)
        setSelectedClassIds(billable.map(c => c.id))
        setFetchingClasses(false)
      })
      .catch(() => setFetchingClasses(false))
  }, [form.student_id, form.period_start, form.period_end])

  function handleChange(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function toggleClass(classId: string) {
    setSelectedClassIds(prev =>
      prev.includes(classId) ? prev.filter(id => id !== classId) : [...prev, classId]
    )
  }

  const selectedStudent = students.find(s => s.id === form.student_id)
  const total = selectedClassIds.length * (selectedStudent?.plan?.price_per_class ?? 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.student_id) {
      setError('Selecciona un estudiante')
      return
    }
    if (selectedClassIds.length === 0) {
      setError('Selecciona al menos una clase')
      return
    }
    setLoading(true)
    setError('')

    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: form.student_id,
        period_start: new Date(form.period_start).toISOString(),
        period_end: new Date(form.period_end).toISOString(),
        class_ids: selectedClassIds,
        due_date: new Date(form.due_date).toISOString(),
        notes: form.notes || null,
      }),
    })

    if (res.ok) {
      router.push('/admin/invoices')
    } else {
      const data = await res.json()
      setError(data.error || 'Error al generar la factura')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/invoices">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Generar factura</h1>
          <p className="text-gray-500 text-sm mt-1">Crea una nueva factura para un estudiante</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Estudiante y período</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Estudiante *</Label>
              <Select value={form.student_id} onValueChange={v => handleChange('student_id', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un estudiante" />
                </SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.full_name} — {s.plan?.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="period_start">Inicio del período</Label>
                <Input
                  id="period_start"
                  type="datetime-local"
                  value={form.period_start}
                  onChange={e => handleChange('period_start', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="period_end">Fin del período</Label>
                <Input
                  id="period_end"
                  type="datetime-local"
                  value={form.period_end}
                  onChange={e => handleChange('period_end', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">Fecha de vencimiento</Label>
              <Input
                id="due_date"
                type="date"
                value={form.due_date}
                onChange={e => handleChange('due_date', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {form.student_id && (
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Clases a facturar</CardTitle>
            </CardHeader>
            <CardContent>
              {fetchingClasses ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : classes.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No hay clases facturables en este período</p>
              ) : (
                <div className="space-y-2">
                  {classes.map(cls => (
                    <label key={cls.id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer">
                      <Checkbox
                        checked={selectedClassIds.includes(cls.id)}
                        onCheckedChange={() => toggleClass(cls.id)}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{formatDate(cls.scheduled_at, 'dd/MM/yyyy HH:mm')}</p>
                        {cls.topic && <p className="text-xs text-gray-500">{cls.topic}</p>}
                      </div>
                      <p className="text-sm font-medium text-gray-700">
                        {formatCurrency(selectedStudent?.plan?.price_per_class ?? 0)}
                      </p>
                    </label>
                  ))}

                  <div className="border-t border-gray-200 pt-3 mt-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-700">{selectedClassIds.length} clase(s) seleccionada(s)</p>
                      <p className="text-lg font-bold text-indigo-600">{formatCurrency(total)}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="border-0 shadow-sm">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Observaciones para la factura..."
                value={form.notes}
                onChange={e => handleChange('notes', e.target.value)}
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
        )}

        <div className="flex gap-3">
          <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generando...</> : 'Generar factura'}
          </Button>
          <Link href="/admin/invoices">
            <Button type="button" variant="outline">Cancelar</Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
