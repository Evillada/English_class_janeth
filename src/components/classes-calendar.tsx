'use client'
import { useCallback, useMemo, useState } from 'react'
import { Calendar as BigCalendar, dateFnsLocalizer, type View, type SlotInfo } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  Clock, BookOpen, CheckCircle2, XCircle, AlertCircle,
  ExternalLink, X, Loader2, User,
} from 'lucide-react'
import 'react-big-calendar/lib/css/react-big-calendar.css'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { es },
})

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  resource?: unknown
}

interface ClassResource {
  status?: string
  duration_minutes?: number
  topic?: string | null
  is_billable?: boolean
  student?: { full_name?: string } | null
}

const statusConfig: Record<string, { bg: string; border: string; label: string; icon: typeof CheckCircle2; dot: string }> = {
  SCHEDULED: { bg: '#6366f1', border: '#4f46e5', label: 'Programada', icon: Clock, dot: '#818cf8' },
  COMPLETED: { bg: '#10b981', border: '#059669', label: 'Completada', icon: CheckCircle2, dot: '#34d399' },
  NO_SHOW: { bg: '#f59e0b', border: '#d97706', label: 'No asistió', icon: AlertCircle, dot: '#fbbf24' },
  CANCELLED: { bg: '#94a3b8', border: '#64748b', label: 'Cancelada', icon: XCircle, dot: '#cbd5e1' },
}

function getEventStyle(event: CalendarEvent) {
  const r = event.resource as ClassResource | undefined
  const c = statusConfig[r?.status ?? 'SCHEDULED'] ?? statusConfig.SCHEDULED
  return {
    style: {
      backgroundColor: c.bg,
      border: 'none',
      borderLeft: `4px solid ${c.border}`,
      borderRadius: '6px',
      color: '#fff',
      fontSize: '0.75rem',
      fontWeight: 500 as const,
      cursor: 'pointer',
    },
  }
}

function CustomEvent({ event }: { event: CalendarEvent }) {
  const r = event.resource as ClassResource | undefined
  const c = statusConfig[r?.status ?? 'SCHEDULED']
  return (
    <div className="flex items-center gap-1 px-0.5 overflow-hidden">
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: c?.dot ?? '#818cf8' }} />
      <span className="truncate">{event.title}</span>
    </div>
  )
}

