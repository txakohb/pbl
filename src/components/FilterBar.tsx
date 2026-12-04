import { CloseCircleOutlined, DownOutlined, PlusCircleOutlined } from '@ant-design/icons'
import {
  Button,
  Checkbox,
  DatePicker,
  Divider,
  Input,
  InputNumber,
  Popover,
  Select,
  Slider,
  Tooltip,
} from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import {
  emptyValue,
  isBlankValue,
  normalizeValue,
  summarizeValue,
  validateValue,
} from '../lib/filters'
import type {
  AmountFilter,
  AmountOp,
  DateFilter,
  DateOp,
  DateUnit,
  FilterDef,
  FilterValue,
  MultiFilter,
  RangeFilter,
  SearchFilter,
} from '../lib/filters'

/* Chips y popovers de filtro de las tablas (v1.18, payco#780). Anatomia
   medida en Figma (191:16240): el chip vacio mide 80x24 (icono PlusCircle de
   16 + etiqueta) y el aplicado 210x24 (CloseCircle + etiqueta + raya + valor +
   flecha de 12). El popover mide 265 de ancho: 241 de contenido con 12 de aire
   a cada lado, titulo Strong/Base y pie con «Reiniciar» y «Aplicar filtro». */

const DATE_OPS: { value: DateOp; label: string }[] = [
  { value: 'last', label: 'Últimos ...' },
  { value: 'equals', label: 'Igual a ...' },
  { value: 'between', label: 'Entre ...' },
  { value: 'from', label: 'A partir de ...' },
  { value: 'before', label: 'Anterior a ...' },
]

const DATE_UNITS: { value: DateUnit; label: string }[] = [
  { value: 'days', label: 'días' },
  { value: 'weeks', label: 'semanas' },
  { value: 'months', label: 'meses' },
]

const AMOUNT_OPS: { value: AmountOp; label: string }[] = [
  { value: 'equals', label: 'Es igual a ...' },
  { value: 'between', label: 'Entre ...' },
  { value: 'greater', label: 'Es mayor a ...' },
  { value: 'less', label: 'Es menor a ...' },
]

const CARD_TYPE_OPTIONS = [
  { value: '', label: 'Todas las tarjetas' },
  { value: 'debit', label: 'Débito' },
  { value: 'credit', label: 'Crédito' },
]

interface FilterBarProps<T> {
  defs: FilterDef<T>[]
  applied: Record<string, FilterValue>
  onApply: (key: string, value: FilterValue | null) => void
}

export default function FilterBar<T>({ defs, applied, onApply }: FilterBarProps<T>) {
  /* Filtros con valor (v1.20, payco#782): si hay alguno, al final de la fila
     se ofrece el enlace textual «Borrar filtros», que los limpia todos. */
  const activeKeys = defs
    .map((def) => def.key)
    .filter((key) => {
      const value = applied[key]
      return value != null && !isBlankValue(value)
    })

  return (
    <div className="filter-bar">
      {defs.map((def) => (
        <FilterChipButton key={def.key} def={def} value={applied[def.key]} onApply={onApply} />
      ))}
      {activeKeys.length > 0 && (
        <Button
          type="link"
          size="small"
          className="filter-bar__clear"
          onClick={() => activeKeys.forEach((key) => onApply(key, null))}
        >
          Borrar filtros
        </Button>
      )}
    </div>
  )
}

interface ChipProps<T> {
  def: FilterDef<T>
  value?: FilterValue
  onApply: (key: string, value: FilterValue | null) => void
}

