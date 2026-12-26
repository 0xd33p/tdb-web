import 'dotenv/config'

import { getPayload, type Payload } from 'payload'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { decrypt } from '../../src/lib/crypto'
import { validate, type SetupInput } from '../../src/lib/setup/input'
import { tokenError } from '../../src/lib/setup/token'

// Test XOÁ SẠCH CSDL, nên chỉ chạy trên CSDL riêng có tên kết thúc bằng _test.
const url = process.env.TEST_DATABASE_URL
if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error('Đặt TEST_DATABASE_URL trỏ tới CSDL có tên kết thúc bằng _test')
}
process.env.DATABASE_URL = url

const input: SetupInput = {
  adminEmail: 'admin@example.com',
  adminPassword: 'mat-khau-rat-dai-123',
  adminPasswordConfirm: 'mat-khau-rat-dai-123',
  siteName: 'thedeepbuild',
  siteUrl: 'https://example.com/',
  youtube: '',
  tiktok: '',
  facebook: '',
  resendApiKey: 're_secret_value',
  emailFrom: 'hello@example.com',
  emailFromName: '',
  r2AccountId: '',
  r2Bucket: '',
  r2AccessKeyId: '',
  r2SecretAccessKey: '',
  bankCode: '',
  bankAccountNumber: '',
  bankAccountName: '',
  sepayWebhookSecret: '',
  googleClientId: '',
  googleClientSecret: '',
  description: '',
  umamiScriptUrl: '',
  umamiWebsiteId: '',
}

describe('Setup Wizard', () => {
  let payload: Payload

  beforeAll(async () => {
    const client = new pg.Client({ connectionString: url })
    await client.connect()
    await client.query('drop schema public cascade; create schema public')
    await client.end()

    const { default: config } = await import('../../src/payload.config')
    const { migrations } = await import('../../src/migrations')
    payload = await getPayload({ config })
    await payload.db.migrate({ migrations: migrations as never })
  })
  afterAll(async () => {
    await payload.destroy()
  })

  const countAdmins = async () => (await payload.count({ collection: 'admins' })).totalDocs

  it('không cho tạo admin ngoài /setup', async () => {
    await expect(
      payload.create({
        collection: 'admins',
        data: { email: 'attacker@example.com', password: 'mat-khau-rat-dai-123' },
      }),
    ).rejects.toThrow(/setup/)
    expect(await countAdmins()).toBe(0)
  })

  it('lỗi giữa chừng thì không để lại gì', async () => {
    const { install } = await import('../../src/lib/setup/install')
    const broken = { data: Buffer.from('not an image'), name: 'a.png', mimetype: 'image/png', size: 12 }
    await expect(install(payload, input, broken)).rejects.toThrow()
    expect(await countAdmins()).toBe(0)
  })

  it('cài đặt, mã hoá khoá bí mật và tự khoá', async () => {
    const { install } = await import('../../src/lib/setup/install')
    await install(payload, input)

    const site = await payload.findGlobal({ slug: 'site-settings' })
    expect(site.setupCompletedAt).toBeTruthy()
    expect(site.siteUrl).toBe('https://example.com')

    const integrations = await payload.findGlobal({ slug: 'integrations' })
    expect(integrations.resendApiKey).toMatch(/^enc:v1:/)
    expect(decrypt(integrations.resendApiKey)).toBe(input.resendApiKey)

    await expect(install(payload, input)).rejects.toThrow(/đã được cài đặt/)
    expect(await countAdmins()).toBe(1)
  })

  it('admin không mở lại được /setup bằng cách xoá mốc cài đặt', async () => {
    const { docs } = await payload.find({ collection: 'admins' })
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { setupCompletedAt: null },
      user: { ...docs[0], collection: 'admins' },
      overrideAccess: false,
    })
    expect((await payload.findGlobal({ slug: 'site-settings' })).setupCompletedAt).toBeTruthy()
  })

  it('không xoá được admin cuối cùng, khách không đọc được khoá', async () => {
    const { docs } = await payload.find({ collection: 'admins' })
    await expect(payload.delete({ collection: 'admins', id: docs[0].id })).rejects.toThrow()
    await expect(
      payload.findGlobal({ slug: 'integrations', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('kiểm tra đầu vào và SETUP_TOKEN', () => {
    expect(validate(input)).toEqual([])
    expect(validate({ ...input, adminPassword: 'ngan', r2Bucket: 'x' }).length).toBeGreaterThan(1)

    process.env.SETUP_TOKEN = 'a'.repeat(32)
    expect(tokenError('a'.repeat(32))).toBeNull()
    expect(tokenError('sai')).toBeTruthy()
    process.env.SETUP_TOKEN = ''
    expect(tokenError('')).toBeTruthy()
  })
})
