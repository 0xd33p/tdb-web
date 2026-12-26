import type { Payload } from 'payload'

import { decrypt } from '@/lib/crypto'

export type PaymentConfig = {
  salesOpen: boolean
  bankCode: string
  accountNumber: string
  accountName: string
  webhookSecret: string
}

/** Server only. Null until the bank account and webhook key are filled in /admin. */
export async function paymentConfig(payload: Payload): Promise<PaymentConfig | null> {
  const s = await payload.findGlobal({ slug: 'integrations', depth: 0 })
  const bankCode = s.bankCode?.trim()
  const accountNumber = s.bankAccountNumber?.trim()
  const webhookSecret = decrypt(s.sepayWebhookSecret)
  if (!bankCode || !accountNumber || !webhookSecret) return null
  return {
    salesOpen: Boolean(s.salesOpen),
    bankCode,
    accountNumber,
    accountName: s.bankAccountName?.trim() ?? '',
    webhookSecret,
  }
}

export function qrImageUrl(config: PaymentConfig, amount: number, code: string): string {
  const url = new URL('https://qr.sepay.vn/img')
  url.search = new URLSearchParams({
    acc: config.accountNumber,
    bank: config.bankCode,
    amount: String(amount),
    des: code,
  }).toString()
  return url.toString()
}
