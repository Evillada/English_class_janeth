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
import { ArrowLeft, Loader2 } from 'lucide-react'
import type { PricingPlan, Profile, Student } from '@/types'

export default function EditStudentPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [guardians, setGuardians] = useState<Profile[]>([])

  const [form, setForm] = useState({
    full_name: '',
    age: '',
    level: 'BEGINNER',
    plan_id: '',
    parent_id: '',
    notes: '',
  })

  useEffect(() => {
    Promise.all([
      fetch(`/api/students/${id}`).then(r => r.json()),
      fetch('/api/plans').then(r => r.json()),
      fetch('/api/guardians').then(r => r.json()),
    ]).then(([student, plansData, guardiansData]: [Student, PricingPlan[], Profile[]]) => {
      setForm({
        full_name: student.full_name,
        age: student.age ? String(student.age) : '',
        level: student.level,
        plan_id: student.plan_id ?? '',
        parent_id: student.parent_id ?? '',
        notes: student.notes ?? '',
      })
      setPlans(plansData)
      setGuardians(guardiansData)
      setFetching(false)
    }).catch(() => setFetching(false))
  }, [id])

  function handleChange(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.full_name.trim()) {
      setError('El nombre es requerido')
      return
    }
    setLoading(true)
    setError('')

    const res = await fetch(`/api/students/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: form.full_name,
        age: form.age ? Number(form.age) : null,
        level: form.level,
        plan_id: form.plan_id || null,
        parent_id: form.parent_id || null,
        notes: form.notes || null,
      }),
    })

    if (res.ok) {
      router.push(`/admin/students/${id}`)
    } else {
      const data = await res.json()
      setError(data.error || 'Error al actualizar el estudiante')
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <Card className="animate-pulse border-0 shadow-sm">
          <CardContent className="p-6 h-64" />
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/admin/students/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar estudiante</h1>
          <p className="text-gray-500 text-sm mt-1">Actualiza la información del estudiante</p>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Información del estudiante</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Nombre completo *</Label>
              <Input
                id="full_name"
                placeholder="Juan Pérez"
                value={form.full_name}
                onChange={e => handleChange('full_name', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Edad</Label>
              <Input
                id="age"
                type="number"
                min="1"
                max="100"
                placeholder="12"
                value={form.age}
                onChange={e => handleChange('age', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Nivel</Label>
              <Select value={form.level} onValueChange={v => handleChange('level', v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BEGINNER">Principiante</SelectItem>
                  <SelectItem value="INTERMEDIATE">Intermedio</SelectItem>
                  <SelectItem value="ADVANCED">Avanzado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Plan de precios</Label>
              <Select value={form.plan_id} onValueChange={v => handleChange('plan_id', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map(plan => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} — ${plan.price_per_class}/clase
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Acudiente (opcional)</Label>
              <Select value={form.parent_id} onValueChange={v => handleChange('parent_id', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un acudiente" />
                </SelectTrigger>
                <SelectContent>
                  {guardians.map(g => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.full_name} — {g.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                placeholder="Observaciones adicionales..."
                value={form.notes}
                onChange={e => handleChange('notes', e.target.value)}
                rows={3}
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</> : 'Guardar cambios'}
              </Button>
              <Link href={`/admin/students/${id}`}>
                <Button type="button" variant="outline">Cancelar</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
