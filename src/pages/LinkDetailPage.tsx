import {
  CheckCircleFilled,
  ClockCircleOutlined,
  DownloadOutlined,
  FileTextOutlined,
  HomeOutlined,
  MoreOutlined,
  PlusOutlined,
  QrcodeOutlined,
  UndoOutlined,
} from '@ant-design/icons'
import {
  Breadcrumb,
  Button,
  Card,
  Descriptions,
  Input,
  Result,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { DescriptionsProps, TableColumnsType } from 'antd'
import { useMemo, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ApplePayMark from '../components/ApplePayMark'
import ColumnSettings from '../components/ColumnSettings'
import type { ColumnSetting, TableDensity } from '../components/ColumnSettings'
import CopyButton from '../components/CopyButton'
import FilterBar from '../components/FilterBar'
import StatusTag from '../components/StatusTag'
import TableToolbar from '../components/TableToolbar'
import {
  findPayLink,
  METHOD_LABELS,
  operationsFor,
  OPERATION_STATUS_LABELS,
  payLinks,
  TERMINALS,
} from '../data/sampleData'
import type { Operation } from '../data/types'
import { filterRows } from '../lib/filters'
import type { FilterDef, FilterValue } from '../lib/filters'
import { formatDate, formatDateTime, formatMoney, formatTime } from '../lib/format'
import { rowClickNavigates } from '../lib/rowClick'

/* Columnas de operaciones con el orden de la v1. La de acciones no entra en la
   rueda dentada: va siempre al final. */
const OPERATION_DATA_COLUMNS: ColumnSetting[] = [
  { key: 'date', title: 'Fecha' },
  { key: 'reference', title: 'Referencia' },
  { key: 'amount', title: 'Importe' },
  { key: 'status', title: 'Estado' },
  { key: 'type', title: 'Operación' },
  { key: 'method', title: 'Método de pago' },
  { key: 'terminal', title: 'Terminal' },
  { key: 'scoring', title: 'Scoring' },
]

const OPERATION_ACTIONS_WIDTH = 56

/* Filtros de la tabla de operaciones (v1.18, payco#780): el diseno no da
   filtro a la columna Operación, asi que no hay chip para ella. El de metodo
   de pago lleva ademas el refinamiento por tipo de tarjeta y BIN. */
const OPERATION_FILTERS: Record<string, FilterDef<Operation>> = {
  date: {
    key: 'date',
    label: 'Fecha',
    title: 'Filtrar por fecha',
    kind: 'date',
    field: (operation) => operation.date,
  },
  reference: {
    key: 'reference',
    label: 'Referencia',
    title: 'Filtrar por referencia',
    kind: 'search',
    field: (operation) => operation.reference,
  },
  amount: {
    key: 'amount',
    label: 'Importe',
    title: 'Filtrar por importe',
    kind: 'amount',
    field: (operation) => operation.amount,
  },
  status: {
    key: 'status',
    label: 'Estado',
    title: 'Filtrar por estado',
    kind: 'multi',
    options: Object.entries(OPERATION_STATUS_LABELS).map(([value, label]) => ({
      value,
      label,
    })),
    field: (operation) => operation.status,
  },
  method: {
    key: 'method',
    label: 'Método de pago',
    title: 'Filtrar por método de pago',
    kind: 'multi',
    options: Object.entries(METHOD_LABELS).map(([value, label]) => ({ value, label })),
    field: (operation) => operation.method,
    /* «Tarjeta» se puede afinar por tipo (debito/credito) y por BIN. El BIN se
       compara como numero dentro del rango desde/hasta. */
    card: true,
    match: (operation, value) => {
      if (value.kind !== 'multi') return false
      if (!value.values.includes(operation.method)) return false
      if (
        value.cardTypes.length &&
        (!operation.cardType || !value.cardTypes.includes(operation.cardType))
      ) {
        return false
      }
      const bin = operation.bin ? Number(operation.bin) : undefined
      if (value.binFrom && (bin == null || bin < Number(value.binFrom))) return false
      if (value.binTo && (bin == null || bin > Number(value.binTo))) return false
      return true
    },
  },
  terminal: {
    key: 'terminal',
    label: 'Terminal',
    title: 'Filtrar por terminal',
    kind: 'multi',
    searchable: true,
    options: TERMINALS.map((terminal) => ({ value: terminal, label: terminal })),
    field: (operation) => operation.terminal,
  },
  scoring: {
    key: 'scoring',
    label: 'Scoring',
    title: 'Filtrar por scoring',
    kind: 'range',
    percent: true,
    min: 0,
    max: 100,
    field: (operation) => operation.scoring,
  },
}

const OPERATION_FILTER_DEFS = Object.values(OPERATION_FILTERS)

/* Mockup (payco#749): aun no existe un detalle de operacion. Para que la tabla
   se comporte igual que la principal, todas las filas llevan al mismo detalle,
   el del primer enlace de muestra. Cuando exista un detalle real de operacion,
   basta con cambiar el destino a `/operations/${operation.id}`. */
const MOCK_OPERATION_DETAIL = `/links/${payLinks[0].id}`

export default function LinkDetailPage() {
  const { linkId = '' } = useParams()
  const navigate = useNavigate()
  const link = findPayLink(linkId)

  const [columnOrder, setColumnOrder] = useState<string[]>(
    OPERATION_DATA_COLUMNS.map((column) => column.key),
  )
  const [visibleKeys, setVisibleKeys] = useState<string[]>(
    OPERATION_DATA_COLUMNS.map((column) => column.key),
  )
  const [density, setDensity] = useState<TableDensity>('medium')
  /* Filtros de operaciones (v1.18, payco#780). */
  const [filters, setFilters] = useState<Record<string, FilterValue>>({})

  const handleApplyFilter = (key: string, value: FilterValue | null) => {
    setFilters((current) => {
      const next = { ...current }
      if (value) next[key] = value
      else delete next[key]
      return next
    })
  }

  /* Al ocultar una columna, su filtro deja de aplicar. */
  const handleChangeVisible = (keys: string[]) => {
    setVisibleKeys(keys)
    setFilters((current) => {
      const next = { ...current }
      let changed = false
      for (const key of Object.keys(next)) {
        if (!keys.includes(key)) {
          delete next[key]
          changed = true
        }
      }
      return changed ? next : current
    })
  }

  /* Misma fila clicable que la tabla principal (v1.4): guarda comun y cursor
     de puntero. En este mockup todas las operaciones abren el mismo detalle. */
  const handleRowClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (!rowClickNavigates(event)) return
    navigate(MOCK_OPERATION_DETAIL)
  }

  const operationColumnMap = useMemo(() => {
    const map: Record<string, TableColumnsType<Operation>[number]> = {
      date: {
        title: 'Fecha',
        dataIndex: 'date',
        key: 'date',
        width: 160,
        sorter: (a, b) => a.date.localeCompare(b.date),
        render: (value: string) => formatDateTime(value),
      },
      reference: {
        title: 'Referencia',
        dataIndex: 'reference',
        key: 'reference',
        /* Sin enlace visible desde v1.6 (payco#750): la fila entera navega con
           onRow y en el diseno la referencia va en strong. La ruta de teclado es
           el enlace «Ver detalle» oculto que aparece al recibir foco (payco#751). */
        render: (value: string) => (
          <div className="cell-with-link">
            <Typography.Text strong ellipsis={{ tooltip: value }} className="cell-ref">
              {value}
            </Typography.Text>
            <Link
              to={MOCK_OPERATION_DETAIL}
              className="row-link"
              aria-label={`Ver detalle: ${value}`}
            >
              <span className="row-link__label">Ver detalle: {value}</span>
            </Link>
          </div>
        ),
      },
      amount: {
        title: 'Importe',
        dataIndex: 'amount',
        key: 'amount',
        width: 110,
        sorter: (a, b) => a.amount - b.amount,
        render: (value: number) => formatMoney(value),
      },
      status: {
        title: 'Estado',
        dataIndex: 'status',
        key: 'status',
        width: 170,
        sorter: (a, b) => a.status.localeCompare(b.status),
        /* Los tres estados de la muestra (v1.18): la etiqueta y el icono salen
           de OPERATION_STATUS_LABELS, no de un texto fijo. */
        render: (value: Operation['status']) => {
          if (value === 'refunded') {
            return (
              <Tag color="warning" variant="outlined" icon={<UndoOutlined />} className="cell-tag">
                {OPERATION_STATUS_LABELS[value]}
              </Tag>
            )
          }
          if (value === 'pending') {
            return (
              <Tag
                variant="outlined"
                icon={<ClockCircleOutlined />}
                className="cell-tag"
              >
                {OPERATION_STATUS_LABELS[value]}
              </Tag>
            )
          }
          return (
            <Tag color="success" variant="outlined" icon={<CheckCircleFilled />} className="cell-tag">
              {OPERATION_STATUS_LABELS[value]}
            </Tag>
          )
        },
      },
      type: {
        title: 'Operación',
        dataIndex: 'type',
        key: 'type',
        width: 170,
        sorter: (a, b) => a.type.localeCompare(b.type),
        render: (value: string) => (
          <Tag variant="outlined" className="cell-tag">
            {value}
          </Tag>
        ),
      },
      method: {
        title: 'Método de pago',
        dataIndex: 'method',
        key: 'method',
        width: 200,
        sorter: (a, b) => a.method.localeCompare(b.method),
        /* Metodo real de cada operacion (v1.18); Apple Pay conserva su marca. */
        render: (value: Operation['method']) =>
          value === 'apple-pay' ? (
            <span className="apple-pay">
              <ApplePayMark />
              {METHOD_LABELS[value]}
            </span>
          ) : (
            METHOD_LABELS[value]
          ),
      },
      terminal: {
        title: 'Terminal',
        dataIndex: 'terminal',
        key: 'terminal',
        width: 170,
        sorter: (a, b) => a.terminal.localeCompare(b.terminal),
        render: (value: string) => (
          <Tag variant="outlined" className="cell-tag">
            {value}
          </Tag>
        ),
      },
      scoring: {
        title: 'Scoring',
        dataIndex: 'scoring',
        key: 'scoring',
        width: 110,
        sorter: (a, b) => a.scoring - b.scoring,
        render: (value: number) => (
          <span className="scoring">
            <span className="scoring__dot" />
            {value}%
          </span>
        ),
      },
    }
    return map
  }, [])

  const operations = useMemo(() => (link ? operationsFor(link) : []), [link])
  const filteredOperations = useMemo(
    () => filterRows(operations, OPERATION_FILTER_DEFS, filters),
    [operations, filters],
  )

  if (!link) {
    return (
      <main className="page">
        <Result
          status="404"
          title="Enlace no encontrado"
          subTitle={`No existe ningún enlace con el identificador ${linkId}.`}
          extra={
            <Button type="primary" onClick={() => navigate('/')}>
              Volver a PBL
            </Button>
          }
        />
      </main>
    )
  }

  const visibleOrder = columnOrder.filter((key) => visibleKeys.includes(key))

  const operationColumns: TableColumnsType<Operation> = [
    ...visibleOrder.map((key) => operationColumnMap[key]),
    {
      key: 'actions',
      width: OPERATION_ACTIONS_WIDTH,
      /* Fija a la derecha (payco#775), igual que la tabla principal. */
      fixed: 'right',
      render: () => (
        <Button type="text" size="small" icon={<MoreOutlined />} aria-label="Más acciones" />
      ),
    },
  ]

  /* Solo las columnas con filtro del diseno tienen chip (Operación no). */
  const visibleFilters = visibleOrder
    .filter((key) => OPERATION_FILTERS[key])
    .map((key) => OPERATION_FILTERS[key])

  const settingsColumns = columnOrder.map((key) => ({
    key,
    title: String(operationColumnMap[key].title),
  }))

  const detailLeft: DescriptionsProps['items'] = [
    { key: 'createdAt', label: 'Fecha de creación', children: formatDateTime(link.createdAt) },
    { key: 'name', label: 'Nombre', children: link.name },
    { key: 'status', label: 'Estado', children: <StatusTag status={link.status} /> },
    { key: 'amount', label: 'Importe del enlace', children: formatMoney(link.amount) },
    { key: 'total', label: 'Importe acumulado', children: formatMoney(0) },
    { key: 'uses', label: 'Usos', children: `${link.uses} / ${link.maxUses}` },
    { key: 'type', label: 'Tipo de pago', children: 'Importe abierto' },
    { key: 'expiryDate', label: 'Fecha de caducidad', children: formatDate(link.expiresAt) },
    { key: 'expiryTime', label: 'Hora de caducidad', children: formatTime(link.expiresAt) },
    { key: 'reference', label: 'Referencia', children: link.id },
  ]

  const detailRight: DescriptionsProps['items'] = [
    { key: 'returnUrl', label: 'URL de retorno', children: 'https://academiaidiomas.ejemplo.com/matricula/ok' },
    { key: 'notifyUrl', label: 'URL de notificación', children: 'https://academiaidiomas.ejemplo.com/webhooks/pct' },
    { key: 'message', label: 'Mensaje al pagador', children: 'Gracias por su matrícula' },
    { key: 'languages', label: 'Idiomas disponibles', children: 'Español, inglés, catalán' },
    { key: 'terminal', label: 'Terminal', children: 'TPRPAUT64059' },
    { key: 'minAmount', label: 'Importe mínimo', children: formatMoney(0) },
    { key: 'operationExpiry', label: 'Caducidad de la operación', children: '30 minutos' },
    { key: 'methods', label: 'Métodos de pago', children: 'Tarjeta, Apple Pay, Bizum' },
    { key: 'partial', label: 'Pagos parciales', children: 'Desactivados' },
    { key: 'receipt', label: 'Descarga de justificante', children: 'Activada' },
  ]

  return (
    <main className="page">
      <Breadcrumb
        items={[
          { title: <Link to="/" aria-label="Inicio"><HomeOutlined /></Link> },
          { title: <Link to="/">PBL</Link> },
          { title: link.id },
        ]}
      />

      <Typography.Title level={2} className="page__title detail-title">
        {link.name}
      </Typography.Title>

      <Space size={12} wrap className="detail-actions">
        {/* readOnly y no disabled (payco#750): el enlace no se puede borrar,
            pero el texto conserva el color normal y se puede copiar. */}
        <Input
          readOnly
          className="detail-url"
          value={link.url}
          suffix={<CopyButton url={link.url} />}
        />
        <Button icon={<PlusOutlined />}>Añadir parámetros de URL</Button>
        <Button icon={<QrcodeOutlined />}>Descargar código QR</Button>
        <Button icon={<MoreOutlined />} aria-label="Más acciones" />
      </Space>

      {/* Tarjetas del detalle como en Figma (payco#756): Card nativa de antd
          con el contenido de cada columna. El ⋯ de la cabecera deja el hueco
          para acciones de esa tarjeta (descargar informacion, etc.); como el
          resto de ⋯ del mockup, aun no tiene menu. */}
      <div className="detail-grid">
        <Card
          className="detail-card"
          title={
            <Space size={8}>
              <FileTextOutlined />
              Información del enlace
            </Space>
          }
          extra={
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              aria-label="Más acciones de Información del enlace"
            />
          }
        >
          <Descriptions layout="vertical" colon={false} column={2} items={detailLeft} />
        </Card>
        <Card
          className="detail-card"
          title={
            <Space size={8}>
              <FileTextOutlined />
              Resumen
            </Space>
          }
          extra={
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              aria-label="Más acciones de Resumen"
            />
          }
        >
          <Descriptions layout="vertical" colon={false} column={2} items={detailRight} />
        </Card>
      </div>

      {/* Operaciones vinculadas, tambien como tarjeta ancha (101:8277 en Figma,
          payco#756): cabecera con icono, titulo y ⋯; dentro, toolbar, tabla y
          pie. El contenido estaba fuera de card en la v1.10. */}
      <Card
        className="detail-card ops-card"
        title={
          <Space size={8}>
            <FileTextOutlined />
            Operaciones vinculadas
          </Space>
        }
        extra={
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            aria-label="Más acciones de Operaciones vinculadas"
          />
        }
      >
        <TableToolbar
          filters={
            <FilterBar defs={visibleFilters} applied={filters} onApply={handleApplyFilter} />
          }
          extra={
            <>
              <Button icon={<DownloadOutlined />}>Exportar</Button>
              <ColumnSettings
                columns={settingsColumns}
                visibleKeys={visibleKeys}
                density={density}
                onChangeOrder={setColumnOrder}
                onChangeVisible={handleChangeVisible}
                onChangeDensity={setDensity}
              />
            </>
          }
        />

        <Table<Operation>
          rowKey="id"
          columns={operationColumns}
          dataSource={filteredOperations}
          size={density}
          scroll={{ x: 1300 }}
          onRow={() => ({
            onClick: handleRowClick,
            style: { cursor: 'pointer' },
          })}
          pagination={false}
        />
        <div className="table-footer">
          <Typography.Text>Total {filteredOperations.length} items</Typography.Text>
        </div>
      </Card>
    </main>
  )
}
