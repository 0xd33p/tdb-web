import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto'

import { requireEnv } from './env'

const PREFIX = 'enc:v1:'

const key = () => createHash('sha256').update(`settings:${requireEnv('PAYLOAD_SECRET')}`).digest()

/** AES-256-GCM. Empty or already encrypted values are returned unchanged. */
export function encrypt(value: string): string {
  if (!value || value.startsWith(PREFIX)) return value
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()])
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64')
}

export function decrypt(value: string | null | undefined): string {
  if (!value) return ''
  if (!value.startsWith(PREFIX)) return value
  const raw = Buffer.from(value.slice(PREFIX.length), 'base64')
  const decipher = createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12))
  decipher.setAuthTag(raw.subarray(12, 28))
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8')
}
