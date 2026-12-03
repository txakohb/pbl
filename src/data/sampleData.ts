import type {
  LinkStatus,
  Operation,
  OperationStatus,
  PaymentMethod,
  PayLink,
} from './types'

export const STATUS_LABELS: Record<LinkStatus, string> = {
  active: 'Activo',
  exhausted: 'Agotado',
  expired: 'Caducado',
  disabled: 'Desactivado',
}

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  card: 'Tarjeta',
  bizum: 'Bizum',
  paypal: 'PayPal',
  'apple-pay': 'Apple Pay',
  'google-pay': 'Google Pay',
  multibanco: 'Multibanco',
}

export const OPERATION_STATUS_LABELS: Record<OperationStatus, string> = {
  completed: 'Completada',
  refunded: 'Devuelta',
  pending: 'Pendiente',
}

/* Terminales de muestra (v1.18): los tres que reparte el filtro de Terminal. */
export const TERMINALS = ['TPRPAUT64059', 'TPRPAUT64060', 'TPRPAUT64061']

/* Datos de muestra de una escuela de idiomas (payco#750). */
const LINK_NAMES = [
  'Matrícula curso de inglés B2',
  'Curso intensivo de español para extranjeros',
  'Renovación curso de francés A2',
  'Examen oficial Cambridge B1',
  'Curso de alemán online (A1)',
  'Paquete de 10 clases de conversación',
  'Campamento de verano en inglés',
  'Matrícula curso 2026/2027',
  'Curso de italiano para viajar',
  'Clases particulares de inglés (5 sesiones)',
]

/* La muestra se ancla al dia de hoy (v1.18): los filtros de fecha del diseno
   son relativos («Ultimos 5 dias»), y con una fecha fija darian una tabla
   vacia al probarlos. La hora 8:42 imita el formato del diseno. */
const BASE_DATE = new Date()
BASE_DATE.setHours(8, 42, 0, 0)

function shifted(days: number, hours: number): string {
  const date = new Date(BASE_DATE)
  date.setDate(date.getDate() + days)
  date.setHours(date.getHours() + hours)
  return date.toISOString()
}

/** 85 sample links, mirroring the «Total 85 items» of the design. */
/* Ciclo de estados de la v1.8 (payco#752): todas las combinaciones aparecen ya
   en la primera pagina de 20 filas. */
const STATUS_CYCLE: LinkStatus[] = ['active', 'active', 'expired', 'exhausted', 'disabled']

/* Importes de la muestra desde v1.18: la primera pagina (20 filas) conserva el
   0,00 € del diseno y el resto reparte valores para probar el filtro por
   importe. */
const LINK_AMOUNTS = [0, 25, 50, 120, 300]

export const payLinks: PayLink[] = Array.from({ length: 85 }, (_, index) => {
  const id = `709a5b6b-${(0x2910 + index).toString(16)}`
  const status = STATUS_CYCLE[index % STATUS_CYCLE.length]
  return {
    id,
    name: LINK_NAMES[index % LINK_NAMES.length],
    createdAt: shifted(-(index % 30), -(index % 9)),
    /* Los caducados expiran en el pasado; el resto conserva la fecha de antes. */
    expiresAt: status === 'expired' ? shifted(-(index % 30) + 1, 0) : shifted(30 - (index % 30), 0),
    status,
    amount: index < 20 ? 0 : LINK_AMOUNTS[index % LINK_AMOUNTS.length],
    /* Los agotados han consumido todos sus usos. */
    uses: status === 'exhausted' ? 50 : index % 5 === 0 ? 12 : 50,
    maxUses: 50,
    url: `https://enlaces.pct.example/${id}`,
  }
})

export function findPayLink(linkId: string): PayLink | undefined {
  return payLinks.find((link) => link.id === linkId)
}

/* Operaciones de muestra repartidas (v1.18) para que todos los filtros del
   diseno (payco#780) tengan algo que filtrar: fechas de los ultimos dias,
   importes, estados, metodos (con tarjeta por tipo y BIN), terminales y
   scoring. */
const OPERATION_AMOUNTS = [0, 15, 25, 40, 60, 0, 120, 300]
const OPERATION_STATUS_CYCLE: OperationStatus[] = [
  'completed',
  'completed',
  'refunded',
  'completed',
  'pending',
  'completed',
  'refunded',
  'completed',
]
const OPERATION_METHODS: PaymentMethod[] = [
  'apple-pay',
  'card',
  'bizum',
  'paypal',
  'google-pay',
  'multibanco',
  'apple-pay',
  'card',
]
const OPERATION_SCORING = [98, 72, 45, 99, 60, 88, 30, 95]

/** 8 operations linked to the given pay link. */
export function operationsFor(link: PayLink): Operation[] {
  return Array.from({ length: 8 }, (_, index) => {
    const reference = `${link.id}-4b64-a078-${String(index).padStart(4, '0')}`
    const method = OPERATION_METHODS[index]
    return {
      id: reference,
      date: shifted(-(index % 4), -(index * 2)),
      reference,
      amount: OPERATION_AMOUNTS[index],
      status: OPERATION_STATUS_CYCLE[index],
      type: 'Autorización',
      method,
      ...(method === 'card'
        ? index === 7
          ? { cardType: 'credit' as const, bin: '555544' }
          : { cardType: 'debit' as const, bin: '454881' }
        : {}),
      terminal: TERMINALS[index % TERMINALS.length],
      scoring: OPERATION_SCORING[index],
    }
  })
}
