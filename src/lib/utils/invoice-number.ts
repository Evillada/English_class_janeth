export function buildInvoiceNumber(count: number): string {
  const year = new Date().getFullYear()
  const month = new Date().getMonth() + 1
  const seq = String(count + 1).padStart(3, '0')
  return `INV-${year}-${String(month).padStart(2, '0')}-${seq}`
}
