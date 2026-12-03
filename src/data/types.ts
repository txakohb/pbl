/* Estados de un enlace de pago (payco#752). «Pendiente» y «Pagado» no son
   estados del enlace sino de sus operaciones: un enlace de un solo uso ya
   pagado queda «exhausted» (Agotado). */
export type LinkStatus = 'active' | 'exhausted' | 'expired' | 'disabled'

export interface PayLink {
  id: string
  name: string
  createdAt: string
  expiresAt: string
  status: LinkStatus
  amount: number
  uses: number
  maxUses: number
  url: string
}

/* Estados de una operacion (v1.18): la muestra los reparte para que el filtro
   de Estado del diseno de Figma (payco#780) tenga los tres valores. */
export type OperationStatus = 'completed' | 'refunded' | 'pending'

/* Metodos de pago del filtro «Metodo de pago» (payco#780): los seis del
   desplegable del diseno. «Tarjeta» lleva ademas refinamiento por tipo y BIN. */
export type PaymentMethod = 'card' | 'bizum' | 'paypal' | 'apple-pay' | 'google-pay' | 'multibanco'

export type CardType = 'debit' | 'credit'

export interface Operation {
  id: string
  date: string
  reference: string
  amount: number
  status: OperationStatus
  type: string
  method: PaymentMethod
  /* Solo en las operaciones con tarjeta: refinamiento del filtro de metodo. */
  cardType?: CardType
  bin?: string
  terminal: string
  scoring: number
}
