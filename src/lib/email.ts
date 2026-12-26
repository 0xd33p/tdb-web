import nodemailer from 'nodemailer'
import type { EmailAdapter, SendEmailOptions } from 'payload'

import { decrypt } from './crypto'
import { sendViaResend } from './services'

/**
 * Thứ tự: SMTP_HOST (dev, Mailpit) → Resend (cấu hình trong CSDL) → chỉ ghi log.
 * Có SMTP_HOST thì không bao giờ gửi thư thật.
 */
export const emailAdapter: EmailAdapter = ({ payload }) => ({
  name: 'tdb',
  defaultFromAddress: 'no-reply@localhost',
  defaultFromName: 'thedeepbuild',
  sendEmail: async (message: SendEmailOptions) => {
    if (process.env.SMTP_HOST) {
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 1025),
      })
      return transport.sendMail(message)
    }
    const cfg = await payload.findGlobal({ slug: 'integrations' })
    const apiKey = decrypt(cfg.resendApiKey)
    if (!apiKey || !cfg.emailFrom) {
      payload.logger.warn(`Chưa cấu hình email, bỏ qua thư "${message.subject}"`)
      return
    }
    await sendViaResend(apiKey, {
      from: `${cfg.emailFromName || 'thedeepbuild'} <${cfg.emailFrom}>`,
      to: message.to as string | string[],
      subject: String(message.subject ?? ''),
      html: message.html ? String(message.html) : undefined,
      text: message.text ? String(message.text) : undefined,
    })
  },
})
