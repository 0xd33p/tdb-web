import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { currentCustomer } from '@/lib/auth/session'
import { publicOrigin } from '@/lib/auth/urls'
import { downloadUrl, storage } from '@/lib/files/r2'

export const dynamic = 'force-dynamic'

/** Checks ownership and payment on every click, then hands out a short-lived link. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const payload = await getPayload({ config })
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const origin = publicOrigin(request.url, site.siteUrl)
  const to = (path: string) => NextResponse.redirect(new URL(path, origin))

  const customer = await currentCustomer()
  if (!customer) {
    return to(`/tai-khoan?next=${encodeURIComponent(`/don-hang/${code}`)}`)
  }
  const { docs } = await payload.find({
    collection: 'orders',
    where: {
      code: { equals: code },
      customer: { equals: customer.id },
      status: { equals: 'paid' },
    },
    limit: 1,
    depth: 1,
  })
  const workflow = docs[0]?.workflow
  if (!workflow || typeof workflow !== 'object') return new NextResponse(null, { status: 404 })

  const source = await storage(payload)
  if (!source || !workflow.fileKey) return to(`/don-hang/${code}`)
  const response = NextResponse.redirect(
    await downloadUrl(source, workflow.fileKey, workflow.fileName ?? workflow.slug ?? ''),
  )
  response.headers.set('Cache-Control', 'no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  return response
}
