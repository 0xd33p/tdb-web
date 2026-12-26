export const CALLBACK_PATH = '/api/auth/callback/google'

/** Only same-site paths, so `?next=` cannot send the visitor elsewhere. */
export function safeNext(value: string | null | undefined): string {
  const fallback = '/tai-khoan'
  if (!value?.startsWith('/') || /[\\\s]/.test(value) || value.startsWith('//')) return fallback
  return value
}
