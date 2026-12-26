import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { cookieOptions, SESSION_COOKIE } from '@/lib/auth/session'
import { publicOrigin } from '@/lib/auth/urls'

export async function POST(request: NextRequest) {
  const payload = await getPayload({ config })
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const origin = publicOrigin(request.url, site.siteUrl)
  const from = request.headers.get('origin')
  if (from && from !== origin) return new NextResponse(null, { status: 403 })

  const response = NextResponse.redirect(new URL('/', origin), 303)
  response.cookies.set(SESSION_COOKIE, '', cookieOptions(origin, 0))
  return response
}
