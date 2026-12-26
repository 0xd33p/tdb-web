'use server'

import config from '@payload-config'
import { after } from 'next/server'
import { getPayload } from 'payload'

import { sendConfirmation } from '@/lib/marketing/subscribers'
import { subscribe } from '@/lib/subscribe'

export type SubscribeState = { ok: boolean; message: string } | null

const done = { ok: true, message: 'Đã ghi nhận. Hãy mở email để xác nhận.' }

export async function subscribeAction(
  _previous: SubscribeState,
  form: FormData,
): Promise<SubscribeState> {
  // Honeypot: people never see this field, many bots fill it.
  if (form.get('website')) return done
  const payload = await getPayload({ config })
  const email = String(form.get('email') ?? '').trim().toLowerCase()
  const valid = await subscribe(payload, email, form.get('list') === 'course')
  // After the response: sending must not slow the form or reveal whether the address is known.
  if (valid) after(() => sendConfirmation(payload, email))
  return valid ? done : { ok: false, message: 'Email chưa đúng định dạng.' }
}
