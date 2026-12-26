import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

/** Docker/Coolify healthcheck: 200 when both the app and the database respond. */
export async function GET() {
  try {
    const payload = await getPayload({ config })
    await payload.count({ collection: 'admins' })
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 503 })
  }
}