function FilterChipButton<T>({ def, value, onApply }: ChipProps<T>) {
  const [open, setOpen] = useState(false)
  const applied = value != null && !isBlankValue(value) ? value : undefined
  const summary = applied ? summarizeValue(def, applied) : ''

  return (
    /* v1.20 (payco#782): con filtro aplicado la x es un boton propio que borra
       ESE filtro sin abrir el popover; el popover solo envuelve la parte del
       chip que lo abre. Dos botones hermanos, sin interactivos anidados. */
    <span className={`filter-chip${applied ? ' filter-chip--applied' : ''}`}>
      {applied && (
        /* v1.21 (payco#784): tooltip de accion con el patron de las columnas
           («Click para ...»); la x se pinta en rojo al pasar por encima. */
        <Tooltip title={`Click para eliminar filtro de ${def.label}`}>
          <button
            type="button"
            className="filter-chip__clear"
            aria-label={`Quitar filtro ${def.label}`}
            onClick={() => {
              setOpen(false)
              onApply(def.key, null)
            }}
          >
            <CloseCircleOutlined />
          </button>
        </Tooltip>
      )}
      <Popover
        trigger="click"
        placement="bottomLeft"
        open={open}
        onOpenChange={setOpen}
        /* El contenido se define siempre: con antd 6.7, un `content` nulo deja
           el popover sin overlay y el click no lo abre. destroyOnHidden
           desmonta el panel al cerrar, asi el borrador arranca del valor
           aplicado cada vez. */
        destroyOnHidden
        content={
          <FilterPanel
            def={def}
            initial={applied}
            onApply={(next) => onApply(def.key, next)}
            onClose={() => setOpen(false)}
          />
        }
      >
        {/* Con el popover abierto el tooltip molesta encima del panel: se
           oculta mientras esta abierto (v1.21, payco#784). */}
        <Tooltip
          title={
            applied
              ? `Click para modificar filtro de ${def.label}`
              : `Click para añadir filtro de ${def.label}`
          }
          open={open ? false : undefined}
        >
          <button
            type="button"
            className="filter-chip__main"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={
              applied ? `${def.label}: ${summary}. Abrir filtro` : `Filtrar por ${def.label}`
            }
          >
            {!applied && (
              <span className="filter-chip__icon">
                <PlusCircleOutlined />
              </span>
            )}
            <span className="filter-chip__label">{def.label}</span>
            {applied && (
              <span className="filter-chip__group">
                <span className="filter-chip__divider" aria-hidden="true" />
                <span className="filter-chip__value" title={summary}>
                  {summary}
                </span>
                <DownOutlined className="filter-chip__caret" />
              </span>
            )}
          </button>
        </Tooltip>
      </Popover>
    </span>
  )
}

interface PanelProps<T> {
  def: FilterDef<T>
  initial?: FilterValue
  onApply: (value: FilterValue | null) => void
  onClose: () => void
}

function FilterPanel<T>({ def, initial, onApply, onClose }: PanelProps<T>) {
  const [value, setValue] = useState<FilterValue>(() => initial ?? emptyValue(def))
  const blank = isBlankValue(value)
  const error = blank ? null : validateValue(value)
  /* Nada que reiniciar = ni borrador ni filtro aplicado (v1.20, payco#782). */
  const nothingToReset = blank && (initial == null || isBlankValue(initial))

  let body: ReactNode
  switch (value.kind) {
    case 'date':
      body = <DateBody value={value} onChange={setValue} />
      break
    case 'amount':
      body = <AmountBody plain={def.plain} value={value} onChange={setValue} />
      break
    case 'multi':
      body = <MultiBody def={def} value={value} onChange={setValue} />
      break
    case 'search':
      body = <SearchBody value={value} onChange={setValue} />
      break
    case 'range':
      body = <RangeBody def={def} value={value} onChange={setValue} />
      break
  }

  const apply = () => {
    if (error) return
    onApply(blank ? null : normalizeValue(def, value))
    onClose()
  }

  const reset = () => {
    onApply(null)
    onClose()
  }

  /* Enter en un campo de texto o numerico aplica el valor, igual que el boton
     «Aplicar filtro» (v1.20, payco#782). Los selects y selectores de fecha
     quedan fuera: su Enter es para elegir/confirmar dentro del propio control. */
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter') return
    const target = event.target as HTMLElement
    if (target.tagName !== 'INPUT') return
    if (target.closest('.ant-select, .ant-picker')) return
    event.preventDefault()
    apply()
  }

  return (
    <div className="filter-popover" role="dialog" aria-label={def.title} onKeyDown={onKeyDown}>
      <div className="filter-popover__title">{def.title}</div>
      <div className="filter-popover__content">{body}</div>
      {error && (
        <div className="filter-popover__error" role="alert">
          {error}
        </div>
      )}
      <div className="filter-popover__footer">
        <Button type="text" size="small" onClick={reset} disabled={nothingToReset}>
          Reiniciar
        </Button>
        <Button type="primary" size="small" onClick={apply} disabled={!!error}>
          Aplicar filtro
        </Button>
      </div>
    </div>
  )
}

