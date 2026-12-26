import type { Payload } from 'payload'

/** Stores the address once. Returns false only when the address is invalid. */
export async function subscribe(payload: Payload, raw: string): Promise<boolean> {
  const email = raw.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false

  const exists = async () =>
    (await payload.count({ collection: 'subscribers', where: { email: { equals: email } } }))
      .totalDocs > 0

  // A repeat sign-up succeeds too, so the form does not reveal who is on the list.
  if (await exists()) return true
  try {
    await payload.create({ collection: 'subscribers', data: { email, status: 'pending' } })
  } catch (error) {
    // Two identical submissions at once: the unique index rejected the second one.
    if (!(await exists())) throw error
  }
  return true
}
