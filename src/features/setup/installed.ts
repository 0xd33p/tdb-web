import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

export async function isInstalled(payload?: Payload): Promise<boolean> {
  const p = payload ?? (await getPayload({ config }))
  const settings = await p.findGlobal({ slug: 'site-settings' })
  return Boolean(settings.setupCompletedAt)
}