function DateBody({
  value,
  onChange,
}: {
  value: DateFilter
  onChange: (next: DateFilter) => void
}) {
  return (
    <>
      <Select
        value={value.op}
        onChange={(op) => onChange({ ...value, op })}
        options={DATE_OPS}
        aria-label="Operador de fecha"
      />
      {value.op === 'last' && (
        <div className="filter-popover__row">
          <InputNumber
            min={1}
            precision={0}
            value={value.days}
            onChange={(days) => onChange({ ...value, days: Number(days ?? 0) })}
            aria-label="Cantidad"
          />
          <Select
            value={value.unit}
            onChange={(unit) => onChange({ ...value, unit })}
            options={DATE_UNITS}
            aria-label="Unidad"
          />
        </div>
      )}
      {(value.op === 'equals' || value.op === 'from' || value.op === 'before') && (
        <DatePicker
          value={value.date ? dayjs(value.date) : null}
          onChange={(date) =>
            onChange({ ...value, date: date ? date.format('YYYY-MM-DD') : undefined })
          }
          format="DD/MM/YYYY"
          placeholder="Selecciona fecha"
          style={{ width: '100%' }}
        />
      )}
      {value.op === 'between' && (
        <div className="filter-popover__row">
          <DatePicker
            value={value.from ? dayjs(value.from) : null}
            onChange={(date) =>
              onChange({ ...value, from: date ? date.format('YYYY-MM-DD') : undefined })
            }
            format="DD/MM/YYYY"
            placeholder="Desde"
          />
          <span className="filter-popover__sep">y</span>
          <DatePicker
            value={value.to ? dayjs(value.to) : null}
            onChange={(date) =>
              onChange({ ...value, to: date ? date.format('YYYY-MM-DD') : undefined })
            }
            format="DD/MM/YYYY"
            placeholder="Hasta"
          />
        </div>
      )}
    </>
  )
}

function AmountBody({
  plain,
  value,
  onChange,
}: {
  plain?: boolean
  value: AmountFilter
  onChange: (next: AmountFilter) => void
}) {
  const input = (label: string, current: number | undefined, key: 'value' | 'from' | 'to') => (
    <InputNumber
      min={0}
      precision={plain ? 0 : 2}
      suffix={plain ? undefined : '€'}
      value={current ?? null}
      onChange={(amount) =>
        onChange({ ...value, [key]: amount == null ? undefined : Number(amount) })
      }
      aria-label={label}
      style={{ flex: 1, minWidth: 0 }}
    />
  )

  return (
    <>
      <Select
        value={value.op}
        onChange={(op) => onChange({ ...value, op })}
        options={AMOUNT_OPS}
        aria-label="Operador de importe"
      />
      {value.op === 'between' ? (
        <div className="filter-popover__row">
          {input('Importe inicial', value.from, 'from')}
          <span className="filter-popover__sep">y</span>
          {input('Importe final', value.to, 'to')}
        </div>
      ) : (
        input('Importe', value.value, 'value')
      )}
    </>
  )
}

