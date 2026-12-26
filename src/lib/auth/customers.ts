import type { Payload } from 'payload'

import type { GoogleUser } from './google'

/**
 * Finds the customer by Google ID, or creates one. Returns null for a blocked account.
 * An email already held by a different Google ID fails on the unique index instead of being merged.
 */
export async function signInCustomer(payload: Payload, user: GoogleUser): Promise<number | null> {
  const found = await payload.find({
    collection: 'customers',
    where: { googleSub: { equals: user.sub } },
    limit: 1,
    depth: 0,
  })
  const existing = found.docs[0]
  if (existing?.blocked) return null

  const data = { email: user.email, name: user.name, lastLoginAt: new Date().toISOString() }
  const saved = existing
    ? await payload.update({ collection: 'customers', id: existing.id, data })
    : await payload.create({ collection: 'customers', data: { ...data, googleSub: user.sub } })
  return saved.id
}
