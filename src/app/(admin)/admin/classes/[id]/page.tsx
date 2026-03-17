'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Loader2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import type { ClassSession } from '@/types'
import { formatDate } from '@/lib/utils/dates'

const statusLabels: Record<string, string> = {
  SCHEDULED: 'Programada',
  COMPLETED: 'Completada',
  NO_SHOW: 'No asistió',
  CANCELLED: 'Cancelada',
}

const statusBadgeColors: Record<string, string> = {
  SCHEDULED: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-green-100 text-green-700',
  NO_SHOW: 'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

export default function ClassDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [cls, setCls] = useState<ClassSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [topic, setTopic] = useState('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/classes/${id}`)
      .then(r => r.json())
      .then(data => {
        setCls(data)
        setTopic(data.topic ?? '')
        setNotes(data.notes ?? '')
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  async function updateAttendance(status: string) {
    setUpdating(true)
    setError('')
    const res = await fetch(`/api/classes/${id}/attendance`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      const updated = await res.json()
      setCls(updated)
    } else {
      setError('Error al actualizar la asistencia')
    }
    setUpdating(false)
  }

  async function handleSaveNotes(e: React.FormEvent) {
    e.preventDefault()
    setUpdating(true)
    setError('')
    const res = await fetch(`/api/classes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: topic || null, notes: notes || null }),
    })
    if (res.ok) {
      const updated = await res.json()
      setCls(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } else {
      setError('Error al guardar')
    }
    setUpdating(false)
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <Card className="animate-pulse border-0 shadow-sm">
          <CardContent className="p-6 h-48" />
        </Card>
      </div>
    )
  }

  if (!cls) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Clase no encontrada</p>
        <Link href="/admin/classes"><Button variant="link">Volver</Button></Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/classes">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Detalle de clase</h1>
          <p className="text-gray-500 text-sm mt-1">{cls.student?.full_name}</p>
        </div>
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusBadgeColors[cls.status]}`}>
          {statusLabels[cls.status]}
        </span>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Información</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500">Estudiante</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{cls.student?.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Fecha</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{formatDate(cls.scheduled_at, 'dd/MM/yyyy HH:mm')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Duración</p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">{cls.duration_minutes} minutos</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Facturable</p>
            <p className={`text-sm font-medium mt-0.5 ${cls.is_billable ? 'text-green-600' : 'text-gray-400'}`}>
              {cls.is_billable ? 'Sí' : 'No'}
            </p>
          </div>
        </CardContent>
      </Card>

      {cls.status === 'SCHEDULED' && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Marcar asistencia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => updateAttendance('COMPLETED')}
                disabled={updating}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-green-200 bg-green-50 hover:bg-green-100 transition-colors disabled:opacity-50"
              >
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <span className="text-sm font-medium text-green-700">Completada</span>
              </button>
              <button
                onClick={() => updateAttendance('NO_SHOW')}
                disabled={updating}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-yellow-200 bg-yellow-50 hover:bg-yellow-100 transition-colors disabled:opacity-50"
              >
                <AlertCircle className="w-8 h-8 text-yellow-600" />
                <span className="text-sm font-medium text-yellow-700">No asistió</span>
              </button>
              <button
                onClick={() => updateAttendance('CANCELLED')}
                disabled={updating}
                className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-8 h-8 text-gray-500" />
                <span className="text-sm font-medium text-gray-600">Cancelada</span>
              </button>
            </div>
            {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
          </CardContent>
        </Card>
      )}

      {cls.status !== 'SCHEDULED' && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Estado de asistencia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${statusBadgeColors[cls.status]}`}>
                {statusLabels[cls.status]}
              </span>
              <Button variant="outline" size="sm" onClick={() => updateAttendance('SCHEDULED')} disabled={updating}>
                Reprogramar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Tema y notas</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveNotes} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Tema</Label>
              <Input
                id="topic"
                placeholder="Ej: Present Perfect, Vocabulary..."
                value={topic}
                onChange={e => setTopic(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
                placeholder="Observaciones de la clase..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
              />
            </div>
            <Button type="submit" variant="outline" disabled={updating}>
              {updating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Guardando...</> : saved ? 'Guardado!' : 'Guardar notas'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
