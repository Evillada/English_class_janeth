'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { ArrowLeft, Loader2, UserPlus } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import type { PricingPlan, Profile } from '@/types'

export default function NewStudentPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [guardians, setGuardians] = useState<Profile[]>([])

  const [guardianOpen, setGuardianOpen] = useState(false)
  const [guardianLoading, setGuardianLoading] = useState(false)
  const [guardianForm, setGuardianForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
  })

  const [form, setForm] = useState({
    full_name: '',
    age: '',
    level: 'BEGINNER',
    plan_id: '',
    parent_id: '',
    notes: '',
  })

  useEffect(() => {
    fetch('/api/plans').then(r => r.json()).then(setPlans).catch(() => {})
    fetch('/api/guardians').then(r => r.json()).then(setGuardians).catch(() => {})
  }, [])

  async function fetchGuardians() {
    const data = await fetch('/api/guardians').then(r => r.json()).catch(() => [])
    setGuardians(Array.isArray(data) ? data : [])
  }

  async function handleCreateGuardian(e: React.FormEvent) {
    e.preventDefault()
    if (!guardianForm.full_name.trim() || !guardianForm.email.trim() || guardianForm.password.length < 6) {
      toast.error('Nombre, email y contraseña (mín. 6 caracteres) son requeridos')
      return
    }
    setGuardianLoading(true)
    const res = await fetch('/api/guardians', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(guardianForm),
    })
    const data = await res.json().catch(() => ({}))
    setGuardianLoading(false)
    if (res.ok && data.id) {
      toast.success('Acudiente creado')
      await fetchGuardians()
      setForm(prev => ({ ...prev, parent_id: data.id }))
      setGuardianOpen(false)
      setGuardianForm({ full_name: '', email: '', password: '', phone: '' })
    } else {
      toast.error(data.error || 'Error al crear acudiente')
    }
  }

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

    const res = await fetch('/api/students', {
      method: 'POST',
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
      router.push('/admin/students')
    } else {
      const data = await res.json()
      setError(data.error || 'Error al crear el estudiante')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/students">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nuevo estudiante</h1>
          <p className="text-gray-500 text-sm mt-1">Registra un nuevo estudiante</p>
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
              <div className="flex gap-2">
                <Select value={form.parent_id} onValueChange={v => handleChange('parent_id', v)}>
                  <SelectTrigger className="flex-1">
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
                <Button type="button" variant="outline" onClick={() => setGuardianOpen(true)} className="shrink-0">
                  <UserPlus className="w-4 h-4 sm:mr-1" />
                  <span className="hidden sm:inline">Crear acudiente</span>
                </Button>
              </div>
            </div>

            <Dialog open={guardianOpen} onOpenChange={setGuardianOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Nuevo acudiente</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateGuardian} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nombre completo *</Label>
                    <Input
                      value={guardianForm.full_name}
                      onChange={e => setGuardianForm(f => ({ ...f, full_name: e.target.value }))}
                      placeholder="María García"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={guardianForm.email}
                      onChange={e => setGuardianForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="maria@email.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contraseña * (mín. 6 caracteres)</Label>
                    <Input
                      type="password"
                      value={guardianForm.password}
                      onChange={e => setGuardianForm(f => ({ ...f, password: e.target.value }))}
                      placeholder="••••••••"
                      minLength={6}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Teléfono</Label>
                    <Input
                      value={guardianForm.phone}
                      onChange={e => setGuardianForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="+57 300 123 4567"
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setGuardianOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={guardianLoading}>
                      {guardianLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creando...</> : 'Crear acudiente'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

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
                {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</> : 'Crear estudiante'}
              </Button>
              <Link href="/admin/students">
                <Button type="button" variant="outline">Cancelar</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
