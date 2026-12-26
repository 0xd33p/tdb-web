import type { Payload, PayloadRequest } from 'payload'

import type { Transaction } from '@/payload-types'

import { findOrderCode } from './code'
import type { Transfer } from './sepay'

const digits = (value: string) => value.replace(/\D/g, '')

export type Applied = { result: Transaction['result'] | 'duplicate'; orderId?: number }

async function record(
  payload: Payload,
  req: Partial<PayloadRequest>,
  transfer: Transfer,
  accountNumber: string,
): Promise<Applied> {
  const code = findOrderCode(transfer.code) ?? findOrderCode(transfer.content)
  const order = code
    ? (await payload.find({ collection: 'orders', where: { code: { equals: code } }, limit: 1, depth: 0, req }))
        .docs[0]
    : undefined

  let result: Transaction['result']
  if (transfer.accountNumber && digits(transfer.accountNumber) !== digits(accountNumber)) {
    result = 'wrong-account'
  } else if (!order) result = 'no-order'
  else if (order.status === 'paid') result = 'extra-payment'
  else if (order.status === 'cancelled') result = 'cancelled-order'
  else if (transfer.amount !== order.amount) result = 'amount-mismatch'
  else result = 'matched'

  await payload.create({
    collection: 'transactions',
    data: {
      sepayId: transfer.sepayId,
      amount: transfer.amount,
      content: transfer.content,
      gateway: transfer.gateway,
      accountNumber: transfer.accountNumber,
      referenceCode: transfer.referenceCode,
      result,
      order: order?.id,
    },
    req,
  })

  // A wrong account is not evidence about the order, and a paid order stays paid.
  if (order && result !== 'wrong-account' && result !== 'extra-payment') {
    await payload.update({
      collection: 'orders',
      id: order.id,
      data: { status: result === 'matched' ? 'paid' : 'review' },
      req,
    })
  }
  return { result, orderId: order?.id }
}

const seen = async (payload: Payload, sepayId: string) =>
  (await payload.count({ collection: 'transactions', where: { sepayId: { equals: sepayId } } }))
    .totalDocs > 0

/**
 * Records one incoming transfer and updates its order, both or neither. A redelivery returns
 * 'duplicate' and changes nothing.
 */
export async function applyTransfer(
  payload: Payload,
  transfer: Transfer,
  accountNumber: string,
): Promise<Applied> {
  if (await seen(payload, transfer.sepayId)) return { result: 'duplicate' }

  const transactionID = (await payload.db.beginTransaction()) ?? undefined
  try {
    const result = await record(payload, { transactionID }, transfer, accountNumber)
    if (transactionID) await payload.db.commitTransaction(transactionID)
    return result
  } catch (error) {
    if (transactionID) await payload.db.rollbackTransaction(transactionID)
    // Two deliveries at once: the unique index let only one of them through.
    if (await seen(payload, transfer.sepayId)) return { result: 'duplicate' }
    throw error
  }
}
