import { CheckCircleFilled, CopyOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import { useCopyFeedback } from '../lib/useCopyFeedback'

type Props = {
  url: string
}

/* Boton de copiar con el feedback en su propio tooltip (payco#751): al copiar,
   el tooltip pasa a «Copiado al portapapeles» con el check verde durante 2 s,
   en lugar de un aviso global arriba de la pantalla. Si falla, se avisa con un
   message.error (no hay otra forma de verlo). La logica vive en
   useCopyFeedback, compartida con la celda de la columna Enlace (payco#773). */
export default function CopyButton({ url }: Props) {
  const { copied, copy } = useCopyFeedback(url)

  return (
    <Tooltip
      /* Controlado solo mientras dura el aviso; el resto del tiempo lo gobierna
         el hover (open undefined). */
      open={copied ? true : undefined}
      title={
        copied ? (
          <span className="copy-done">
            <CheckCircleFilled /> Copiado al portapapeles
          </span>
        ) : (
          /* v1.21 (payco#784): patron unico «Click para ...» en los tooltips
             que explican una accion, como el de ordenar de antd. */
          'Click para copiar al portapapeles'
        )
      }
    >
      <Button
        type="text"
        size="small"
        icon={<CopyOutlined style={{ color: 'var(--pay-color-brand)' }} />}
        aria-label="Copiar al portapapeles"
        onClick={copy}
      />
    </Tooltip>
  )
}
