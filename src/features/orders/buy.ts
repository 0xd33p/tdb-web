'use server'

import config from '@payload-config'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { currentCustomer } from '@/features/auth'
import { applyCoupon } from '@/features/marketing'
import { findWorkflow } from '@/features/workflows'
import { paymentConfig } from './config'
import { orderFor } from './create'

/** Everything is re-read on the server: the form only says which workflow. */
export async function buy(slug: string, form: FormData) {
  const payload = await getPayload({ config })
  const workflow = await findWorkflow(slug, payload)
  if (!workflow) redirect('/workflows')
  const page = `/workflows/${workflow.slug}`
  const customer = await currentCustomer()
  if (!customer) redirect(`/tai-khoan?next=${encodeURIComponent(page)}`)
  const settings = await paymentConfig(payload)
  if (!settings?.salesOpen || workflow.price <= 0 || !workflow.fileKey) redirect(page)

  const raw = String(form.get('coupon') ?? '').trim()
  const coupon = raw ? await applyCoupon(payload, raw, workflow.price) : null
  if (raw && !coupon) redirect(`${page}?ma=loi`)

  const order = await orderFor(payload, customer, workflow, coupon)
  redirect(`/don-hang/${order.code}`)
}
