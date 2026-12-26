import config from '@payload-config'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'

import { unsubscribe } from '@/lib/marketing/subscribers'

/** One-click unsubscribe (RFC 8058), called by the mail client. The signed token is the proof. */
export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('t') ?? ''
  const ok = await unsubscribe(await getPayload({ config }), token)
  return new NextResponse(null, { status: ok ? 200 : 400 })
}
