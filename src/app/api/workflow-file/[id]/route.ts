import config from '@payload-config'
import { randomBytes } from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { publicOrigin } from '@/lib/auth/urls'
import { putFile, safeFileName, storage } from '@/lib/files/r2'
import { MAX_UPLOAD_BYTES } from '@/lib/files/limits'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/** Admin upload of a workflow's paid .zip. The body is the raw file. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config })
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const origin = request.headers.get('origin')
  if (origin && origin !== publicOrigin(request.url, site.siteUrl)) return fail('Sai nguồn.', 403)
  // Only administrators are Payload users.
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return fail('Cần đăng nhập quản trị.', 401)

  const id = Number((await params).id)
  const workflow = Number.isInteger(id)
    ? await payload.findByID({ collection: 'workflows', id, depth: 0, disableErrors: true })
    : null
  if (!workflow) return fail('Không tìm thấy workflow.', 404)

  if (Number(request.headers.get('content-length')) > MAX_UPLOAD_BYTES) {
    return fail('Tệp quá lớn.', 413)
  }
  const body = new Uint8Array(await request.arrayBuffer())
  if (body.length > MAX_UPLOAD_BYTES) return fail('Tệp quá lớn.', 413)
  // Every zip starts with "PK".
  if (body[0] !== 0x50 || body[1] !== 0x4b) return fail('Chỉ nhận tệp .zip.', 415)

  const target = await storage(payload)
  if (!target) return fail('Chưa nhập đủ 4 ô Cloudflare R2 trong Kết nối dịch vụ.', 409)

  const fileName = safeFileName(request.nextUrl.searchParams.get('name') ?? '')
  // A new key every time, so an upload never overwrites a file someone may be downloading.
  const fileKey = `workflows/${id}/${randomBytes(8).toString('hex')}-${fileName}`
  try {
    await putFile(target, fileKey, body)
  } catch (error) {
    payload.logger.error({ err: error, msg: 'R2 upload failed' })
    return fail('R2 từ chối tệp. Kiểm tra Account ID, bucket và khoá.', 502)
  } finally {
    target.client.destroy()
  }
  await payload.update({
    collection: 'workflows',
    id,
    data: { fileKey, fileName, fileSize: body.length },
  })
  return NextResponse.json({ fileName, fileSize: body.length })
}
