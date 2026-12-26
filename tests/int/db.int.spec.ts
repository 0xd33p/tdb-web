import 'dotenv/config'

import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '../../src/payload.config'

// Cần CSDL đã chạy migration: pnpm migrate
describe('CSDL', () => {
  let payload: Payload

  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  afterAll(async () => {
    await payload.destroy()
  })

  it('có bảng admins sau khi migrate', async () => {
    await expect(payload.count({ collection: 'admins' })).resolves.toHaveProperty('totalDocs')
  })

  it('khách vãng lai không đọc được danh sách admin', async () => {
    await expect(payload.find({ collection: 'admins', overrideAccess: false })).rejects.toThrow()
  })
})
