import { createHmac, timingSafeEqual } from 'crypto'

import { requireEnv } from '../env'

const mac = (purpose: string, body: string) =>
  createHmac('sha256', `${purpose}:${requireEnv('PAYLOAD_SECRET')}`).update(body).digest('base64url')

/** HMAC-signed, expiring value for cookies. `purpose` keeps one kind from being used as another. */
export function seal(purpose: string, data: unknown, maxAgeSeconds: number): string {
  const exp = Math.floor(Date.now() / 1000) + maxAgeSeconds
  const body = Buffer.from(JSON.stringify({ data, exp })).toString('base64url')
  return `${body}.${mac(purpose, body)}`
}

export function unseal<T>(purpose: string, value: string | undefined): T | null {
  const [body, signature, extra] = value?.split('.') ?? []
  if (!body || !signature || extra !== undefined) return null
  const expected = Buffer.from(mac(purpose, body))
  const given = Buffer.from(signature)
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  const { data, exp } = JSON.parse(Buffer.from(body, 'base64url').toString()) as {
    data: T
    exp: number
  }
  return exp > Date.now() / 1000 ? data : null
}
