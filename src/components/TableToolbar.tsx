import type { ReactNode } from 'react'
import { Space } from 'antd'

interface TableToolbarProps {
  /* Chips y popovers de filtro (components/FilterBar), uno por columna visible. */
  filters?: ReactNode
  extra?: ReactNode
}

export default function TableToolbar({ filters, extra }: TableToolbarProps) {
  return (
    <div className="table-toolbar">
      <div className="table-toolbar__filters">{filters}</div>
      <Space size={8} wrap>
        {extra}
      </Space>
    </div>
  )
}
