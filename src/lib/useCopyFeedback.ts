import { App } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { copyToClipboard } from './clipboard'

/* Feedback comun de copiado (payco#751, payco#773): copia `text` y deja
   `copied` en true durante 2 s para que el consumidor pinte el aviso en su
   propio tooltip. Si el portapapeles falla, se avisa con un message.error
   (no hay otra forma de verlo). */
export function useCopyFeedback(text: string) {
  const { message } = App.useApp()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const ok = await copyToClipboard(text)
    clearTimeout(timer.current)
    if (!ok) {
      message.error({ content: 'No se pudo copiar al portapapeles', key: 'copy-link' })
      return
    }
    setCopied(true)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return { copied, copy }
}
