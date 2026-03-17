export type Role = 'ADMIN' | 'GUARDIAN'
export type Level = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type AttendanceStatus = 'SCHEDULED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED'
export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE' | 'VOID'
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'CARD' | 'OTHER'

export interface Profile {
  id: string
  email: string
  role: Role
  full_name: string
  phone?: string | null
  created_at: string
  updated_at: string
}

export interface PricingPlan {
  id: string
  name: string
  price_per_class: number
  classes_per_month?: number | null
  description?: string | null
  is_active: boolean
  created_at: string
}

export interface Student {
  id: string
  parent_id?: string | null
  plan_id?: string | null
  full_name: string
  age?: number | null
  level: Level
  notes?: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  parent?: Profile | null
  plan?: PricingPlan | null
  _count?: {
    classes: number
    invoices: number
  }
}

export interface ClassSession {
  id: string
  student_id: string
  scheduled_at: string
  duration_minutes: number
  status: AttendanceStatus
  is_billable: boolean
  topic?: string | null
  notes?: string | null
  google_event_id?: string | null
  created_at: string
  updated_at: string
  student?: Student
}

export interface Invoice {
  id: string
  invoice_number: string
  student_id: string
  period_start: string
  period_end: string
  subtotal: number
  total: number
  status: InvoiceStatus
  due_date: string
  pdf_url?: string | null
  notes?: string | null
  created_at: string
  updated_at: string
  student?: Student
  items?: InvoiceItem[]
  payments?: Payment[]
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  class_id?: string | null
  description: string
  quantity: number
  unit_price: number
  total: number
  class?: ClassSession | null
}

export interface Payment {
  id: string
  invoice_id: string
  paid_at: string
  amount: number
  method: PaymentMethod
  reference?: string | null
  notes?: string | null
  /** When false, payment was reported by guardian and is pending admin confirmation. */
  confirmed?: boolean
}

export interface Expense {
  id: string
  category_id?: string | null
  amount: number
  description: string
  date: string
  receipt_url?: string | null
  created_at: string
  category?: ExpenseCategory | null
}

export interface ExpenseCategory {
  id: string
  name: string
  icon?: string | null
}

export interface AppSettings {
  id: string
  monthly_goal: number
  currency: string
  timezone: string
  invoice_due_days: number
  business_name: string
  business_email?: string | null
  business_phone?: string | null
  business_address?: string | null
  logo_url?: string | null
  bancolombia_account?: string | null
  payment_methods?: string | null
}

export interface DashboardStats {
  monthly_revenue: number
  revenue_quincena_1: number
  revenue_quincena_2: number
  pending_invoices_count: number
  pending_invoices_amount: number
  overdue_invoices_count: number
  overdue_invoices_amount: number
  monthly_expenses: number
  net_income: number
  goal_percentage: number
  monthly_goal: number
  upcoming_classes: ClassSession[]
  top_debtors: { student: Student; amount: number }[]
}
