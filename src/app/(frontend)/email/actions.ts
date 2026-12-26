'use server'

import config from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { confirm, unsubscribe } from '@/lib/marketing/subscribers'

// A button press, not a page view: mail scanners open links and must not change anything.
export async function confirmAction(token: string) {
  const ok = await confirm(await getPayload({ config }), token)
  redirect(`/email/xac-nhan?kq=${ok ? 'ok' : 'loi'}`)
}

export async function unsubscribeAction(token: string) {
  const ok = await unsubscribe(await getPayload({ config }), token)
  redirect(`/email/huy?kq=${ok ? 'ok' : 'loi'}`)
}
