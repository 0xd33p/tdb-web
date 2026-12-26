import type { Payload } from 'payload'

import { sendToSubscriber } from './mail'

const DAY = 86_400_000
/** Keeps a run well inside a small mail plan; the rest goes out on the next run. */
const PER_RUN = 20

type Step = { delayDays: number }

/** The next unsent email, once enough days have passed since confirmation. */
export function dueStep<T extends Step>(
  steps: T[],
  confirmedAt: string,
  lastDay: number,
  now = Date.now(),
): T | null {
  const next = steps
    .filter((step) => step.delayDays > lastDay)
    .sort((a, b) => a.delayDays - b.delayDays)[0]
  return next && Date.parse(confirmedAt) + next.delayDays * DAY <= now ? next : null
}

let running = false

export async function runSequence(payload: Payload, now = Date.now()): Promise<number> {
  if (running) return 0
  running = true
  try {
    const { docs: steps } = await payload.find({
      collection: 'sequence-emails',
      where: { active: { equals: true } },
      pagination: false,
    })
    if (!steps.length) return 0
    const { docs: subscribers } = await payload.find({
      collection: 'subscribers',
      where: { status: { equals: 'active' } },
      pagination: false,
      sort: 'lastDay',
    })
    let sent = 0
    for (const subscriber of subscribers) {
      if (sent >= PER_RUN) break
      const lastDay = subscriber.lastDay ?? 0
      const step = subscriber.confirmedAt
        ? dueStep(steps, subscriber.confirmedAt, lastDay, now)
        : null
      if (!step) continue
      // Marked before sending: a crash skips one email rather than repeating it.
      const mark = (value: number) =>
        payload.update({ collection: 'subscribers', id: subscriber.id, data: { lastDay: value } })
      await mark(step.delayDays)
      if (!(await sendToSubscriber(payload, subscriber, step.subject, step.body))) {
        await mark(lastDay)
        break
      }
      sent++
    }
    return sent
  } finally {
    running = false
  }
}
