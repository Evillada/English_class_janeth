'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Link2, Link2Off, Calendar, Loader2, CheckCircle, XCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils/dates'

interface CalendarStatus {
  connected: boolean
  calendar_id?: string
  updated_at?: string
}

interface CalendarEvent {
  id: string
  summary: string | null
  start: string
  end: string
  htmlLink: string | null
}

export default function IntegrationsPage() {
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<CalendarStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [disconnecting, setDisconnecting] = useState(false)
  const [message, setMessage] = useState('')
  const [googleEvents, setGoogleEvents] = useState<CalendarEvent[]>([])

  useEffect(() => {
    if (searchParams.get('connected') === 'true') {
      setMessage('Google Calendar conectado exitosamente.')
    }
    if (searchParams.get('error') === 'no_code') {
      setMessage('Error al conectar Google Calendar. Intenta de nuevo.')
    }
    fetch('/api/calendar/status')
      .then(r => r.json())
      .then(data => { setStatus(data); setLoading(false) })
      .catch(() => { setStatus({ connected: false }); setLoading(false) })
  }, [searchParams])

  useEffect(() => {
    if (!status?.connected) return
    fetch('/api/calendar/events')
      .then(r => r.json())
      .then(data => setGoogleEvents(data.events ?? []))
      .catch(() => setGoogleEvents([]))
  }, [status?.connected])

  async function handleDisconnect() {
    if (!confirm('¿Desconectar Google Calendar?')) return
    setDisconnecting(true)
    await fetch('/api/calendar/disconnect', { method: 'DELETE' })
    setStatus({ connected: false })
    setDisconnecting(false)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/settings">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Integraciones</h1>
          <p className="text-gray-500 text-sm mt-1">Conecta servicios externos</p>
        </div>
      </div>

      {message && (
        <div className={`p-3 rounded-lg text-sm ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
          {message}
        </div>
      )}

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg border border-gray-200 flex items-center justify-center shadow-sm">
              <Calendar className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-base">Google Calendar</CardTitle>
              <p className="text-xs text-gray-500 mt-0.5">Sincroniza tus clases automáticamente</p>
            </div>
            <div className="ml-auto">
              {loading ? (
                <div className="h-5 w-16 bg-gray-200 rounded animate-pulse" />
              ) : (
                <Badge variant={status?.connected ? 'default' : 'secondary'} className={status?.connected ? 'bg-green-100 text-green-700 hover:bg-green-100' : ''}>
                  {status?.connected ? 'Conectado' : 'Desconectado'}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-16 bg-gray-100 rounded animate-pulse" />
          ) : status?.connected ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <p className="text-sm font-medium">Cuenta conectada</p>
              </div>

              {status.calendar_id && (
                <div>
                  <p className="text-xs text-gray-500">Calendario</p>
                  <p className="text-sm font-medium text-gray-900 mt-0.5">{status.calendar_id}</p>
                </div>
              )}

              {status.updated_at && (
                <div>
                  <p className="text-xs text-gray-500">Última sincronización</p>
                  <p className="text-sm text-gray-700 mt-0.5">{formatDate(status.updated_at, 'dd/MM/yyyy HH:mm')}</p>
                </div>
              )}

              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-blue-700">
                  Las nuevas clases se agregarán automáticamente a tu Google Calendar. Las que edites aquí también se actualizan allí.
                </p>
              </div>

              {googleEvents.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">Próximos eventos en tu Google Calendar</p>
                  <ul className="text-sm space-y-1 max-h-40 overflow-y-auto border rounded-lg p-2 bg-gray-50">
                    {googleEvents.slice(0, 10).map((ev) => (
                      <li key={ev.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{ev.summary || '(Sin título)'}</span>
                        <span className="text-gray-500 shrink-0">{formatDate(ev.start, 'dd/MM HH:mm')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                variant="outline"
                className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                onClick={handleDisconnect}
                disabled={disconnecting}
              >
                {disconnecting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link2Off className="w-4 h-4 mr-2" />}
                Desconectar Google Calendar
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-500">
                <XCircle className="w-4 h-4" />
                <p className="text-sm">No conectado</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-2">Al conectar Google Calendar podrás:</p>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• Agregar clases automáticamente a tu calendario</li>
                  <li>• Ver todas tus clases en Google Calendar</li>
                  <li>• Recibir recordatorios de clases</li>
                </ul>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                <strong>Si Google te bloquea:</strong> abre la app desde <code className="bg-amber-100 px-1 rounded">http://localhost:3000</code> (no uses 127.0.0.1). En Google Cloud → Pantalla de consentimiento OAuth → si está en &quot;Pruebas&quot;, agrega tu email en &quot;Usuarios de prueba&quot;.
              </div>

              <Link href="/api/calendar/auth">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Link2 className="w-4 h-4 mr-2" />
                  Conectar Google Calendar
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
