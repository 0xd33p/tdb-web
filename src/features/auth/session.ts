import config from '@payload-config'
import { cookies } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import { seal, unseal } from '@/lib/token'

export const SESSION_COOKIE = 'tdb_customer'
export const SESSION_SECONDS = 60 * 60 * 24 * 30

export const sessionValue = (customerId: number) => seal('session', customerId, SESSION_SECONDS)

export const cookieOptions = (origin: string, maxAge: number) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: origin.startsWith('https://'),
  path: '/',
  maxAge,
})

/** The signed-in customer, or null. Blocking or deleting the row ends the session. */
export const currentCustomer = cache(async () => {
  const id = unseal<number>('session', (await cookies()).get(SESSION_COOKIE)?.value)
  if (!id) return null
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'customers',
    where: { id: { equals: id }, blocked: { not_equals: true } },
    limit: 1,
    depth: 0,
  })
  return found.docs[0] ?? null
})
