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

export interface Operation {
  id: string
  date: string
  reference: string
  amount: number
  status: 'completed'
  type: string
  method: 'apple-pay'
  terminal: string
  scoring: number
}
