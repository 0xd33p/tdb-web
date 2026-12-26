import type { Payload } from 'payload'

/** Smallest amount worth a bank transfer; a coupon cannot push the price below it. */
export const MIN_AMOUNT = 1000

export function discounted(price: number, type: 'percent' | 'amount', value: number): number | null {
  const amount = type === 'percent' ? Math.round((price * (100 - value)) / 100) : price - value
  return amount >= MIN_AMOUNT && amount < price ? amount : null
}

/** Null when the code is unknown, off, expired, used up, or does not fit this price. */
export async function applyCoupon(payload: Payload, raw: string, price: number) {
  const code = raw.trim().toUpperCase()
  if (!code || code.length > 40) return null
  const { docs } = await payload.find({
    collection: 'coupons',
    where: { code: { equals: code }, active: { equals: true } },
    limit: 1,
    depth: 0,
  })
  const coupon = docs[0]
  if (!coupon) return null
  if (coupon.expiresAt && Date.parse(coupon.expiresAt) < Date.now()) return null
  if (coupon.maxUses) {
    const used = await payload.count({
      collection: 'orders',
      where: { couponCode: { equals: code }, status: { equals: 'paid' } },
    })
    if (used.totalDocs >= coupon.maxUses) return null
  }
  const amount = discounted(price, coupon.type, coupon.value)
  return amount === null ? null : { code, amount }
}
