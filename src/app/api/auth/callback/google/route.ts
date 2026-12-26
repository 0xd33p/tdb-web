import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { googleClient } from '@/features/auth'
import { signInCustomer } from '@/features/auth'
import { exchangeCode, type Attempt } from '@/features/auth'
import { cookieOptions, SESSION_COOKIE, SESSION_SECONDS, sessionValue } from '@/features/auth'
import { unseal } from '@/lib/token'
import { publicOrigin } from '@/lib/origin'
import { CALLBACK_PATH } from '@/features/auth'

export const dynamic = 'force-dynamic'

/** Google returns here with a one-time code. */
export async function GET(request: NextRequest) {
  const payload = await getPayload({ config })
  const site = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const origin = publicOrigin(request.url, site.siteUrl)
  const query = request.nextUrl.searchParams

  const finish = (path: string, customerId?: number) => {
    const response = NextResponse.redirect(new URL(path, origin))
    response.cookies.set('tdb_google', '', cookieOptions(origin, 0))
    if (customerId) {
      response.cookies.set(
        SESSION_COOKIE,
        sessionValue(customerId),
        cookieOptions(origin, SESSION_SECONDS),
      )
    }
    return response
  }

  const attempt = unseal<Attempt>('google', request.cookies.get('tdb_google')?.value)
  const code = query.get('code')
  if (query.get('error')) return finish('/tai-khoan?loi=huy')
  if (!attempt || !code || query.get('state') !== attempt.state) {
    return finish('/tai-khoan?loi=het-han')
  }

  try {
    const client = await googleClient(payload)
    if (!client) return finish('/tai-khoan?loi=cau-hinh')
    const user = await exchangeCode(client, code, origin + CALLBACK_PATH, attempt)
    const id = await signInCustomer(payload, user)
    return id ? finish(attempt.next, id) : finish('/tai-khoan?loi=bi-chan')
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Google sign-in failed' })
    return finish('/tai-khoan?loi=that-bai')
  }
}
