const shortMonth = new Intl.DateTimeFormat('es-ES', { month: 'short' })
const shortDate = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })
const money = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
})

/** «8:42 - 3 nov», the format used in the PBL tables. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  const time = date.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' })
  return `${time} - ${date.getDate()} ${shortMonth.format(date).replace('.', '')}`
}

/** «3 nov 2026» */
export function formatDate(iso: string): string {
  return shortDate.format(new Date(iso)).replace('.', '')
}

/** «8:42» */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' })
}

/** «0,00 €» */
export function formatMoney(value: number): string {
  return money.format(value)
}
