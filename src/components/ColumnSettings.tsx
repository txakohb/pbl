import type { DragEndEvent } from '@dnd-kit/core'
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { HolderOutlined, SettingOutlined } from '@ant-design/icons'
import { Button, Checkbox, Divider, Popover, Segmented, Typography } from 'antd'
import { useMemo } from 'react'

/* Densidad de tabla: los valores del prop nativo `size` de antd. */
export type TableDensity = 'small' | 'medium' | 'large'

export interface ColumnSetting {
  key: string
  title: string
}

interface ColumnSettingsProps {
  columns: ColumnSetting[]
  visibleKeys: string[]
  density: TableDensity
  onChangeOrder: (keys: string[]) => void
  onChangeVisible: (keys: string[]) => void
  onChangeDensity: (density: TableDensity) => void
}

interface SortableRowProps {
  item: ColumnSetting
  checked: boolean
  disabled: boolean
  onToggle: (key: string, checked: boolean) => void
}

/* Fila arrastrable: el patron del demo oficial de antd (drag-column-sorting),
   en vertical porque el panel es una lista. */
function SortableRow({ item, checked, disabled, onToggle }: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.key })
  return (
    <div
      ref={setNodeRef}
      className={isDragging ? 'column-settings__row column-settings__row--dragging' : 'column-settings__row'}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <Button
        type="text"
        size="small"
        className="column-settings__handle"
        icon={<HolderOutlined />}
        aria-label={`Reordenar columna ${item.title}`}
        {...attributes}
        {...listeners}
      />
      <Checkbox checked={checked} disabled={disabled} onChange={(event) => onToggle(item.key, event.target.checked)}>
        {item.title}
      </Checkbox>
    </div>
  )
}

/* Rueda dentada de la tabla: columnas (checkbox + drag) y densidad, todo con
   componentes de antd; el arrastre usa @dnd-kit como el demo oficial. */
export default function ColumnSettings({
  columns,
  visibleKeys,
  density,
  onChangeOrder,
  onChangeVisible,
  onChangeDensity,
}: ColumnSettingsProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))
  const keys = useMemo(() => columns.map((column) => column.key), [columns])

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = keys.indexOf(String(active.id))
    const to = keys.indexOf(String(over.id))
    if (from < 0 || to < 0) return
    onChangeOrder(arrayMove(keys, from, to))
  }

  const handleToggle = (key: string, checked: boolean) => {
    if (checked) {
      onChangeVisible([...visibleKeys, key])
    } else {
      onChangeVisible(visibleKeys.filter((visibleKey) => visibleKey !== key))
    }
  }

  const content = (
    <div className="column-settings">
      <Typography.Text type="secondary">Columnas</Typography.Text>
      <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
        <SortableContext items={keys} strategy={verticalListSortingStrategy}>
          {columns.map((item) => (
            <SortableRow
              key={item.key}
              item={item}
              checked={visibleKeys.includes(item.key)}
              disabled={visibleKeys.length === 1 && visibleKeys.includes(item.key)}
              onToggle={handleToggle}
            />
          ))}
        </SortableContext>
      </DndContext>
      <Divider size="small" />
      <Typography.Text type="secondary">Densidad</Typography.Text>
      <Segmented
        block
        size="small"
        value={density}
        onChange={(value) => onChangeDensity(value as TableDensity)}
        options={[
          { label: 'Compacta', value: 'small' },
          { label: 'Normal', value: 'medium' },
          { label: 'Amplia', value: 'large' },
        ]}
      />
    </div>
  )

  return (
    <Popover trigger="click" placement="bottomRight" arrow={false} content={content}>
      <Button icon={<SettingOutlined />} aria-label="Configurar columnas" />
    </Popover>
  )
}
