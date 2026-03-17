'use client'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import Link from 'next/link'
import { Loader2, Plus, Edit, Link2 } from 'lucide-react'
import type { AppSettings, PricingPlan } from '@/types'

export default function SettingsPage() {
  const [settings, setSettings] = useState<Partial<AppSettings>>({})
  const [plans, setPlans] = useState<PricingPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [planDialog, setPlanDialog] = useState(false)
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null)
  const [planForm, setPlanForm] = useState({ name: '', price_per_class: '', classes_per_month: '', description: '' })
  const [planLoading, setPlanLoading] = useState(false)
  const [planError, setPlanError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/settings').then(r => r.json()),
      fetch('/api/plans').then(r => r.json()),
    ]).then(([s, p]) => {
      setSettings(s ?? {})
      setPlans(Array.isArray(p) ? p : [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    })
    if (res.ok) {
      const updated = await res.json()
      setSettings(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      setError('Error al guardar la configuración')
    }
    setSaving(false)
  }

  function openPlanDialog(plan?: PricingPlan) {
    if (plan) {
      setEditingPlan(plan)
      setPlanForm({
        name: plan.name,
        price_per_class: String(plan.price_per_class),
        classes_per_month: plan.classes_per_month ? String(plan.classes_per_month) : '',
        description: plan.description ?? '',
      })
    } else {
      setEditingPlan(null)
      setPlanForm({ name: '', price_per_class: '', classes_per_month: '', description: '' })
    }
    setPlanError('')
    setPlanDialog(true)
  }

  async function handleSavePlan(e: React.FormEvent) {
    e.preventDefault()
    if (!planForm.name || !planForm.price_per_class) {
      setPlanError('Nombre y precio son requeridos')
      return
    }
    setPlanLoading(true)
    setPlanError('')

    const body = {
      name: planForm.name,
      price_per_class: Number(planForm.price_per_class),
      classes_per_month: planForm.classes_per_month ? Number(planForm.classes_per_month) : null,
      description: planForm.description || null,
    }

    const url = editingPlan ? `/api/plans/${editingPlan.id}` : '/api/plans'
    const method = editingPlan ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      const updatedPlan = await res.json()
      if (editingPlan) {
        setPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p))
      } else {
        setPlans(prev => [...prev, updatedPlan])
      }
      setPlanDialog(false)
    } else {
      const data = await res.json()
      setPlanError(data.error || 'Error al guardar el plan')
    }
    setPlanLoading(false)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
        <Card className="animate-pulse border-0 shadow-sm"><CardContent className="p-6 h-64" /></Card>
      </div>
    )
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-500 text-sm mt-1">Administra la configuración de la plataforma</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="mb-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="plans">Planes de precio</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Información del negocio</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="business_name">Nombre del negocio</Label>
                    <Input
                      id="business_name"
                      value={settings.business_name ?? ''}
                      onChange={e => setSettings(prev => ({ ...prev, business_name: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business_email">Email</Label>
                    <Input
                      id="business_email"
                      type="email"
                      value={settings.business_email ?? ''}
                      onChange={e => setSettings(prev => ({ ...prev, business_email: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="business_phone">Teléfono</Label>
                    <Input
                      id="business_phone"
                      value={settings.business_phone ?? ''}
                      onChange={e => setSettings(prev => ({ ...prev, business_phone: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="business_address">Dirección</Label>
                    <Input
                      id="business_address"
                      placeholder="Ej. Rionegro, ANT"
                      value={(settings as any).business_address ?? ''}
                      onChange={e => setSettings(prev => ({ ...prev, business_address: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bancolombia_account">Cuenta Bancolombia (ahorros)</Label>
                    <Input
                      id="bancolombia_account"
                      placeholder="Ej. 505-88668514"
                      value={(settings as any).bancolombia_account ?? ''}
                      onChange={e => setSettings(prev => ({ ...prev, bancolombia_account: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payment_methods">Métodos de pago (factura)</Label>
                    <Input
                      id="payment_methods"
                      placeholder="Transferencia / Efectivo"
                      value={(settings as any).payment_methods ?? ''}
                      onChange={e => setSettings(prev => ({ ...prev, payment_methods: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Moneda</Label>
                    <Select value={settings.currency ?? 'COP'} onValueChange={v => setSettings(prev => ({ ...prev, currency: v }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="COP">COP - Peso colombiano</SelectItem>
                        <SelectItem value="USD">USD - Dólar americano</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthly_goal">Meta mensual</Label>
                    <Input
                      id="monthly_goal"
                      type="number"
                      min="0"
                      value={settings.monthly_goal ?? 0}
                      onChange={e => setSettings(prev => ({ ...prev, monthly_goal: Number(e.target.value) }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoice_due_days">Días de vencimiento de facturas</Label>
                    <Input
                      id="invoice_due_days"
                      type="number"
                      min="1"
                      value={settings.invoice_due_days ?? 15}
                      onChange={e => setSettings(prev => ({ ...prev, invoice_due_days: Number(e.target.value) }))}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Zona horaria</Label>
                    <Select value={settings.timezone ?? 'America/Bogota'} onValueChange={v => setSettings(prev => ({ ...prev, timezone: v }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="America/Bogota">America/Bogota (UTC-5)</SelectItem>
                        <SelectItem value="America/New_York">America/New_York (UTC-5)</SelectItem>
                        <SelectItem value="America/Mexico_City">America/Mexico_City (UTC-6)</SelectItem>
                        <SelectItem value="America/Lima">America/Lima (UTC-5)</SelectItem>
                        <SelectItem value="America/Santiago">America/Santiago (UTC-4)</SelectItem>
                        <SelectItem value="Europe/Madrid">Europe/Madrid (UTC+1)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}

                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={saving}>
                  {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</> : saved ? 'Guardado!' : 'Guardar cambios'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">Planes de precio</CardTitle>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700" onClick={() => openPlanDialog()}>
                <Plus className="w-4 h-4 mr-2" />
                Nuevo plan
              </Button>
            </CardHeader>
            <CardContent>
              {plans.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No hay planes creados</p>
              ) : (
                <div className="space-y-3">
                  {plans.map(plan => (
                    <div key={plan.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{plan.name}</p>
                        {plan.description && <p className="text-xs text-gray-500 mt-0.5">{plan.description}</p>}
                        <p className="text-xs text-gray-500 mt-0.5">
                          ${plan.price_per_class}/clase
                          {plan.classes_per_month && ` · ${plan.classes_per_month} clases/mes`}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => openPlanDialog(plan)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Link2 className="w-4 h-4" />
            Integraciones
          </CardTitle>
          <p className="text-sm text-gray-500 mt-1">Conecta Google Calendar para sincronizar las clases</p>
        </CardHeader>
        <CardContent>
          <Link href="/admin/settings/integrations">
            <Button variant="outline" className="bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100">
              Ir a Integraciones →
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Dialog open={planDialog} onOpenChange={setPlanDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPlan ? 'Editar plan' : 'Nuevo plan'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSavePlan} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="plan_name">Nombre *</Label>
              <Input
                id="plan_name"
                placeholder="Ej: Plan básico"
                value={planForm.name}
                onChange={e => setPlanForm(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price_per_class">Precio por clase *</Label>
              <Input
                id="price_per_class"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={planForm.price_per_class}
                onChange={e => setPlanForm(prev => ({ ...prev, price_per_class: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="classes_per_month">Clases por mes (opcional)</Label>
              <Input
                id="classes_per_month"
                type="number"
                min="1"
                placeholder="8"
                value={planForm.classes_per_month}
                onChange={e => setPlanForm(prev => ({ ...prev, classes_per_month: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan_description">Descripción</Label>
              <Input
                id="plan_description"
                placeholder="Descripción del plan..."
                value={planForm.description}
                onChange={e => setPlanForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
            {planError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{planError}</p>}
            <div className="flex gap-3">
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={planLoading}>
                {planLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</> : 'Guardar plan'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setPlanDialog(false)}>Cancelar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
