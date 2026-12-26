import { createHmac } from 'crypto'
import { describe, expect, it } from 'vitest'

import { findOrderCode, newOrderCode } from '../../src/features/orders/code'
import { parseTransfer, verifySignature } from '../../src/features/orders/sepay'

const sign = (body: string, ts: number, secret = 'k') =>
  `sha256=${createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex')}`

describe('SePay webhook', () => {
  const now = Math.floor(Date.now() / 1000)
  const body = '{"id":1,"transferType":"in","transferAmount":199000,"content":"abc"}'

  it('accepts only the exact body signed with the key, within the window', () => {
    expect(verifySignature('k', body, sign(body, now), String(now))).toBe(true)
    expect(verifySignature('k', `${body} `, sign(body, now), String(now))).toBe(false)
    expect(verifySignature('k', body, sign(body, now, 'other'), String(now))).toBe(false)
    expect(verifySignature('k', body, sign(body, now - 90_000), String(now - 90_000))).toBe(false)
    expect(verifySignature('k', body, null, String(now))).toBe(false)
    expect(verifySignature('', body, sign(body, now, ''), String(now))).toBe(false)
  })

  it('rejects bodies without an id or amount', () => {
    expect(parseTransfer(body)).toMatchObject({ sepayId: '1', incoming: true, amount: 199000 })
    for (const bad of ['', 'null', '{}', '{"id":1}', '{"transferAmount":1}']) {
      expect(parseTransfer(bad)).toBeNull()
    }
  })
})

describe('order code', () => {
  it('is found inside a bank-rewritten description', () => {
    const code = newOrderCode()
    expect(findOrderCode(`MBVCB.123.${code.toLowerCase()}.CT tu 0123`)).toBe(code)
    expect(findOrderCode('TDB123')).toBeNull()
    expect(findOrderCode('TDB123456789')).toBeNull()
  })
})
