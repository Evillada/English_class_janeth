import { format, addDays, startOfMonth, endOfMonth } from 'date-fns'
import { toZonedTime, fromZonedTime } from 'date-fns-tz'

export const DEFAULT_TZ = process.env.NEXT_PUBLIC_TIMEZONE || 'America/Bogota'

export function getBiweeklyPeriod(date: Date): { start: Date; end: Date } {
  const day = date.getDate()
  const year = date.getFullYear()
  const month = date.getMonth()

  if (day <= 15) {
    return {
      start: startOfMonth(date),
      end: new Date(year, month, 15, 23, 59, 59),
    }
  } else {
    return {
      start: new Date(year, month, 16),
      end: endOfMonth(date),
    }
  }
}

export function getDueDate(issueDate: Date, dueDays: number = 15): Date {
  return addDays(issueDate, dueDays)
}

export function formatCurrency(amount: number, currency: string = 'COP'): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: string | Date, pattern: string = 'dd/MM/yyyy'): string {
  return format(new Date(date), pattern)
}

export function toLocalTime(date: Date, tz: string = DEFAULT_TZ): Date {
  return toZonedTime(date, tz)
}

export function fromLocalTime(date: Date, tz: string = DEFAULT_TZ): Date {
  return fromZonedTime(date, tz)
}
