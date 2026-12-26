import { createHash, timingSafeEqual } from 'crypto'

export const MIN_TOKEN_LENGTH = 16

export function tokenError(input: string): string | null {
  const expected = process.env.SETUP_TOKEN ?? ''
  if (expected.length < MIN_TOKEN_LENGTH) {
    return `Server chưa đặt SETUP_TOKEN (tối thiểu ${MIN_TOKEN_LENGTH} ký tự).`
  }
  const hash = (v: string) => createHash('sha256').update(v).digest()
  return timingSafeEqual(hash(input), hash(expected)) ? null : 'SETUP_TOKEN không đúng.'
}
