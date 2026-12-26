import { createHash, randomBytes } from 'crypto'

export type GoogleClient = { clientId: string; clientSecret: string }
export type GoogleUser = { sub: string; email: string; name: string }
export type Attempt = { state: string; nonce: string; verifier: string; next: string }

const random = () => randomBytes(32).toString('base64url')

export const newAttempt = (next: string): Attempt => ({
  state: random(),
  nonce: random(),
  verifier: random(),
  next,
})

export function authorizeUrl(clientId: string, redirectUri: string, attempt: Attempt): string {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: attempt.state,
    nonce: attempt.nonce,
    code_challenge: createHash('sha256').update(attempt.verifier).digest('base64url'),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  }).toString()
  return url.toString()
}

/**
 * The ID token comes straight from Google's token endpoint over TLS, so its signature does not need
 * checking (OpenID Connect Core 3.1.3.7); the claims still do.
 */
export function readIdToken(idToken: string, clientId: string, nonce: string): GoogleUser {
  const claims = JSON.parse(
    Buffer.from(idToken.split('.')[1] ?? '', 'base64url').toString() || '{}',
  ) as Record<string, unknown>
  const valid =
    (claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com') &&
    claims.aud === clientId &&
    claims.nonce === nonce &&
    typeof claims.exp === 'number' &&
    claims.exp > Date.now() / 1000 &&
    claims.email_verified === true &&
    typeof claims.sub === 'string' &&
    typeof claims.email === 'string'
  if (!valid) throw new Error('Google ID token rejected')
  return {
    sub: claims.sub as string,
    email: (claims.email as string).toLowerCase(),
    name: typeof claims.name === 'string' ? claims.name : '',
  }
}

export async function exchangeCode(
  client: GoogleClient,
  code: string,
  redirectUri: string,
  attempt: Attempt,
): Promise<GoogleUser> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code,
      client_id: client.clientId,
      client_secret: client.clientSecret,
      redirect_uri: redirectUri,
      code_verifier: attempt.verifier,
      grant_type: 'authorization_code',
    }),
    signal: AbortSignal.timeout(15_000),
  })
  const body = (await res.json().catch(() => null)) as { id_token?: string; error?: string } | null
  // Google's error code (such as invalid_client) is safe to log; the request body is not.
  if (!res.ok || !body?.id_token) {
    throw new Error(`Google token exchange failed: ${res.status} ${body?.error ?? ''}`)
  }
  return readIdToken(body.id_token, client.clientId, attempt.nonce)
}
