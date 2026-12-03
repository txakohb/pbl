import { CheckCircleFilled } from '@ant-design/icons'
import { Tooltip } from 'antd'
import { useCopyFeedback } from '../lib/useCopyFeedback'

type Props = {
  url: string
}

/* Celda de la columna Enlace (payco#773): el hover muestra la URL completa y
   el clic la copia al portapapeles con el mismo feedback que el icono de
   copiar (check verde y «Copiado al portapapeles» durante 2 s). Es un boton,
   asi que la guarda de la fila (lib/rowClick) no navega al detalle. */
export default function CopyableUrl({ url }: Props) {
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
          url
        )
      }
    >
      <button
        type="button"
        className="cell-url"
        onClick={copy}
        aria-label="Copiar enlace al portapapeles"
      >
        {url}
      </button>
    </Tooltip>
  )
}
