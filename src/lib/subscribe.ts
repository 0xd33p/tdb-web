import type { Payload } from 'payload'

/**
 * Stores the address once, and notes interest in the course when asked.
 * Returns false only when the address is invalid.
 */
export async function subscribe(payload: Payload, raw: string, course = false): Promise<boolean> {
  const email = raw.trim().toLowerCase()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false

  const exists = async () =>
    (await payload.count({ collection: 'subscribers', where: { email: { equals: email } } }))
      .totalDocs > 0

  // A repeat sign-up succeeds too, so the form does not reveal who is on the list.
  if (!(await exists())) {
    try {
      await payload.create({ collection: 'subscribers', data: { email, status: 'pending' } })
    } catch (error) {
      // Two identical submissions at once: the unique index rejected the second one.
      if (!(await exists())) throw error
    }
  }
  if (course) {
    await payload.update({
      collection: 'subscribers',
      where: { email: { equals: email } },
      data: { courseWaitlist: true },
    })
  }
  return true
}
