import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { googleClient } from '@/lib/auth/config'
import { authorizeUrl, newAttempt } from '@/lib/auth/google'
import { cookieOptions } from '@/lib/auth/session'
import { seal } from '@/lib/auth/token'
import { CALLBACK_PATH, publicOrigin, safeNext } from '@/lib/auth/urls'

export const dynamic = 'force-dynamic'

/** Starts the Google sign-in. */
export async function GET(request: NextRequest) {
  const payload = await getPayload({ config })
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const origin = publicOrigin(request.url, site.siteUrl)
  const next = safeNext(request.nextUrl.searchParams.get('next'))

  // The state cookie must be set on the same host Google returns to (www vs. apex). Redirect once.
  const host = request.headers.get('host')
  if (host && host !== new URL(origin).host && !request.nextUrl.searchParams.has('canonical')) {
    const url = new URL('/api/auth/google', origin)
    url.search = new URLSearchParams({ next, canonical: '1' }).toString()
    return NextResponse.redirect(url)
  }

  const client = await googleClient(payload)
  if (!client) return NextResponse.redirect(new URL('/tai-khoan?loi=cau-hinh', origin))

  const attempt = newAttempt(next)
  const response = NextResponse.redirect(
    authorizeUrl(client.clientId, origin + CALLBACK_PATH, attempt),
  )
  response.cookies.set('tdb_google', seal('google', attempt, 600), cookieOptions(origin, 600))
  return response
}
