import type { ReactNode } from 'react'
import { PlusCircleOutlined } from '@ant-design/icons'
import { Button, Space } from 'antd'

/* Un chip por columna visible, en el orden de la tabla. El borde discontinuo
   es el estado «sin valor»; al fijar un filtro pasara a continuo. */
export interface FilterChip {
  key: string
  label: string
}

interface TableToolbarProps {
  chips: FilterChip[]
  extra?: ReactNode
}

export default function TableToolbar({ chips, extra }: TableToolbarProps) {
  return (
    <div className="table-toolbar">
      <Space size={8} wrap>
        {chips.map((chip) => (
          <Button
            key={chip.key}
            type="dashed"
            shape="round"
            size="small"
            icon={<PlusCircleOutlined />}
          >
            {chip.label}
          </Button>
        ))}
      </Space>
      <Space size={8} wrap>
        {extra}
      </Space>
    </div>
  )
}
