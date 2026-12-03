import type { LinkStatus, Operation, PayLink } from './types'

export const STATUS_LABELS: Record<LinkStatus, string> = {
  active: 'Activo',
  exhausted: 'Agotado',
  expired: 'Caducado',
  disabled: 'Desactivado',
}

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

const BASE_DATE = new Date('2026-11-03T08:42:00')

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
    amount: 0,
    /* Los agotados han consumido todos sus usos. */
    uses: status === 'exhausted' ? 50 : index % 5 === 0 ? 12 : 50,
    maxUses: 50,
    url: `https://enlaces.pct.example/${id}`,
  }
})

export function findPayLink(linkId: string): PayLink | undefined {
  return payLinks.find((link) => link.id === linkId)
}

const OPERATION_DATE = '2026-11-03T08:42:00'

/** 8 completed card operations linked to the given pay link. */
export function operationsFor(link: PayLink): Operation[] {
  return Array.from({ length: 8 }, (_, index) => {
    const reference = `${link.id}-4b64-a078-${String(index).padStart(4, '0')}`
    return {
      id: reference,
      date: OPERATION_DATE,
      reference,
      amount: 0,
      status: 'completed' as const,
      type: 'Autorización',
      method: 'apple-pay' as const,
      terminal: 'TPRPAUT64059',
      scoring: 98,
    }
  })
}
