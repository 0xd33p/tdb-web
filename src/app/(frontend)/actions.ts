'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { subscribe } from '@/lib/subscribe'

export type SubscribeState = { ok: boolean; message: string } | null

const done = { ok: true, message: 'Đã ghi nhận. Cảm ơn bạn!' }

export async function subscribeAction(
  _previous: SubscribeState,
  form: FormData,
): Promise<SubscribeState> {
  // Honeypot: people never see this field, many bots fill it.
  if (form.get('website')) return done
  const payload = await getPayload({ config })
  const valid = await subscribe(payload, String(form.get('email') ?? ''))
  return valid ? done : { ok: false, message: 'Email chưa đúng định dạng.' }
}
