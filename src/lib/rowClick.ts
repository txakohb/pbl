import type { MouseEvent as ReactMouseEvent } from 'react'

/* Guarda comun de las filas clicables (prop oficial onRow de antd). No navega
   si el clic nace en un control interactivo (enlaces, botones, campos, items de
   menu) ni si el usuario esta seleccionando texto arrastrando. La usan la
   tabla principal y la de operaciones vinculadas del detalle para que ambas se
   comporten igual. */
export function rowClickNavigates(event: ReactMouseEvent<HTMLElement>): boolean {
  const target = event.target as HTMLElement
  if (target.closest('a, button, input, select, textarea, [role="menuitem"]')) return false
  if (window.getSelection()?.toString()) return false
  return true
}
