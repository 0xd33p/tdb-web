import 'dotenv/config'

import { getPayload, type Payload } from 'payload'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { decrypt } from '../../src/lib/crypto'
import { validate, type SetupInput } from '../../src/features/setup/input'
import { tokenError } from '../../src/features/setup/token'

// These tests WIPE the database, so they only run against a separate *_test database.
const url = process.env.TEST_DATABASE_URL
if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error('Set TEST_DATABASE_URL to a database whose name ends with _test')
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

  it('stores a newsletter address once and rejects invalid ones', async () => {
    const { subscribe } = await import('../../src/features/marketing/subscribe')
    expect(await subscribe(payload, 'not-an-email')).toBe(false)
    expect(await subscribe(payload, ' Fan@Example.com ')).toBe(true)
    expect(await subscribe(payload, 'fan@example.com')).toBe(true)
    expect((await payload.count({ collection: 'subscribers' })).totalDocs).toBe(1)
  })

  it('adds an existing or new address to the course waitlist', async () => {
    const { subscribe } = await import('../../src/features/marketing/subscribe')
    await subscribe(payload, 'fan@example.com', true)
    await subscribe(payload, 'fan@example.com')
    const { docs } = await payload.find({ collection: 'subscribers' })
    expect(docs).toHaveLength(1)
    expect(docs[0]!.courseWaitlist).toBe(true)
  })

  it('shows only published workflows and builds the slug from the title', async () => {
    const { findWorkflow, getWorkflows } = await import('../../src/features/workflows/queries')
    const [topic] = (await payload.find({ collection: 'topics', sort: 'order' })).docs
    const data = { summary: 'Mô tả', price: 199000, topic: topic.id }
    await payload.create({
      collection: 'workflows',
      data: { ...data, title: 'Đổi mới 1% mỗi ngày', slug: '', published: true },
    })
    await payload.create({
      collection: 'workflows',
      data: { ...data, title: 'Bản nháp', slug: '', featured: true },
    })
    expect((await getWorkflows({}, payload)).map((w) => w.slug)).toEqual(['doi-moi-1-moi-ngay'])
    expect(await getWorkflows({ featured: true }, payload)).toEqual([])
    expect(await findWorkflow('ban-nhap', payload)).toBeNull()
  })

  it('publishes posts with a date and keeps drafts hidden', async () => {
    const { findPost, getPosts } = await import('../../src/features/posts/queries')
    const content = {
      root: { type: 'root', version: 1, format: '' as const, indent: 0, direction: null,
        children: [{ type: 'paragraph', version: 1, children: [{ type: 'text', version: 1, text: 'Nội dung' }] }],
      },
    }
    const data = { excerpt: 'Tóm tắt', content }
    const draft = await payload.create({
      collection: 'posts',
      data: { ...data, title: 'Bài nháp', slug: '' },
    })
    expect(draft.publishedAt).toBeFalsy()
    expect(await findPost('bai-nhap', payload)).toBeNull()

    const live = await payload.update({
      collection: 'posts',
      id: draft.id,
      data: { published: true },
    })
    expect(live.publishedAt).toBeTruthy()
    expect((await getPosts(payload)).map((p) => p.slug)).toEqual(['bai-nhap'])
  })

  it('seeds topics, requires one per workflow and protects topics in use', async () => {
    const { getWorkflows } = await import('../../src/features/workflows/queries')
    const { filterByTopic } = await import('../../src/features/workflows/topics')
    const { docs: topics } = await payload.find({ collection: 'topics', sort: 'order' })
    expect(topics).toHaveLength(8)

    await expect(
      payload.create({
        collection: 'workflows',
        data: { title: 'Thiếu chủ đề', slug: '', summary: 'x', price: 0 },
      }),
    ).rejects.toThrow(/Chủ đề chính/)

    const published = await getWorkflows({}, payload)
    const all = filterByTopic(published, 'khong-co')
    expect(all.topics.map((t) => t.slug)).toEqual([topics[0].slug])
    expect(all.shown).toHaveLength(published.length)
    expect(filterByTopic(published, topics[0].slug).shown).toHaveLength(1)

    await expect(payload.delete({ collection: 'topics', id: topics[0].id })).rejects.toThrow(
      /đang có workflow/,
    )
  })

  it('blocks creating an admin outside /setup', async () => {
    await expect(
      payload.create({
        collection: 'admins',
        data: { email: 'attacker@example.com', password: 'mat-khau-rat-dai-123' },
      }),
    ).rejects.toThrow(/setup/)
    expect(await countAdmins()).toBe(0)
  })

  it('leaves nothing behind when a step fails', async () => {
    const { install } = await import('../../src/features/setup/install')
    const broken = { data: Buffer.from('not an image'), name: 'a.png', mimetype: 'image/png', size: 12 }
    await expect(install(payload, input, broken)).rejects.toThrow()
    expect(await countAdmins()).toBe(0)
  })

  it('installs, encrypts secrets and locks itself', async () => {
    const { install } = await import('../../src/features/setup/install')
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

  it('does not let an admin reopen /setup by clearing the install timestamp', async () => {
    const { docs } = await payload.find({ collection: 'admins' })
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { setupCompletedAt: null },
      user: { ...docs[0], collection: 'admins' },
      overrideAccess: false,
    })
    expect((await payload.findGlobal({ slug: 'site-settings' })).setupCompletedAt).toBeTruthy()
  })

  it('keeps the last admin and hides secrets from visitors', async () => {
    const { docs } = await payload.find({ collection: 'admins' })
    await expect(payload.delete({ collection: 'admins', id: docs[0].id })).rejects.toThrow()
    await expect(
      payload.findGlobal({ slug: 'integrations', overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('validates input and SETUP_TOKEN', () => {
    expect(validate(input)).toEqual([])
    expect(validate({ ...input, adminPassword: 'ngan', r2Bucket: 'x' }).length).toBeGreaterThan(1)

    process.env.SETUP_TOKEN = 'a'.repeat(32)
    expect(tokenError('a'.repeat(32))).toBeNull()
    expect(tokenError('sai')).toBeTruthy()
    process.env.SETUP_TOKEN = ''
    expect(tokenError('')).toBeTruthy()
  })
})
