'use client'
import { useState, useEffect, useMemo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Plus, CalendarDays, List } from 'lucide-react'
import { toast } from 'sonner'
import type { ClassSession, Student } from '@/types'
import { formatDate } from '@/lib/utils/dates'
import { cn } from '@/lib/utils'
import type { CalendarEvent, QuickCreateStudent } from '@/components/classes-calendar'

const ClassesCalendar = dynamic(
  () => import('@/components/classes-calendar').then((m) => ({ default: m.ClassesCalendar })),
  { ssr: false, loading: () => <div className="h-[620px] bg-slate-100 rounded-xl animate-pulse" /> }
)

const statusColors: Record<string, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  NO_SHOW: 'bg-amber-100 text-amber-700',
  CANCELLED: 'bg-gray-100 text-gray-500',
}
const statusLabels: Record<string, string> = {
  SCHEDULED: 'Programada',
  COMPLETED: 'Completada',
  NO_SHOW: 'No asistió',
  CANCELLED: 'Cancelada',
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassSession[]>([])
  const [students, setStudents] = useState<QuickCreateStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'calendar' | 'list'>('calendar')
  const router = useRouter()

  const fetchClasses = useCallback(() => {
    fetch('/api/classes')
      .then(r => r.json())
      .then(data => { setClasses(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    fetchClasses()
    fetch('/api/students')
      .then(r => r.json())
      .then((data: Student[]) =>
        setStudents(
          (Array.isArray(data) ? data : [])
            .filter(s => s.is_active)
            .map(s => ({ id: s.id, full_name: s.full_name }))
        )
      )
      .catch(() => {})
  }, [fetchClasses])

  const calendarEvents = useMemo<CalendarEvent[]>(
    () =>
      classes.map((cls) => ({
        id: cls.id,
        title: cls.student?.full_name ?? 'Clase',
        start: new Date(cls.scheduled_at),
        end: new Date(new Date(cls.scheduled_at).getTime() + cls.duration_minutes * 60000),
        resource: cls,
      })),
    [classes]
  )

  const sorted = useMemo(
    () => [...classes].sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()),
    [classes]
  )

  const handleCreateClass = useCallback(
    async (data: { student_id: string; scheduled_at: string; duration_minutes: number; topic: string }) => {
      try {
        const res = await fetch('/api/classes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            student_id: data.student_id,
            scheduled_at: data.scheduled_at,
            duration_minutes: data.duration_minutes,
            topic: data.topic || null,
          }),
        })
        if (res.ok) {
          toast.success('Clase creada')
          fetchClasses()
          return true
        }
        const err = await res.json().catch(() => ({}))
        toast.error(err.error ?? 'Error al crear la clase')
        return false
      } catch {
        toast.error('Error de conexión')
        return false
      }
    },
    [fetchClasses],
  )

  const handleUpdateStatus = useCallback(
    async (id: string, status: string) => {
      setClasses(prev => prev.map(cls => cls.id === id ? { ...cls, status: status as ClassSession['status'] } : cls))
      try {
        const res = await fetch(`/api/classes/${id}/attendance`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })
        if (res.ok) {
          const labels: Record<string, string> = { COMPLETED: 'Completada', NO_SHOW: 'No asistió', CANCELLED: 'Cancelada' }
          toast.success(labels[status] ?? 'Actualizado')
        } else {
          toast.error('Error al actualizar')
        }
        fetchClasses()
      } catch {
        toast.error('Error de conexión')
        fetchClasses()
      }
    },
    [fetchClasses],
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Clases</h1>
          <p className="text-slate-500 text-sm mt-0.5">{classes.length} clases registradas</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100/80 rounded-xl p-1 gap-0.5 border border-slate-200/80">
            <button
              onClick={() => setView('list')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                view === 'list'
                  ? 'bg-white text-violet-700 shadow-sm border border-slate-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              )}
            >
              <List className="w-3.5 h-3.5" /> Lista
            </button>
            <button
              onClick={() => setView('calendar')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                view === 'calendar'
                  ? 'bg-violet-500 text-white shadow-sm border border-violet-500'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              )}
            >
              <CalendarDays className="w-3.5 h-3.5" /> Calendario
            </button>
          </div>
          <Link href="/admin/classes/new">
            <Button className="bg-violet-500 hover:bg-violet-600 text-white shadow-md hover:shadow-lg transition-shadow">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Nueva clase</span>
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : view === 'calendar' ? (
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/60 p-3 sm:p-5 calendar-container">
          <ClassesCalendar
            events={calendarEvents}
            students={students}
            onViewDetails={(id) => router.push(`/admin/classes/${id}`)}
            onUpdateStatus={handleUpdateStatus}
            onCreateClass={handleCreateClass}
          />
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl bg-gradient-to-b from-slate-50 to-white border border-slate-200/60">
          <CalendarDays className="w-12 h-12 text-violet-300 mb-3" />
          <p className="text-slate-600 font-medium">No hay clases registradas</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map(cls => (
            <div
              key={cls.id}
              onClick={() => router.push(`/admin/classes/${cls.id}`)}
              className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/60 flex items-center gap-3 cursor-pointer hover:bg-violet-50/50 hover:border-violet-200/60 active:bg-violet-50 transition-colors"
            >
              <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center flex-shrink-0">
                <CalendarDays className="w-5 h-5 text-violet-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm truncate">{cls.student?.full_name ?? 'Estudiante'}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {formatDate(cls.scheduled_at, "dd/MM/yyyy 'a las' HH:mm")} · {cls.duration_minutes}min
                </p>
              </div>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium flex-shrink-0 ${statusColors[cls.status]}`}>
                {statusLabels[cls.status]}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
