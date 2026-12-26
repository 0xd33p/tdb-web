import config from '@payload-config'
import { after, NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { applyTransfer } from '@/lib/orders/apply'
import { paymentConfig } from '@/lib/orders/config'
import { sendPaidEmail } from '@/lib/orders/notify'
import { parseTransfer, verifySignature } from '@/lib/orders/sepay'

/** Payments keep being recorded even while sales are closed. */
export async function POST(request: NextRequest) {
  const payload = await getPayload({ config })
  const settings = await paymentConfig(payload)
  const raw = await request.text()
  if (
    !settings ||
    raw.length > 20_000 ||
    !verifySignature(
      settings.webhookSecret,
      raw,
      request.headers.get('x-sepay-signature'),
      request.headers.get('x-sepay-timestamp'),
    )
  ) {
    payload.logger.warn('SePay webhook rejected: missing configuration or invalid signature')
    return NextResponse.json({ success: false }, { status: 401 })
  }

  const transfer = parseTransfer(raw)
  if (!transfer) return NextResponse.json({ success: false }, { status: 400 })
  if (transfer.incoming) {
    const { result, orderId } = await applyTransfer(payload, transfer, settings.accountNumber)
    payload.logger.info(`SePay transaction ${transfer.sepayId}: ${result}`)
    // After the response, so a slow mail service never delays or repeats the webhook.
    if (result === 'matched' && orderId) after(() => sendPaidEmail(payload, orderId))
  }
  return NextResponse.json({ success: true })
}
