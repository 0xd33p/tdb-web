import nodemailer from 'nodemailer'
import type { EmailAdapter, SendEmailOptions } from 'payload'

import { decrypt } from './crypto'
import { sendViaResend } from './services'

/**
 * Order: SMTP_HOST (dev, Mailpit) → Resend (configured in the database) → log only.
 * With SMTP_HOST set, no real email is ever sent from here.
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
      payload.logger.warn(`Email is not configured, skipping "${message.subject}"`)
      return
    }
    await sendViaResend(apiKey, {
      from: `${cfg.emailFromName || 'thedeepbuild'} <${cfg.emailFrom}>`,
      to: message.to as string | string[],
      subject: String(message.subject ?? ''),
      html: message.html ? String(message.html) : undefined,
      text: message.text ? String(message.text) : undefined,
      headers: message.headers as Record<string, string> | undefined,
    })
    // Callers use a defined result to tell "sent" from "skipped".
    return true
  },
})
