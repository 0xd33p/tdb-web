import type { Payload } from 'payload'

import { seal, unseal } from '../auth/token'
import { sendMail, sendToSubscriber, siteOrigin } from './mail'

const WEEK = 60 * 60 * 24 * 7
/** Limits on confirmation mail, so the public form cannot be used to flood an inbox. */
const RESEND_AFTER_MS = 10 * 60 * 1000
const PER_HOUR = 30

export async function sendConfirmation(payload: Payload, email: string): Promise<void> {
  const { docs } = await payload.find({
    collection: 'subscribers',
    where: { email: { equals: email } },
    limit: 1,
  })
  const subscriber = docs[0]
  if (!subscriber || subscriber.status === 'active') return
  const last = Date.parse(subscriber.confirmationSentAt ?? '') || 0
  if (Date.now() - last < RESEND_AFTER_MS) return
  const recent = await payload.count({
    collection: 'subscribers',
    where: { confirmationSentAt: { greater_than: new Date(Date.now() - 3_600_000).toISOString() } },
  })
  if (recent.totalDocs >= PER_HOUR) {
    payload.logger.warn('Confirmation email limit reached, skipping')
    return
  }
  await payload.update({
    collection: 'subscribers',
    id: subscriber.id,
    data: { confirmationSentAt: new Date().toISOString() },
  })
  const origin = await siteOrigin(payload)
  await sendMail(
    payload,
    subscriber.email,
    'Xác nhận đăng ký nhận tin',
    `Bạn (hoặc ai đó) vừa đăng ký nhận tin bằng địa chỉ này.\n\nBấm để xác nhận: ${origin}/email/xac-nhan?t=${seal('confirm', subscriber.id, WEEK)}\n\nNếu không phải bạn, hãy bỏ qua thư này.`,
  )
}

async function byToken(payload: Payload, purpose: string, token: string) {
  const id = unseal<number>(purpose, token)
  if (!id) return null
  return payload.findByID({ collection: 'subscribers', id, disableErrors: true })
}

/** Confirms once: the welcome email with the gift is not repeated on a second click. */
export async function confirm(payload: Payload, token: string): Promise<boolean> {
  const subscriber = await byToken(payload, 'confirm', token)
  if (!subscriber) return false
  if (subscriber.status === 'active') return true
  await payload.update({
    collection: 'subscribers',
    id: subscriber.id,
    data: { status: 'active', confirmedAt: subscriber.confirmedAt ?? new Date().toISOString() },
  })
  const gift = await payload.findGlobal({ slug: 'marketing' })
  if (gift.giftUrl) {
    await sendToSubscriber(
      payload,
      subscriber,
      `Quà của bạn: ${gift.giftTitle || 'tài liệu tặng'}`,
      `Cảm ơn bạn đã đăng ký.\n\nNhận quà tại: ${gift.giftUrl}`,
    )
  }
  return true
}

export async function unsubscribe(payload: Payload, token: string): Promise<boolean> {
  const subscriber = await byToken(payload, 'unsubscribe', token)
  if (!subscriber) return false
  await payload.update({
    collection: 'subscribers',
    id: subscriber.id,
    data: { status: 'unsubscribed' },
  })
  return true
}
