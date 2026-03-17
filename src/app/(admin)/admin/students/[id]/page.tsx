'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Edit, UserX } from 'lucide-react'
import type { Student, ClassSession, Invoice } from '@/types'
import { formatDate, formatCurrency } from '@/lib/utils/dates'

const levelLabels: Record<string, string> = {
  BEGINNER: 'Principiante',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
}

const statusColors: Record<string, string> = {
  SCHEDULED: 'bg-blue-100 text-blue-700',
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

const invoiceStatusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-600',
  PENDING: 'bg-blue-100 text-blue-700',
  PAID: 'bg-green-100 text-green-700',
  OVERDUE: 'bg-red-100 text-red-700',
  VOID: 'bg-gray-100 text-gray-400',
}

const invoiceStatusLabels: Record<string, string> = {
  DRAFT: 'Borrador',
  PENDING: 'Pendiente',
  PAID: 'Pagada',
  OVERDUE: 'Vencida',
  VOID: 'Anulada',
}

export default function StudentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [student, setStudent] = useState<Student | null>(null)
  const [classes, setClasses] = useState<ClassSession[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [deactivating, setDeactivating] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`/api/students/${id}`).then(r => r.json()),
      fetch(`/api/classes?student_id=${id}`).then(r => r.json()),
      fetch(`/api/invoices?student_id=${id}`).then(r => r.json()),
    ]).then(([s, c, inv]) => {
      setStudent(s)
      setClasses(Array.isArray(c) ? c : [])
      setInvoices(Array.isArray(inv) ? inv : [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

  async function handleDeactivate() {
    if (!confirm(`¿Desactivar a ${student?.full_name}?`)) return
    setDeactivating(true)
    await fetch(`/api/students/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: false }),
    })
    router.push('/admin/students')
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6 h-32" />
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Estudiante no encontrado</p>
        <Link href="/admin/students"><Button variant="link">Volver</Button></Link>
      </div>
    )
  }

  const totalClasses = classes.length
  const completedClasses = classes.filter(c => c.status === 'COMPLETED').length
  const cancelledClasses = classes.filter(c => c.status === 'CANCELLED').length
  const noShowClasses = classes.filter(c => c.status === 'NO_SHOW').length

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/students">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{student.full_name}</h1>
          <p className="text-gray-500 text-sm mt-1">{levelLabels[student.level]}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/admin/students/${id}/edit`}>
            <Button variant="outline" size="sm">
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>
          </Link>
          {student.is_active && (
            <Button variant="outline" size="sm" onClick={handleDeactivate} disabled={deactivating} className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300">
              <UserX className="w-4 h-4 mr-2" />
              Desactivar
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Información</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-gray-500">Estado</p>
              <Badge variant={student.is_active ? 'default' : 'secondary'} className={student.is_active ? 'bg-green-100 text-green-700 hover:bg-green-100 mt-1' : 'mt-1'}>
                {student.is_active ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
            {student.age && (
              <div>
                <p className="text-xs text-gray-500">Edad</p>
                <p className="text-sm font-medium text-gray-900 mt-0.5">{student.age} años</p>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500">Nivel</p>
              <p className="text-sm font-medium text-gray-900 mt-0.5">{levelLabels[student.level]}</p>
            </div>
            {student.plan && (
              <div>
                <p className="text-xs text-gray-500">Plan</p>
                <p className="text-sm font-medium text-gray-900 mt-0.5">{student.plan.name}</p>
                <p className="text-xs text-gray-500">{formatCurrency(student.plan.price_per_class)}/clase</p>
              </div>
            )}
            {student.parent && (
              <div>
                <p className="text-xs text-gray-500">Acudiente</p>
                <p className="text-sm font-medium text-gray-900 mt-0.5">{student.parent.full_name}</p>
                <p className="text-xs text-gray-500">{student.parent.email}</p>
              </div>
            )}
            {student.notes && (
              <div>
                <p className="text-xs text-gray-500">Notas</p>
                <p className="text-sm text-gray-700 mt-0.5">{student.notes}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500">Registrado</p>
              <p className="text-sm text-gray-700 mt-0.5">{formatDate(student.created_at)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Asistencia</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{totalClasses}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-green-700">{completedClasses}</p>
                <p className="text-xs text-gray-500">Completadas</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-yellow-700">{noShowClasses}</p>
                <p className="text-xs text-gray-500">No asistió</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-gray-600">{cancelledClasses}</p>
                <p className="text-xs text-gray-500">Canceladas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Facturación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {invoices.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Sin facturas</p>
            ) : (
              invoices.slice(0, 5).map(inv => (
                <Link key={inv.id} href={`/admin/invoices/${inv.id}`}>
                  <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                    <div>
                      <p className="text-xs font-medium text-gray-900">{inv.invoice_number}</p>
                      <p className="text-xs text-gray-500">{formatDate(inv.due_date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-gray-900">{formatCurrency(inv.total)}</p>
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${invoiceStatusColors[inv.status]}`}>
                        {invoiceStatusLabels[inv.status]}
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Clases</CardTitle>
            <Link href={`/admin/classes/new?student_id=${id}`}>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">Nueva clase</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {classes.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-8">Sin clases registradas</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Fecha</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Duración</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Tema</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Estado</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">Facturable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {classes.slice(0, 20).map(cls => (
                    <tr key={cls.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900">{formatDate(cls.scheduled_at, 'dd/MM/yyyy HH:mm')}</td>
                      <td className="px-6 py-3 text-sm text-gray-600">{cls.duration_minutes}min</td>
                      <td className="px-6 py-3 text-sm text-gray-600">{cls.topic ?? '—'}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[cls.status]}`}>
                          {statusLabels[cls.status]}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <span className={`text-xs font-medium ${cls.is_billable ? 'text-green-600' : 'text-gray-400'}`}>
                          {cls.is_billable ? 'Sí' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
