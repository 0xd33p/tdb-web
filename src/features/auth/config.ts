import type { Payload } from 'payload'

import { decrypt } from '@/lib/crypto'
import type { GoogleClient } from './google'

/** Read from /admin (Kết nối dịch vụ), never from environment variables. Server only. */
export async function googleClient(payload: Payload): Promise<GoogleClient | null> {
  const settings = await payload.findGlobal({ slug: 'integrations', depth: 0 })
  const clientId = settings.googleClientId?.trim()
  const clientSecret = decrypt(settings.googleClientSecret)
  return clientId && clientSecret ? { clientId, clientSecret } : null
}