function MultiBody<T>({
  def,
  value,
  onChange,
}: {
  def: FilterDef<T>
  value: MultiFilter
  onChange: (next: MultiFilter) => void
}) {
  const [query, setQuery] = useState('')
  const options = def.options ?? []
  const visible =
    def.searchable && query.trim()
      ? options.filter((option) =>
          option.label.toLowerCase().includes(query.trim().toLowerCase()),
        )
      : options
  const allSelected = options.length > 0 && options.every((o) => value.values.includes(o.value))
  const someSelected = value.values.length > 0 && !allSelected

  const toggle = (raw: string, checked: boolean) => {
    const values = checked
      ? [...new Set([...value.values, raw])]
      : value.values.filter((item) => item !== raw)
    /* Al desmarcar Tarjeta, su refinamiento (tipo y BIN) deja de aplicar. */
    const clearsCard = !checked && raw === 'card'
    onChange({
      ...value,
      values,
      ...(clearsCard ? { cardTypes: [], binFrom: undefined, binTo: undefined } : {}),
    })
  }

  const toggleAll = (checked: boolean) => {
    onChange({
      ...value,
      values: checked ? options.map((option) => option.value) : [],
      cardTypes: [],
      binFrom: undefined,
      binTo: undefined,
    })
  }

  const cardChecked = value.values.includes('card')

  return (
    <>
      {def.searchable && (
        <Input
          placeholder="Buscar ..."
          allowClear
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Buscar en la lista"
        />
      )}
      <Checkbox
        checked={allSelected}
        indeterminate={someSelected}
        onChange={(event) => toggleAll(event.target.checked)}
      >
        Seleccionar todos
      </Checkbox>
      <Divider className="filter-popover__divider" />
      <div
        className={`filter-popover__list${
          def.searchable ? ' filter-popover__list--scroll' : ''
        }`}
      >
        {visible.map((option) => (
          <div key={option.value} className="filter-option">
            <Checkbox
              checked={value.values.includes(option.value)}
              onChange={(event) => toggle(option.value, event.target.checked)}
            >
              {option.label}
            </Checkbox>
            {def.card && option.value === 'card' && cardChecked && (
              <CardExpansion value={value} onChange={onChange} />
            )}
          </div>
        ))}
        {visible.length === 0 && <span className="filter-popover__empty">Sin resultados</span>}
      </div>
    </>
  )
}

function CardExpansion({
  value,
  onChange,
}: {
  value: MultiFilter
  onChange: (next: MultiFilter) => void
}) {
  const bin = (label: string, current: string | undefined, key: 'binFrom' | 'binTo', placeholder: string) => (
    <Input
      value={current ?? ''}
      maxLength={6}
      inputMode="numeric"
      placeholder={placeholder}
      aria-label={label}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, '')
        onChange({ ...value, [key]: digits || undefined })
      }}
    />
  )

  return (
    <div className="filter-card-expansion">
      <Select
        value={value.cardTypes[0] ?? ''}
        onChange={(type) => onChange({ ...value, cardTypes: type ? [type] : [] })}
        options={CARD_TYPE_OPTIONS}
        aria-label="Tipo de tarjeta"
      />
      <div className="filter-popover__row">
        {bin('BIN desde', value.binFrom, 'binFrom', '000000')}
        {bin('BIN hasta', value.binTo, 'binTo', '0000')}
      </div>
    </div>
  )
}

function SearchBody({
  value,
  onChange,
}: {
  value: SearchFilter
  onChange: (next: SearchFilter) => void
}) {
  return (
    <Input
      placeholder="Buscar ..."
      allowClear
      autoFocus
      value={value.text}
      onChange={(event) => onChange({ ...value, text: event.target.value })}
      aria-label="Texto a buscar"
    />
  )
}

function RangeBody<T>({
  def,
  value,
  onChange,
}: {
  def: FilterDef<T>
  value: RangeFilter
  onChange: (next: RangeFilter) => void
}) {
  const min = def.min ?? 0
  const max = def.max ?? 100
  const suffix = def.percent ? '%' : ''
  const sliderValue: number[] = [value.from ?? min, value.to ?? max]

  return (
    <>
      <div className="filter-popover__row">
        <InputNumber
          min={min}
          max={max}
          placeholder="Min"
          value={value.from ?? null}
          onChange={(num) => onChange({ ...value, from: num == null ? undefined : Number(num) })}
          aria-label="Mínimo"
        />
        <InputNumber
          min={min}
          max={max}
          placeholder="Max"
          value={value.to ?? null}
          onChange={(num) => onChange({ ...value, to: num == null ? undefined : Number(num) })}
          aria-label="Máximo"
        />
      </div>
      <Slider
        range
        min={min}
        max={max}
        value={sliderValue}
        onChange={(vals) => {
          const [from, to] = (Array.isArray(vals) ? vals : [vals, vals]) as number[]
          onChange({
            ...value,
            from: from === min ? undefined : from,
            to: to === max ? undefined : to,
          })
        }}
        tooltip={{ formatter: (num) => `${num}${suffix}` }}
      />
    </>
  )
}
