export const CALLBACK_PATH = '/api/auth/google/callback'

/**
 * Public origin of the site. Production never trusts the request's Host header: it uses SERVER_URL,
 * then the site URL from /admin. In development the request origin (localhost:3000) is used.
 */
export function publicOrigin(requestUrl: string, siteUrl?: string | null): string {
  const configured =
    process.env.SERVER_URL || (process.env.NODE_ENV === 'production' ? siteUrl : '')
  return new URL(configured || requestUrl).origin
}

/** Only same-site paths, so `?next=` cannot send the visitor elsewhere. */
export function safeNext(value: string | null | undefined): string {
  const fallback = '/tai-khoan'
  if (!value?.startsWith('/') || /[\\\s]/.test(value) || value.startsWith('//')) return fallback
  return value
}
