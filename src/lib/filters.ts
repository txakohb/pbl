import dayjs from 'dayjs'
import { formatDate, formatMoney } from './format'

/* Modelo de filtros de las tablas (v1.18, payco#780). Sale del diseno de
   Figma «Filtros» (191:16240): un chip por columna visible y un popover con
   los controles de cada tipo (fecha, importe, lista, busqueda o rango). */

export type DateUnit = 'days' | 'weeks' | 'months'
export type DateOp = 'last' | 'equals' | 'between' | 'from' | 'before'
export type AmountOp = 'equals' | 'between' | 'greater' | 'less'

export interface DateFilter {
  kind: 'date'
  op: DateOp
  days: number
  unit: DateUnit
  /* Fecha unica de «Igual a», «A partir de» y «Anterior a» (YYYY-MM-DD). */
  date?: string
  /* Rango de «Entre». */
  from?: string
  to?: string
}

export interface AmountFilter {
  kind: 'amount'
  op: AmountOp
  value?: number
  from?: number
  to?: number
}

export interface MultiFilter {
  kind: 'multi'
  values: string[]
  /* Refinamiento de «Tarjeta» en el filtro de metodo de pago. */
  cardTypes: string[]
  binFrom?: string
  binTo?: string
}

export interface SearchFilter {
  kind: 'search'
  text: string
}

export interface RangeFilter {
  kind: 'range'
  from?: number
  to?: number
}

export type FilterValue = DateFilter | AmountFilter | MultiFilter | SearchFilter | RangeFilter

export interface FilterOption {
  value: string
  label: string
}

export interface FilterDef<T> {
  key: string
  /* Texto del chip (= titulo de la columna). */
  label: string
  /* Titulo del popover («Filtrar por fecha...»). */
  title: string
  kind: FilterValue['kind']
  options?: FilterOption[]
  /* Lista con caja de busqueda (Terminal). */
  searchable?: boolean
  /* Lista con el refinamiento de «Tarjeta» (Metodo de pago). */
  card?: boolean
  /* Muestra el rango en tanto por ciento (Scoring). */
  percent?: boolean
  /* Campo numerico sin moneda ni decimales (Usos), aunque use el tipo importe. */
  plain?: boolean
  min?: number
  max?: number
  field: (row: T) => string | number | undefined
  /* Regla propia cuando el campo pelado no basta (Tarjeta por tipo y BIN). */
  match?: (row: T, value: FilterValue) => boolean
}

export function emptyValue<T>(def: FilterDef<T>): FilterValue {
  switch (def.kind) {
    case 'date':
      return { kind: 'date', op: 'last', days: 5, unit: 'days' }
    case 'amount':
      return { kind: 'amount', op: 'equals' }
    case 'multi':
      return { kind: 'multi', values: [], cardTypes: [] }
    case 'search':
      return { kind: 'search', text: '' }
    case 'range':
      return { kind: 'range' }
  }
}

/* Un valor vacio no filtra: «Aplicar filtro» lo interpreta como quitar el
   filtro, igual que «Reiniciar». */
export function isBlankValue(value: FilterValue): boolean {
  switch (value.kind) {
    case 'date':
      if (value.op === 'last') return !(value.days > 0)
      if (value.op === 'between') return !value.from && !value.to
      return !value.date
    case 'amount':
      if (value.op === 'between') return value.from == null && value.to == null
      return value.value == null
    case 'multi':
      return (
        value.values.length === 0 &&
        value.cardTypes.length === 0 &&
        !value.binFrom &&
        !value.binTo
      )
    case 'search':
      return value.text.trim() === ''
    case 'range':
      return value.from == null && value.to == null
  }
}

/* Mensaje de error del valor, o null si es aplicable. Un valor vacio se trata
   aparte (isBlankValue): aplicar vacio quita el filtro. */
export function validateValue(value: FilterValue): string | null {
  switch (value.kind) {
    case 'date':
      if (value.op === 'last') return null
      if (value.op === 'between') {
        if (!value.from || !value.to) return 'Selecciona las dos fechas.'
        return value.from <= value.to ? null : 'La fecha inicial no puede ser posterior a la final.'
      }
      return value.date ? null : 'Selecciona una fecha.'
    case 'amount':
      if (value.op === 'between') {
        if (value.from == null || value.to == null) return 'Indica los dos importes.'
        return value.from <= value.to ? null : 'El importe inicial no puede superar al final.'
      }
      return value.value != null ? null : 'Indica un importe.'
    case 'range':
      if (
        value.from != null &&
        value.to != null &&
        value.from > value.to
      ) {
        return 'El mínimo no puede superar al máximo.'
      }
      return null
    default:
      return null
  }
}

/* Quita marcas que no filtran: una lista con todas las opciones marcadas y sin
   refinamiento de tarjeta equivale a no filtrar (chip sin valor). */
export function normalizeValue<T>(def: FilterDef<T>, value: FilterValue): FilterValue {
  if (value.kind !== 'multi' || !def.options?.length) return value
  const all = def.options.every((option) => value.values.includes(option.value))
  const hasCardRefinement =
    value.cardTypes.length > 0 || !!value.binFrom || !!value.binTo
  return all && !hasCardRefinement ? { ...value, values: [] } : value
}

