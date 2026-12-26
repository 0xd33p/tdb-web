import type { Payload } from 'payload'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { signInCustomer } from '../../src/features/auth/customers'
import { authorizeUrl, newAttempt, readIdToken } from '../../src/features/auth/google'
import { seal, unseal } from '../../src/lib/token'
import { publicOrigin } from '../../src/lib/origin'
import { safeNext } from '../../src/features/auth/urls'

beforeAll(() => {
  process.env.PAYLOAD_SECRET ||= 'test-secret'
})
afterEach(() => vi.unstubAllEnvs())

describe('sealed cookies', () => {
  it('rejects tampering, another purpose and expiry', () => {
    const value = seal('session', 7, 60)
    expect(unseal('session', value)).toBe(7)
    expect(unseal('google', value)).toBeNull()
    expect(unseal('session', `x${value}`)).toBeNull()
    expect(unseal('session', `${value}.x`)).toBeNull()
    expect(unseal('session', seal('session', 7, -1))).toBeNull()
  })
})

describe('Google sign-in', () => {
  const token = (claims: object) =>
    `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`
  const good = {
    iss: 'https://accounts.google.com',
    aud: 'client',
    nonce: 'n',
    exp: Date.now() / 1000 + 60,
    sub: '1',
    email: 'A@Example.com',
    email_verified: true,
  }

  it('sends state, nonce and a PKCE challenge, never the verifier', () => {
    const attempt = newAttempt('/tai-khoan')
    const url = new URL(authorizeUrl('client', 'http://localhost:3000/cb', attempt))
    expect(url.searchParams.get('state')).toBe(attempt.state)
    expect(url.searchParams.get('nonce')).toBe(attempt.nonce)
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.toString()).not.toContain(attempt.verifier)
  })

  it('accepts only a matching, unexpired token with a verified email', () => {
    expect(readIdToken(token(good), 'client', 'n').email).toBe('a@example.com')
    for (const bad of [
      { aud: 'other' },
      { iss: 'https://evil.example' },
      { nonce: 'other' },
      { exp: 1 },
      { email_verified: false },
    ]) {
      expect(() => readIdToken(token({ ...good, ...bad }), 'client', 'n')).toThrow()
    }
  })

  it('does not sign in a blocked customer', async () => {
    const payload = {
      find: vi.fn().mockResolvedValue({ docs: [{ id: 1, blocked: true }] }),
      update: vi.fn(),
    }
    const user = { sub: '1', email: 'a@example.com', name: '' }
    expect(await signInCustomer(payload as unknown as Payload, user)).toBeNull()
    expect(payload.update).not.toHaveBeenCalled()
  })
})

describe('redirect targets', () => {
  it('keeps ?next= on this site', () => {
    expect(safeNext('/workflows/a?x=1')).toBe('/workflows/a?x=1')
    for (const bad of [null, 'https://evil.example', '//evil.example', '/\\evil.example', '/\t/a']) {
      expect(safeNext(bad)).toBe('/tai-khoan')
    }
  })

  it('ignores the request host in production', () => {
    vi.stubEnv('SERVER_URL', '')
    vi.stubEnv('NODE_ENV', 'production')
    expect(publicOrigin('http://evil.example/x', 'https://thedeepbuild.com')).toBe(
      'https://thedeepbuild.com',
    )
    vi.stubEnv('NODE_ENV', 'development')
    expect(publicOrigin('http://localhost:3000/x', 'https://thedeepbuild.com')).toBe(
      'http://localhost:3000',
    )
  })
})
