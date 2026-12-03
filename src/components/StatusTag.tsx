import {
  CheckCircleFilled,
  ClockCircleFilled,
  MinusCircleFilled,
  QuestionCircleOutlined,
  StopFilled,
} from '@ant-design/icons'
import { Tag } from 'antd'
import type { ReactNode } from 'react'
import { STATUS_LABELS } from '../data/sampleData'
import type { LinkStatus } from '../data/types'

/* Estado -> color e icono (payco#752, ampliado en la v1.9). Iconos de la misma
   familia: todos Filled, como el de Activo. Antd no tiene calendario tachado;
   «Caducado» lleva el reloj y «Desactivado» el circulo con barra (StopFilled).
   Los colores son los semanticos del DS: success, warning, error y default
   (gris), uno por estado. */
const STATUS_TAGS: Record<LinkStatus, { color: string; icon: ReactNode }> = {
  active: { color: 'success', icon: <CheckCircleFilled /> },
  exhausted: { color: 'warning', icon: <MinusCircleFilled /> },
  expired: { color: 'error', icon: <ClockCircleFilled /> },
  disabled: { color: 'default', icon: <StopFilled /> },
}

type Props = {
  status: LinkStatus
  className?: string
}

/* Tag de estado compartido por la tabla principal y el detalle para que no
   puedan divergir (regla de familia del PO, 2026-12-02). */
export default function StatusTag({ status, className }: Props) {
  const label = STATUS_LABELS[status] ?? String(status)
  const { color, icon } = STATUS_TAGS[status] ?? {
    color: 'default',
    icon: <QuestionCircleOutlined />,
  }

  return (
    <Tag color={color} variant="outlined" icon={icon} className={className}>
      {label}
    </Tag>
  )
}
