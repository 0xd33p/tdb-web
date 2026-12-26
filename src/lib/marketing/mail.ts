import type { Payload } from 'payload'

import { publicOrigin } from '../auth/urls'
import { seal } from '../auth/token'

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** Plain text from /admin to safe HTML: paragraphs, line breaks and https links. */
export const textToHtml = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map(
      (block) =>
        `<p>${escape(block.trim())
          .replace(/https:\/\/[^\s<]+[^\s<.,;:)]/g, (url) => `<a href="${url}">${url}</a>`)
          .replace(/\n/g, '<br>')}</p>`,
    )
    .join('')

export async function siteOrigin(payload: Payload): Promise<string> {
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  return publicOrigin(site.siteUrl || 'http://localhost:3000', site.siteUrl)
}

const YEAR = 60 * 60 * 24 * 365

/** Returns false when email is not configured or the send failed. */
export async function sendMail(
  payload: Payload,
  to: string,
  subject: string,
  text: string,
  headers?: Record<string, string>,
): Promise<boolean> {
  try {
    const sent = await payload.sendEmail({ to, subject, text, html: textToHtml(text), headers })
    return sent !== undefined
  } catch (error) {
    payload.logger.error({ err: error, msg: `Email "${subject}" failed` })
    return false
  }
}

/** Marketing email: always with a visible unsubscribe link and the one-click header. */
export async function sendToSubscriber(
  payload: Payload,
  subscriber: { id: number; email: string },
  subject: string,
  text: string,
): Promise<boolean> {
  const origin = await siteOrigin(payload)
  const token = seal('unsubscribe', subscriber.id, 10 * YEAR)
  return sendMail(
    payload,
    subscriber.email,
    subject,
    `${text}\n\nHuỷ nhận thư: ${origin}/email/huy?t=${token}`,
    {
      'List-Unsubscribe': `<${origin}/api/unsubscribe?t=${token}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  )
}