/* ─── Event detail popover ─── */
function EventPopover({
  event, position, onClose, onViewDetails, onUpdateStatus,
}: {
  event: CalendarEvent
  position: { top: number; left: number }
  onClose: () => void
  onViewDetails: (id: string) => void
  onUpdateStatus?: (id: string, status: string) => void
}) {
  const r = event.resource as ClassResource | undefined
  const status = r?.status ?? 'SCHEDULED'
  const c = statusConfig[status] ?? statusConfig.SCHEDULED
  const Icon = c.icon

  const safeTop = Math.min(position.top, (typeof window !== 'undefined' ? window.innerHeight : 800) - 360)
  const safeLeft = Math.min(position.left, (typeof window !== 'undefined' ? window.innerWidth : 600) - 340)

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className="fixed z-50 bg-white rounded-xl shadow-2xl border border-slate-200 w-80 calendar-popover-enter"
        style={{ top: safeTop, left: safeLeft }}
      >
        <div className="h-2 rounded-t-xl" style={{ backgroundColor: c.bg }} />
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-slate-900 text-base pr-2">{event.title}</h3>
            <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span>{format(event.start, "EEEE d 'de' MMMM, HH:mm", { locale: es })} — {format(event.end, 'HH:mm')}</span>
            </div>
            {r?.topic && (
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="truncate">{r.topic}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Icon className="w-4 h-4 flex-shrink-0" style={{ color: c.bg }} />
              <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: `${c.bg}18`, color: c.bg }}>
                {c.label}
              </span>
              {r?.is_billable && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">Facturable</span>}
            </div>
          </div>

          {status === 'SCHEDULED' && onUpdateStatus && (
            <div className="flex gap-2 pt-1">
              <button onClick={() => { onUpdateStatus(event.id, 'COMPLETED'); onClose() }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors">
                <CheckCircle2 className="w-3.5 h-3.5" /> Completada
              </button>
              <button onClick={() => { onUpdateStatus(event.id, 'NO_SHOW'); onClose() }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors">
                <AlertCircle className="w-3.5 h-3.5" /> No asistió
              </button>
              <button onClick={() => { onUpdateStatus(event.id, 'CANCELLED'); onClose() }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                <XCircle className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button onClick={() => { onClose(); onViewDetails(event.id) }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-violet-500 hover:bg-violet-600 text-white rounded-lg text-sm font-medium transition-colors">
            <ExternalLink className="w-3.5 h-3.5" /> Ver detalles
          </button>
        </div>
      </div>
    </>
  )
}

/* ─── Quick-create popover (like Google Calendar) ─── */
export interface QuickCreateStudent { id: string; full_name: string }

function QuickCreatePopover({
  date, position, students, onClose, onCreate,
}: {
  date: Date
  position: { top: number; left: number }
  students: QuickCreateStudent[]
  onClose: () => void
  onCreate: (data: { student_id: string; scheduled_at: string; duration_minutes: number; topic: string }) => Promise<boolean>
}) {
  const [studentId, setStudentId] = useState('')
  const [time, setTime] = useState(format(date, 'HH:mm'))
  const [duration, setDuration] = useState('60')
  const [topic, setTopic] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const dateLabel = format(date, "EEEE d 'de' MMMM yyyy", { locale: es })

  const safeTop = Math.min(position.top, (typeof window !== 'undefined' ? window.innerHeight : 800) - 420)
  const safeLeft = Math.min(Math.max(position.left - 160, 8), (typeof window !== 'undefined' ? window.innerWidth : 600) - 340)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!studentId) { setError('Selecciona un estudiante'); return }
    setError('')
    setSaving(true)

    const [h, m] = time.split(':').map(Number)
    const scheduledAt = new Date(date)
    scheduledAt.setHours(h, m, 0, 0)

    const ok = await onCreate({
      student_id: studentId,
      scheduled_at: scheduledAt.toISOString(),
      duration_minutes: Number(duration),
      topic,
    })
    setSaving(false)
    if (ok) onClose()
    else setError('Error al crear la clase')
  }

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        className="fixed z-50 bg-white rounded-xl shadow-2xl border border-slate-200 w-80 calendar-popover-enter"
        style={{ top: safeTop, left: safeLeft }}
      >
        <div className="h-2 rounded-t-xl bg-gradient-to-r from-violet-500 to-indigo-500" />
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Nueva clase</h3>
              <p className="text-xs text-slate-500 mt-0.5 capitalize">{dateLabel}</p>
            </div>
            <button type="button" onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg transition-colors flex-shrink-0">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
              <User className="w-3 h-3" /> Estudiante
            </label>
            <select
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            >
              <option value="">Seleccionar...</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Hora
              </label>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Duración</label>
              <select
                value={duration}
                onChange={e => setDuration(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              >
                <option value="30">30 min</option>
                <option value="45">45 min</option>
                <option value="60">60 min</option>
                <option value="90">90 min</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600 flex items-center gap-1">
              <BookOpen className="w-3 h-3" /> Tema (opcional)
            </label>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="Ej: Present Perfect..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            />
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-lg">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-violet-500 hover:bg-violet-600 disabled:bg-violet-400 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {saving ? 'Creando...' : 'Crear clase'}
            </button>
            <button type="button" onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

/* ─── Main calendar ─── */
export interface ClassesCalendarProps {
  events: CalendarEvent[]
  students: QuickCreateStudent[]
  onViewDetails: (id: string) => void
  onUpdateStatus?: (id: string, status: string) => void
  onCreateClass: (data: { student_id: string; scheduled_at: string; duration_minutes: number; topic: string }) => Promise<boolean>
}

export function ClassesCalendar({ events, students, onViewDetails, onUpdateStatus, onCreateClass }: ClassesCalendarProps) {
  const [currentView, setCurrentView] = useState<View>('month')
  const [currentDate, setCurrentDate] = useState(new Date())

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [eventPos, setEventPos] = useState({ top: 0, left: 0 })

  const [createSlot, setCreateSlot] = useState<Date | null>(null)
  const [createPos, setCreatePos] = useState({ top: 0, left: 0 })

  const handleSelectEvent = useCallback((event: CalendarEvent, e: React.SyntheticEvent) => {
    setCreateSlot(null)
    const me = e.nativeEvent as MouseEvent
    setEventPos({ top: me.clientY - 20, left: me.clientX + 10 })
    setSelectedEvent(event)
  }, [])

  const handleSelectSlot = useCallback((slotInfo: SlotInfo) => {
    setSelectedEvent(null)
    const box = slotInfo.box ?? (slotInfo.bounds as { x: number; y: number; clientX?: number; clientY?: number } | undefined)
    const top = box && 'clientY' in box ? (box.clientY as number) : (box?.y ?? 200)
    const left = box && 'clientX' in box ? (box.clientX as number) : (box?.x ?? 300)
    setCreatePos({ top, left })
    setCreateSlot(slotInfo.start)
  }, [])

  const formats = useMemo(() => ({
    dayHeaderFormat: (d: Date) => format(d, "EEEE d 'de' MMMM", { locale: es }),
    dayRangeHeaderFormat: ({ start, end }: { start: Date; end: Date }) =>
      `${format(start, 'd MMM', { locale: es })} — ${format(end, 'd MMM yyyy', { locale: es })}`,
    agendaDateFormat: (d: Date) => format(d, 'EEE d MMM', { locale: es }),
    agendaTimeFormat: (d: Date) => format(d, 'HH:mm'),
    agendaTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) => `${format(start, 'HH:mm')} — ${format(end, 'HH:mm')}`,
    eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }) => `${format(start, 'HH:mm')} — ${format(end, 'HH:mm')}`,
    timeGutterFormat: (d: Date) => format(d, 'HH:mm'),
  }), [])

  return (
    <div className="rbc-google-style" style={{ height: 620 }}>
      <BigCalendar
        style={{ height: '100%' }}
        localizer={localizer}
        events={events}
        onSelectEvent={handleSelectEvent}
        onSelectSlot={handleSelectSlot}
        startAccessor="start"
        endAccessor="end"
        culture="es"
        view={currentView}
        onView={setCurrentView}
        date={currentDate}
        onNavigate={setCurrentDate}
        selectable
        step={15}
        timeslots={4}
        eventPropGetter={getEventStyle}
        formats={formats}
        components={{ event: CustomEvent }}
        views={['month', 'week', 'day', 'agenda']}
        popup
        popupOffset={{ x: 10, y: 10 }}
        tooltipAccessor={() => ''}
        messages={{
          next: 'Sig.',
          previous: 'Ant.',
          today: 'Hoy',
          month: 'Mes',
          week: 'Semana',
          day: 'Día',
          agenda: 'Agenda',
          showMore: (total: number) => `+${total} más`,
          noEventsInRange: 'Sin clases en este período',
        }}
      />

      {selectedEvent && (
        <EventPopover
          event={selectedEvent}
          position={eventPos}
          onClose={() => setSelectedEvent(null)}
          onViewDetails={onViewDetails}
          onUpdateStatus={onUpdateStatus}
        />
      )}

      {createSlot && (
        <QuickCreatePopover
          date={createSlot}
          position={createPos}
          students={students}
          onClose={() => setCreateSlot(null)}
          onCreate={onCreateClass}
        />
      )}
    </div>
  )
}
