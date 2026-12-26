import config from '@payload-config'
import { getPayload } from 'payload'

import { runSequence } from './sequence'

export function startSequence() {
  const minutes = Number(process.env.SEQUENCE_INTERVAL_MINUTES) || 60
  const tick = async () => {
    const payload = await getPayload({ config })
    try {
      const sent = await runSequence(payload)
      if (sent) payload.logger.info(`Email sequence: sent ${sent}`)
    } catch (error) {
      payload.logger.error({ err: error, msg: 'Email sequence failed' })
    }
  }
  setInterval(() => void tick().catch(() => {}), minutes * 60_000).unref()
}
