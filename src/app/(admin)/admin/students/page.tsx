'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Plus, Search, ChevronRight, Users } from 'lucide-react'
import type { Student } from '@/types'

const levelColors: Record<string, string> = {
  BEGINNER: 'bg-emerald-100 text-emerald-700',
  INTERMEDIATE: 'bg-amber-100 text-amber-700',
  ADVANCED: 'bg-red-100 text-red-700',
}
const levelLabels: Record<string, string> = {
  BEGINNER: 'Principiante',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    fetch('/api/students')
      .then(r => r.json())
      .then(data => { setStudents(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = students.filter(s =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    (s.parent?.full_name ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Estudiantes</h1>
          <p className="text-slate-500 text-sm mt-0.5">{students.length} estudiantes registrados</p>
        </div>
        <Link href="/admin/students/new">
          <Button className="bg-emerald-500 hover:bg-emerald-600 w-full sm:w-auto shadow-md">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo estudiante
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Buscar por nombre o acudiente..."
          className="pl-9"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl bg-gradient-to-b from-emerald-50/50 to-white border border-slate-200/60">
          <Users className="w-12 h-12 text-emerald-300 mb-3" />
          <p className="text-slate-600 font-medium">No se encontraron estudiantes</p>
          <p className="text-slate-500 text-sm mt-1">Crea el primero con el botón de arriba</p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-2">
            {filtered.map(student => (
              <div
                key={student.id}
                onClick={() => router.push(`/admin/students/${student.id}`)}
                className="bg-white rounded-xl p-4 shadow-sm border border-slate-200/60 flex items-center gap-3 cursor-pointer hover:bg-emerald-50/50 active:bg-emerald-50 transition-colors"
              >
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-emerald-700 font-semibold text-sm">
                    {student.full_name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{student.full_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium ${levelColors[student.level]}`}>
                      {levelLabels[student.level]}
                    </span>
                    {student.plan && (
                      <span className="text-[11px] text-gray-500 truncate">{student.plan.name}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <Badge variant={student.is_active ? 'default' : 'secondary'} className={`text-[10px] px-1.5 py-0 ${student.is_active ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : ''}`}>
                    {student.is_active ? 'Activo' : 'Inactivo'}
                  </Badge>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>

          <Card className="border-0 shadow-sm hidden md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/80">
                      <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3">Nombre</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Nivel</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Plan</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Estado</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Clases</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map(student => (
                      <tr
                        key={student.id}
                        className="hover:bg-emerald-50/50 cursor-pointer transition-colors"
                        onClick={() => router.push(`/admin/students/${student.id}`)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-emerald-700 font-semibold text-xs">
                                {student.full_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{student.full_name}</p>
                              {student.parent && (
                                <p className="text-xs text-gray-500">{student.parent.full_name}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${levelColors[student.level]}`}>
                            {levelLabels[student.level]}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-gray-700">{student.plan?.name ?? '—'}</p>
                        </td>
                        <td className="px-5 py-4">
                          <Badge variant={student.is_active ? 'default' : 'secondary'} className={student.is_active ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' : ''}>
                            {student.is_active ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm text-gray-700">{student._count?.classes ?? 0}</span>
                        </td>
                        <td className="px-5 py-4">
                          <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
