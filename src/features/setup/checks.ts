import { access, constants, mkdir } from 'fs/promises'
import path from 'path'
import type { Payload } from 'payload'

import { migrations } from '@/migrations/index'

export type Check = { label: string; ok: boolean; detail?: string }

export async function systemChecks(payload: Payload): Promise<Check[]> {
  const run = async (label: string, fn: () => Promise<void>): Promise<Check> => {
    try {
      await fn()
      return { label, ok: true }
    } catch (error) {
      return { label, ok: false, detail: error instanceof Error ? error.message : String(error) }
    }
  }
  return Promise.all([
    run('Kết nối CSDL', async () => {
      await payload.count({ collection: 'admins' })
    }),
    run('Migration đã chạy đủ', async () => {
      const { docs } = await payload.find({ collection: 'payload-migrations', limit: 0, pagination: false })
      const done = new Set(docs.map((d) => d.name))
      const missing = migrations.filter((m) => !done.has(m.name))
      if (missing.length) throw new Error(`Còn thiếu: ${missing.map((m) => m.name).join(', ')}`)
    }),
    run('PAYLOAD_SECRET đủ dài (≥ 32)', async () => {
      if ((process.env.PAYLOAD_SECRET ?? '').length < 32) throw new Error('Tạo bằng: openssl rand -hex 32')
    }),
    run('Ghi được thư mục media', async () => {
      const dir = path.resolve(process.cwd(), 'media')
      await mkdir(dir, { recursive: true })
      await access(dir, constants.W_OK)
    }),
  ])
}
