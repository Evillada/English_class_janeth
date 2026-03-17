'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { ClassSession } from '@/types'
import { formatDate } from '@/lib/utils/dates'

const statusColors: Record<string, string> = {
  SCHEDULED: 'bg-indigo-100 text-indigo-700',
  COMPLETED: 'bg-green-100 text-green-700',
  NO_SHOW: 'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

const statusLabels: Record<string, string> = {
  SCHEDULED: 'Programada',
  COMPLETED: 'Completada',
  NO_SHOW: 'No asistió',
  CANCELLED: 'Cancelada',
}

export default function PortalClassesPage() {
  const [classes, setClasses] = useState<ClassSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/classes')
      .then(r => r.json())
      .then(data => { setClasses(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const now = new Date()
  const upcoming = classes.filter(c => c.status === 'SCHEDULED' && new Date(c.scheduled_at) >= now)
    .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())
  const past = classes.filter(c => c.status !== 'SCHEDULED' || new Date(c.scheduled_at) < now)
    .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime())

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse" />
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse border-0 shadow-sm">
            <CardContent className="p-4 h-16" />
          </Card>
        ))}
      </div>
    )
  }

  function ClassCard({ cls }: { cls: ClassSession }) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">{formatDate(cls.scheduled_at, 'dd/MM/yyyy')}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {formatDate(cls.scheduled_at, 'HH:mm')} · {cls.duration_minutes} minutos
              </p>
              {cls.topic && <p className="text-xs text-gray-600 mt-1">{cls.topic}</p>}
            </div>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[cls.status]}`}>
              {statusLabels[cls.status]}
            </span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mis clases</h1>
        <p className="text-gray-500 text-sm mt-1">{classes.length} clases registradas</p>
      </div>

      {upcoming.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-gray-700">Próximas clases</h2>
          {upcoming.map(cls => <ClassCard key={cls.id} cls={cls} />)}
        </div>
      )}

      {past.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-gray-700">Clases anteriores</h2>
          {past.map(cls => <ClassCard key={cls.id} cls={cls} />)}
        </div>
      )}

      {classes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No hay clases registradas</p>
        </div>
      )}
    </div>
  )
}
