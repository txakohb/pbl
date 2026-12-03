import { DownloadOutlined, MoreOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Dropdown, Table, Typography } from 'antd'
import type { MenuProps, TableColumnsType } from 'antd'
import { useMemo, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ColumnSettings from '../components/ColumnSettings'
import CopyButton from '../components/CopyButton'
import CopyableUrl from '../components/CopyableUrl'
import StatusTag from '../components/StatusTag'
import type { ColumnSetting, TableDensity } from '../components/ColumnSettings'
import FilterBar from '../components/FilterBar'
import TableToolbar from '../components/TableToolbar'
import { payLinks, STATUS_LABELS } from '../data/sampleData'
import type { PayLink } from '../data/types'
import { copyToClipboard } from '../lib/clipboard'
import { filterRows } from '../lib/filters'
import type { FilterDef, FilterValue } from '../lib/filters'
import { formatDateTime, formatMoney } from '../lib/format'
import { rowClickNavigates } from '../lib/rowClick'

const STATUS_ORDER: Record<PayLink['status'], number> = {
  active: 0,
  exhausted: 1,
  expired: 2,
  disabled: 3,
}

/* Columnas de datos con el orden de la v1. La de acciones no entra en la rueda
   dentada: va siempre al final. */
const DATA_COLUMNS: ColumnSetting[] = [
  { key: 'createdAt', title: 'Fecha de creación' },
  { key: 'expiresAt', title: 'Fecha de expiración' },
  { key: 'name', title: 'Nombre' },
  { key: 'status', title: 'Estado' },
  { key: 'amount', title: 'Importe' },
  { key: 'uses', title: 'Usos' },
  { key: 'url', title: 'Enlace' },
]

/* La columna de acciones solo lleva el menu «...» desde la v1.17 (payco#779);
   el icono de copiar vive en la celda de la columna Enlace. */
const ACTIONS_WIDTH = 56

/* Filtros de la tabla principal (v1.18, payco#780): uno por columna de datos,
   con el tipo del diseno de Figma (fecha, buscador, lista, importe). */
const LINK_FILTERS: Record<string, FilterDef<PayLink>> = {
  createdAt: {
    key: 'createdAt',
    label: 'Fecha de creación',
    title: 'Filtrar por fecha de creación',
    kind: 'date',
    field: (link) => link.createdAt,
  },
  expiresAt: {
    key: 'expiresAt',
    label: 'Fecha de expiración',
    title: 'Filtrar por fecha de expiración',
    kind: 'date',
    field: (link) => link.expiresAt,
  },
  name: {
    key: 'name',
    label: 'Nombre',
    title: 'Filtrar por nombre',
    kind: 'search',
    field: (link) => link.name,
  },
  status: {
    key: 'status',
    label: 'Estado',
    title: 'Filtrar por estado',
    kind: 'multi',
    options: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
    field: (link) => link.status,
  },
  amount: {
    key: 'amount',
    label: 'Importe',
    title: 'Filtrar por importe',
    kind: 'amount',
    field: (link) => link.amount,
  },
  uses: {
    key: 'uses',
    label: 'Usos',
    title: 'Filtrar por usos',
    kind: 'amount',
    /* Usos es un contador, no dinero: ni € ni decimales en el chip (payco#780). */
    plain: true,
    field: (link) => link.uses,
  },
  url: {
    key: 'url',
    label: 'Enlace',
    title: 'Filtrar por enlace',
    kind: 'search',
    field: (link) => link.url,
  },
}

const LINK_FILTER_DEFS = Object.values(LINK_FILTERS)

export default function LinksPage() {
  const navigate = useNavigate()
  const { message } = App.useApp()

  const [columnOrder, setColumnOrder] = useState<string[]>(DATA_COLUMNS.map((column) => column.key))
  const [visibleKeys, setVisibleKeys] = useState<string[]>(DATA_COLUMNS.map((column) => column.key))
  const [density, setDensity] = useState<TableDensity>('medium')
  /* Filtros aplicados por columna y pagina actual (v1.18): al aplicar un
     filtro se vuelve a la primera pagina (payco#780). */
  const [filters, setFilters] = useState<Record<string, FilterValue>>({})
  const [page, setPage] = useState(1)

  const handleApplyFilter = (key: string, value: FilterValue | null) => {
    setFilters((current) => {
      const next = { ...current }
      if (value) next[key] = value
      else delete next[key]
      return next
    })
    setPage(1)
  }

  /* Al ocultar una columna, su filtro deja de aplicar; si no, se quedaria
     activo sin chip visible. */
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
    setPage(1)
  }

  const filteredLinks = useMemo(
    () => filterRows(payLinks, LINK_FILTER_DEFS, filters),
    [filters],
  )

  const handleCopy = async (url: string) => {
    const copied = await copyToClipboard(url)
    if (copied) {
      message.success({ content: 'Copiado al portapapeles', key: 'copy-link' })
    } else {
      message.error({ content: 'No se pudo copiar al portapapeles', key: 'copy-link' })
    }
  }

  /* Fila clicable con el prop oficial onRow (antd no trae nada mas). La guarda
     comun (lib/rowClick) deja que los controles de la fila conserven su propio
     click y evita navegar al arrastrar para seleccionar texto. */
  const handleRowClick = (link: PayLink, event: ReactMouseEvent<HTMLElement>) => {
    if (!rowClickNavigates(event)) return
    navigate(`/links/${link.id}`)
  }

  const rowMenu: MenuProps['items'] = [
    { key: 'open', label: 'Ver detalle' },
    { key: 'copy', label: 'Copiar enlace' },
    { type: 'divider' },
    { key: 'deactivate', label: 'Desactivar', danger: true },
  ]

  const columnMap = useMemo(() => {
    const map: Record<string, TableColumnsType<PayLink>[number]> = {
      createdAt: {
        title: 'Fecha de creación',
        dataIndex: 'createdAt',
        key: 'createdAt',
        width: 180,
        sorter: (a, b) => a.createdAt.localeCompare(b.createdAt),
        render: (value: string) => formatDateTime(value),
      },
      expiresAt: {
        title: 'Fecha de expiración',
        dataIndex: 'expiresAt',
        key: 'expiresAt',
        width: 180,
        sorter: (a, b) => a.expiresAt.localeCompare(b.expiresAt),
        render: (value: string) => formatDateTime(value),
      },
      name: {
        title: 'Nombre',
        dataIndex: 'name',
        key: 'name',
        width: 300,
        /* Sin enlace visible desde v1.6 (payco#750): la fila entera ya navega
           con onRow y en el diseno el nombre va en strong. La ruta de teclado
           es el enlace «Ver detalle» oculto que aparece al recibir foco
           (payco#751): invisible con raton, enfocable y anunciado como enlace. */
        render: (_, link) => (
          <div className="cell-with-link">
            <Typography.Text strong ellipsis={{ tooltip: link.name }}>
              {link.name}
            </Typography.Text>
            <Link
              to={`/links/${link.id}`}
              className="row-link"
              aria-label={`Ver detalle: ${link.name}`}
            >
              <span className="row-link__label">Ver detalle: {link.name}</span>
            </Link>
          </div>
        ),
      },
      status: {
        title: 'Estado',
        dataIndex: 'status',
        key: 'status',
        width: 170,
        sorter: (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
        /* Tag a todo el ancho de la columna con el texto centrado (payco#750).
           Un unico StatusTag da etiqueta e icono a todos los estados
           (payco#752), igual que en el detalle. */
        render: (status: PayLink['status']) => <StatusTag status={status} className="cell-tag" />,
      },
      amount: {
        title: 'Importe',
        dataIndex: 'amount',
        key: 'amount',
        width: 120,
        sorter: (a, b) => a.amount - b.amount,
        render: (value: number) => formatMoney(value),
      },
      uses: {
        title: 'Usos',
        key: 'uses',
        width: 100,
        sorter: (a, b) => a.uses - b.uses,
        render: (_, link) => `${link.uses} / ${link.maxUses}`,
      },
      url: {
        title: 'Enlace',
        dataIndex: 'url',
        key: 'url',
        /* Hover con la URL completa; el clic copia al portapapeles con el
           mismo feedback que el icono (payco#773). El icono de copiar va a la
           derecha del enlace y dentro de la misma celda (payco#779): el texto
           se trunca con elipsis y el icono nunca se corta. */
        render: (url: string) => (
          <div className="cell-url-group">
            <CopyableUrl url={url} />
            <CopyButton url={url} />
          </div>
        ),
      },
    }
    return map
  }, [navigate])

  const visibleOrder = columnOrder.filter((key) => visibleKeys.includes(key))

  const columns: TableColumnsType<PayLink> = [
    ...visibleOrder.map((key) => columnMap[key]),
    {
      key: 'actions',
      width: ACTIONS_WIDTH,
      /* Fija a la derecha (payco#775): con scroll.x la tabla desborda en
         pantallas menores y la columna no debe quedar oculta. */
      fixed: 'right',
      render: (_, link) => (
        <Dropdown
          menu={{
            items: rowMenu,
            onClick: ({ key }) => {
              if (key === 'open') navigate(`/links/${link.id}`)
              if (key === 'copy') handleCopy(link.url)
            },
          }}
        >
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            aria-label="Más acciones"
          />
        </Dropdown>
      ),
    },
  ]

  const visibleFilters = visibleOrder.map((key) => LINK_FILTERS[key])

  const settingsColumns = columnOrder.map((key) => ({
    key,
    title: String(columnMap[key].title),
  }))

  return (
    <main className="page">
      <div className="page__header">
        <Typography.Title level={2} className="page__title">
          PBL
        </Typography.Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/crear')}
        >
          Crear nuevo enlace
        </Button>
      </div>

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

      <Table<PayLink>
        rowKey="id"
        columns={columns}
        dataSource={filteredLinks}
        size={density}
        scroll={{ x: 1300 }}
        onRow={(link) => ({
          onClick: (event) => handleRowClick(link, event),
          style: { cursor: 'pointer' },
        })}
        pagination={{
          /* defaultPageSize y no pageSize (payco#751): con el prop pageSize,
             antd resincroniza el estado interno en cada render y el selector
             volvia a 20. Ver antd/es/table/hooks/usePagination.js. */
          defaultPageSize: 20,
          current: page,
          onChange: (next) => setPage(next),
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `Total ${total} items`,
        }}
      />
    </main>
  )
}
