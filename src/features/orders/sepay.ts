import { createHmac, timingSafeEqual } from 'crypto'

/**
 * SePay HMAC scheme: `X-SePay-Signature: sha256=<hex>` over `<X-SePay-Timestamp>.<raw body>`.
 * The window is wide so SePay's retries of one delivery still pass; replaying a request does
 * nothing because a transaction id is only ever recorded once.
 */
const MAX_AGE_SECONDS = 6 * 60 * 60

export function verifySignature(
  secret: string,
  rawBody: string,
  signature: string | null,
  timestamp: string | null,
): boolean {
  if (!secret || !signature || !timestamp || !/^\d+$/.test(timestamp)) return false
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > MAX_AGE_SECONDS) return false
  const expected = Buffer.from(
    `sha256=${createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')}`,
  )
  const given = Buffer.from(signature)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export type Transfer = {
  sepayId: string
  incoming: boolean
  amount: number
  content: string
  code: string
  gateway: string
  accountNumber: string
  referenceCode: string
}

export function parseTransfer(rawBody: string): Transfer | null {
  let body: Record<string, unknown>
  try {
    body = JSON.parse(rawBody) as Record<string, unknown>
  } catch {
    return null
  }
  const text = (value: unknown) =>
    typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  const sepayId = text(body?.id)
  const amount = Number(body?.transferAmount)
  if (!sepayId || !Number.isFinite(amount)) return null
  return {
    sepayId,
    incoming: body.transferType === 'in',
    amount,
    content: text(body.content),
    code: text(body.code),
    gateway: text(body.gateway),
    accountNumber: text(body.accountNumber),
    referenceCode: text(body.referenceCode),
  }
}
