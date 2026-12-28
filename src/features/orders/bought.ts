import config from '@payload-config'
import { getPayload } from 'payload'

import { currentCustomer } from '@/features/auth'
import { paidOrder } from './create'

/** True when the signed-in customer has a paid order for this workflow. */
export async function hasBought(workflowId: number): Promise<boolean> {
  const customer = await currentCustomer()
  if (!customer) return false
  return Boolean(await paidOrder(await getPayload({ config }), customer.id, workflowId))
}