function matchDate(raw: string, value: DateFilter): boolean {
  const day = dayjs(raw).startOf('day').valueOf()
  switch (value.op) {
    case 'last':
      return day >= dayjs().startOf('day').subtract(value.days, value.unit).valueOf()
    case 'equals':
      return value.date ? day === dayjs(value.date).startOf('day').valueOf() : true
    case 'between':
      return (
        !!value.from &&
        !!value.to &&
        day >= dayjs(value.from).startOf('day').valueOf() &&
        day <= dayjs(value.to).startOf('day').valueOf()
      )
    case 'from':
      return value.date ? day >= dayjs(value.date).startOf('day').valueOf() : true
    case 'before':
      return value.date ? day < dayjs(value.date).startOf('day').valueOf() : true
  }
}

function matchAmount(raw: number, value: AmountFilter): boolean {
  switch (value.op) {
    case 'equals':
      return value.value != null && raw === value.value
    case 'between':
      return value.from != null && value.to != null && raw >= value.from && raw <= value.to
    case 'greater':
      return value.value != null && raw > value.value
    case 'less':
      return value.value != null && raw < value.value
  }
}

function matchField<T>(def: FilterDef<T>, row: T, value: FilterValue): boolean {
  const raw = def.field(row)
  if (raw == null) return false
  switch (value.kind) {
    case 'date':
      return matchDate(String(raw), value)
    case 'amount':
      return matchAmount(Number(raw), value)
    case 'multi':
      return value.values.includes(String(raw))
    case 'search': {
      const query = value.text.trim().toLowerCase()
      return query === '' || String(raw).toLowerCase().includes(query)
    }
    case 'range': {
      const num = Number(raw)
      return (
        (value.from == null || num >= value.from) && (value.to == null || num <= value.to)
      )
    }
  }
}

export function filterRows<T>(
  rows: T[],
  defs: FilterDef<T>[],
  applied: Record<string, FilterValue>,
): T[] {
  const active = defs.filter((def) => {
    const value = applied[def.key]
    return value != null && !isBlankValue(value)
  })
  if (active.length === 0) return rows
  return rows.filter((row) =>
    active.every((def) => {
      const value = applied[def.key]
      return def.match ? def.match(row, value) : matchField(def, row, value)
    }),
  )
}

/* Adjetivo (concuerda en genero: «Último día» / «Última semana») y nombre en
   singular y plural. */
const UNIT_LABELS: Record<
  DateUnit,
  { one: string; many: string; noun: [string, string] }
> = {
  days: { one: 'Último', many: 'Últimos', noun: ['día', 'días'] },
  weeks: { one: 'Última', many: 'Últimas', noun: ['semana', 'semanas'] },
  months: { one: 'Último', many: 'Últimos', noun: ['mes', 'meses'] },
}

const CARD_TYPE_LABELS: Record<string, string> = {
  debit: 'Débito',
  credit: 'Crédito',
}

/* Texto del chip con el valor aplicado («Últimos 5 días», «= 25,00 €»,
   «1 nov – 3 nov»...). */
export function summarizeValue<T>(def: FilterDef<T>, value: FilterValue): string {
  switch (value.kind) {
    case 'date':
      if (value.op === 'last') {
        const unit = UNIT_LABELS[value.unit]
        const single = value.days === 1
        return `${single ? unit.one : unit.many} ${value.days} ${
          single ? unit.noun[0] : unit.noun[1]
        }`
      }
      if (value.op === 'between') {
        return `${formatDate(value.from!)} – ${formatDate(value.to!)}`
      }
      if (value.op === 'equals') return `= ${formatDate(value.date!)}`
      if (value.op === 'from') return `≥ ${formatDate(value.date!)}`
      return `< ${formatDate(value.date!)}`
    case 'amount': {
      const fmt = (num: number) => (def.plain ? String(num) : formatMoney(num))
      if (value.op === 'between') {
        return `${fmt(value.from!)} – ${fmt(value.to!)}`
      }
      if (value.op === 'equals') return `= ${fmt(value.value!)}`
      if (value.op === 'greater') return `> ${fmt(value.value!)}`
      return `< ${fmt(value.value!)}`
    }
    case 'multi': {
      const labels = value.values.map(
        (raw) => def.options?.find((option) => option.value === raw)?.label ?? raw,
      )
      const parts: string[] = []
      if (labels.length) parts.push(labels.join(', '))
      if (value.cardTypes.length) {
        parts.push(value.cardTypes.map((type) => CARD_TYPE_LABELS[type] ?? type).join(', '))
      }
      if (value.binFrom || value.binTo) {
        parts.push(`BIN ${value.binFrom ?? ''}–${value.binTo ?? ''}`)
      }
      return parts.join(' · ')
    }
    case 'search':
      return value.text
    case 'range': {
      const suffix = def.percent ? '%' : ''
      if (value.from != null && value.to != null) {
        return `${value.from}${suffix} – ${value.to}${suffix}`
      }
      if (value.from != null) return `≥ ${value.from}${suffix}`
      if (value.to != null) return `≤ ${value.to}${suffix}`
      return ''
    }
  }
}
