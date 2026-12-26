import type { Payload } from 'payload'

import type { Customer, Workflow } from '@/payload-types'

import { newOrderCode } from './code'

export async function paidOrder(payload: Payload, customerId: number, workflowId: number) {
  const { docs } = await payload.find({
    collection: 'orders',
    where: {
      customer: { equals: customerId },
      workflow: { equals: workflowId },
      status: { equals: 'paid' },
    },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/**
 * Returns the order to show for this purchase: the one already paid, an open one at the same
 * price, or a new one. Repeated clicks therefore do not pile up orders.
 */
export async function orderFor(
  payload: Payload,
  customer: Customer,
  workflow: Workflow,
  coupon?: { code: string; amount: number } | null,
) {
  const amount = coupon?.amount ?? workflow.price
  const paid = await paidOrder(payload, customer.id, workflow.id)
  if (paid) return paid

  const open = await payload.find({
    collection: 'orders',
    where: {
      customer: { equals: customer.id },
      workflow: { equals: workflow.id },
      status: { equals: 'pending' },
      amount: { equals: amount },
      couponCode: coupon ? { equals: coupon.code } : { exists: false },
    },
    limit: 1,
    depth: 0,
  })
  if (open.docs[0]) return open.docs[0]

  return payload.create({
    collection: 'orders',
    data: {
      // The unique index rejects the rare collision; the buyer simply clicks again.
      code: newOrderCode(),
      status: 'pending',
      amount,
      couponCode: coupon?.code,
      customer: customer.id,
      customerEmail: customer.email,
      workflow: workflow.id,
      workflowTitle: workflow.title,
    },
  })
}
