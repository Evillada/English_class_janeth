import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'

// Colores y estilo según la factura de referencia: borde rosa, título naranja/amarillo, total verde, N° y Emisión en rojo
const colors = {
  borderPink: '#fbcfe8',
  safeAreaRed: '#dc2626',
  titleOrange: '#d97706',
  providerGray: '#374151',
  providerLight: '#6b7280',
  clientLabel: '#374151',
  tableHeaderBg: '#f3f4f6',
  invoiceRed: '#b91c1c',
  totalGreen: '#0d9488',
  totalBg: '#ccfbf1',
  paymentLabel: '#374151',
  paymentText: '#4b5563',
  signatureGray: '#6b7280',
}

const styles = StyleSheet.create({
  page: {
    padding: 0,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: colors.providerGray,
  },
  outerBorder: {
    flex: 1,
    margin: 20,
    borderWidth: 2,
    borderColor: colors.borderPink,
    padding: 0,
  },
  safeAreaBand: {
    backgroundColor: colors.borderPink,
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 0,
  },
  safeAreaText: {
    backgroundColor: colors.safeAreaRed,
    color: 'white',
    fontSize: 8,
    fontWeight: 'bold',
    paddingVertical: 2,
    paddingHorizontal: 8,
    letterSpacing: 0.5,
  },
  content: {
    padding: 24,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  logoArea: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: colors.borderPink,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  logoText: {
    fontSize: 8,
    color: colors.providerLight,
    textAlign: 'center',
  },
  headerRight: {
    flex: 1,
    marginLeft: 16,
    alignItems: 'flex-end',
  },
  titleMain: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.titleOrange,
    marginBottom: 8,
    textAlign: 'right',
  },
  providerName: {
    fontSize: 11,
    color: colors.providerGray,
    marginBottom: 2,
    textAlign: 'right',
  },
  providerLine: {
    fontSize: 9,
    color: colors.providerLight,
    marginBottom: 1,
    textAlign: 'right',
  },
  clientSection: {
    marginTop: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  clientLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.clientLabel,
    marginBottom: 4,
  },
  clientName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.providerGray,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginVertical: 12,
  },
  infoTable: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },
  infoCell: {
    flex: 1,
    padding: 10,
    borderRightWidth: 1,
    borderRightColor: '#e5e7eb',
  },
  infoCellLast: { flex: 1, padding: 10 },
  infoCellLabel: {
    fontSize: 8,
    color: colors.providerLight,
    marginBottom: 3,
    textTransform: 'uppercase',
  },
  infoCellValueRed: {
    fontSize: 11,
    fontWeight: 'bold',
    color: colors.invoiceRed,
  },
  infoCellValue: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.providerGray,
  },
  itemsTableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.tableHeaderBg,
    padding: 10,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#e5e7eb',
  },
  itemsTableRow: {
    flexDirection: 'row',
    padding: 10,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#e5e7eb',
  },
  colDesc: { flex: 2.5, fontSize: 9 },
  colQty: { flex: 0.9, textAlign: 'center', fontSize: 9 },
  colDates: { flex: 1.4, fontSize: 9 },
  colRate: { flex: 1, textAlign: 'right', fontSize: 9 },
  colTotal: { flex: 1, textAlign: 'right', fontSize: 9, fontWeight: 'bold' },
  totalWrap: {
    marginTop: 16,
    alignItems: 'flex-end',
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 200,
    padding: 12,
    backgroundColor: colors.totalBg,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#99f6e4',
  },
  totalLabel: { fontSize: 12, fontWeight: 'bold', color: colors.totalGreen },
  totalAmount: { fontSize: 16, fontWeight: 'bold', color: colors.totalGreen },
  footerSection: { marginTop: 28, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  signature: {
    fontSize: 12,
    color: colors.signatureGray,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  paymentTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.paymentLabel,
    marginBottom: 4,
  },
  paymentLine: { fontSize: 10, color: colors.paymentText, marginBottom: 2 },
  footerNote: {
    position: 'absolute',
    bottom: 16,
    left: 44,
    right: 44,
    textAlign: 'center',
    fontSize: 8,
    color: '#9ca3af',
  },
})

interface Props {
  invoice: any
  settings: any
}

function formatDatesFromItems(items: any[], periodStart?: string, periodEnd?: string): string {
  const dayNums: number[] = []
  let monthName = ''
  if (items?.length) {
    items.forEach((item: any) => {
      const d = item.description?.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/) || item.description?.match(/(\d{4})-(\d{2})-(\d{2})/)
      if (d) {
        const day = parseInt(d[1], 10)
        const month = (d[2]?.length === 2 ? d[2] : String(d[2]).padStart(2, '0'))
        const year = d[3]
        const date = new Date(year, parseInt(month, 10) - 1, day)
        if (!monthName) monthName = date.toLocaleDateString('es-CO', { month: 'long' })
        if (!dayNums.includes(day)) dayNums.push(day)
      }
    })
    if (dayNums.length > 0) {
      dayNums.sort((a, b) => a - b)
      return `${monthName} ${dayNums.map(d => String(d).padStart(2, '0')).join('-')}`
    }
  }
  if (periodStart && periodEnd) {
    const s = new Date(periodStart)
    const e = new Date(periodEnd)
    monthName = s.toLocaleDateString('es-CO', { month: 'long' })
    return `${monthName} ${s.getDate()}-${e.getDate()}`
  }
  return '—'
}

