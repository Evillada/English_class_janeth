'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, DollarSign, TrendingDown } from 'lucide-react'
import type { Expense, ExpenseCategory } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils/dates'

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const router = useRouter()

  useEffect(() => {
    Promise.all([
      fetch('/api/expenses').then(r => r.json()),
      fetch('/api/expenses/categories').then(r => r.json()),
    ]).then(([exp, cats]) => {
      setExpenses(Array.isArray(exp) ? exp : [])
      setCategories(Array.isArray(cats) ? cats : [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const filtered = categoryFilter === 'ALL'
    ? expenses
    : expenses.filter(e => e.category_id === categoryFilter)

  const totalMonth = expenses
    .filter(e => {
      const d = new Date(e.date)
      const now = new Date()
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    .reduce((sum, e) => sum + e.amount, 0)

  const totalAll = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Gastos</h1>
          <p className="text-slate-500 text-sm mt-0.5">{expenses.length} registros</p>
        </div>
        <Link href="/admin/expenses/new">
          <Button className="bg-teal-500 hover:bg-teal-600 w-full sm:w-auto shadow-md">
            <Plus className="w-4 h-4 mr-2" />
            Registrar gasto
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium text-gray-500">Este mes</p>
              <div className="p-1.5 bg-red-50 rounded-lg">
                <TrendingDown className="w-3.5 h-3.5 text-red-500" />
              </div>
            </div>
            <p className="text-lg sm:text-xl font-bold text-gray-900">{formatCurrency(totalMonth)}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium text-gray-500">Total acumulado</p>
              <div className="p-1.5 bg-gray-50 rounded-lg">
                <DollarSign className="w-3.5 h-3.5 text-gray-500" />
              </div>
            </div>
            <p className="text-lg sm:text-xl font-bold text-gray-900">{formatCurrency(totalAll)}</p>
          </CardContent>
        </Card>
      </div>

      {categories.length > 0 && (
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por categoría" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas las categorías</SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <DollarSign className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No hay gastos registrados</p>
        </div>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Fecha</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Descripción</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Categoría</th>
                    <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(exp => (
                    <tr key={exp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5 text-sm text-gray-500 whitespace-nowrap">{formatDate(exp.date)}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-900">{exp.description}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-500 hidden sm:table-cell">
                        {exp.category?.name ?? '—'}
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-gray-900 text-right">
                        {formatCurrency(exp.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
