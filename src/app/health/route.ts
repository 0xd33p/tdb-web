import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

/** Dùng cho healthcheck của Docker/Coolify: 200 khi app và CSDL đều trả lời. */
export async function GET() {
  try {
    const payload = await getPayload({ config })
    await payload.count({ collection: 'admins' })
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 503 })
  }
}