export function InvoicePDFDocument({ invoice, settings }: Props) {
  const businessName = settings?.business_name ?? 'English Classes'
  const businessEmail = settings?.business_email ?? ''
  const businessPhone = settings?.business_phone ?? ''
  const businessAddress = (settings as any)?.business_address ?? ''
  const bancolombiaAccount = (settings as any)?.bancolombia_account ?? ''
  const paymentMethods = (settings as any)?.payment_methods ?? 'Transferencia / Efectivo'
  const currency = settings?.currency ?? 'COP'

  const formatMoney = (n: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency, minimumFractionDigits: 0 }).format(n)

  const formatDateShort = (d: string) =>
    new Date(d).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' })

  const student = invoice.student
  const parent = student?.parent
  const titularName = parent?.full_name ?? student?.full_name ?? '—'

  const dueDateStr = invoice.due_date ? formatDateShort(invoice.due_date) : '—'
  const issueDateStr = invoice.created_at ? formatDateShort(invoice.created_at) : '—'

  const items = invoice.invoice_items ?? invoice.items ?? []
  const totalQty = items.reduce((s: number, i: any) => s + (Number(i.quantity) || 0), 0)
  const datesStr = formatDatesFromItems(items, invoice.period_start, invoice.period_end)
  const unitPrice = items[0]?.unit_price ?? 0

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.outerBorder}>
          <View style={styles.safeAreaBand}>
            <Text style={styles.safeAreaText}>Área segura</Text>
          </View>

          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.logoArea}>
                <Text style={styles.logoText}>English class{'\n'}with{'\n'}{businessName.split(' ')[0] || 'Us'}</Text>
              </View>
              <View style={styles.headerRight}>
                <Text style={styles.titleMain}>Clases particulares de Inglés</Text>
                <Text style={styles.providerName}>{businessName}</Text>
                {businessEmail ? <Text style={styles.providerLine}>{businessEmail}</Text> : null}
                {businessPhone ? <Text style={styles.providerLine}>{businessPhone}</Text> : null}
                {businessAddress ? <Text style={styles.providerLine}>{businessAddress}</Text> : null}
              </View>
            </View>

            <View style={styles.clientSection}>
              <Text style={styles.clientLabel}>Datos del Cliente</Text>
              <Text style={styles.clientName}>{titularName}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoTable}>
              <View style={styles.infoCell}>
                <Text style={styles.infoCellLabel}>N° Factura</Text>
                <Text style={styles.infoCellValueRed}>{invoice.invoice_number ?? '—'}</Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoCellLabel}>Emisión</Text>
                <Text style={styles.infoCellValueRed}>{issueDateStr}</Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoCellLabel}>Vencimiento</Text>
                <Text style={styles.infoCellValue}>{dueDateStr}</Text>
              </View>
              <View style={styles.infoCellLast}>
                <Text style={styles.infoCellLabel}>Método de pago</Text>
                <Text style={styles.infoCellValue}>{paymentMethods}</Text>
              </View>
            </View>

            <View style={styles.itemsTableHeader}>
              <Text style={[styles.colDesc, { fontWeight: 'bold', color: colors.providerGray }]}>Descripción / Producto</Text>
              <Text style={[styles.colQty, { fontWeight: 'bold', color: colors.providerGray }]}>Cantidad</Text>
              <Text style={[styles.colDates, { fontWeight: 'bold', color: colors.providerGray }]}>Fechas</Text>
              <Text style={[styles.colRate, { fontWeight: 'bold', color: colors.providerGray }]}>Valor hora</Text>
              <Text style={[styles.colTotal, { fontWeight: 'bold', color: colors.providerGray }]}>Total</Text>
            </View>

            {/* Una sola fila agregada, como en la factura de referencia */}
            <View style={styles.itemsTableRow}>
              <Text style={styles.colDesc}>Clases de inglés particulares</Text>
              <Text style={styles.colQty}>{totalQty > 0 ? `${totalQty} Horas` : '—'}</Text>
              <Text style={styles.colDates}>{datesStr}</Text>
              <Text style={styles.colRate}>{formatMoney(unitPrice)}</Text>
              <Text style={[styles.colTotal, { color: colors.totalGreen }]}>{formatMoney(invoice.total ?? 0)}</Text>
            </View>

            <View style={styles.totalWrap}>
              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalAmount}>{formatMoney(invoice.total ?? 0)}</Text>
              </View>
            </View>

            <View style={styles.footerSection}>
              <Text style={styles.signature}>{businessName}</Text>
              <Text style={styles.paymentTitle}>Información de pago</Text>
              <Text style={styles.paymentLine}>Cuenta de Ahorros Bancolombia</Text>
              {bancolombiaAccount ? (
                <Text style={styles.paymentLine}>{bancolombiaAccount}</Text>
              ) : (
                <Text style={[styles.paymentLine, { color: '#9ca3af' }]}>Número de cuenta: configurar en Ajustes</Text>
              )}
            </View>
          </View>
        </View>

        <Text style={styles.footerNote}>{businessName} — Gracias por confiar en nuestros servicios</Text>
      </Page>
    </Document>
  )
}
