import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Integrations } from './globals/Integrations'
import { SiteSettings } from './globals/SiteSettings'
import { emailAdapter } from './lib/email'
import { requireEnv } from './lib/env'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  // Đặt ở production để link đặt lại mật khẩu không phụ thuộc header Host của request.
  serverURL: process.env.SERVER_URL || '',
  admin: {
    user: Admins.slug,
    // Không gọi Gravatar, tránh lộ hash email admin ra dịch vụ ngoài.
    avatar: 'default',
    importMap: { baseDir: dirname },
    components: {
      graphics: {
        Logo: '/components/AdminBrand#Logo',
        Icon: '/components/AdminBrand#Icon',
      },
    },
    meta: { icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/logo-square-light.svg' }] },
  },
  collections: [Admins, Media],
  globals: [SiteSettings, Integrations],
  editor: lexicalEditor(),
  secret: requireEnv('PAYLOAD_SECRET'),
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: requireEnv('DATABASE_URL') },
    // Schema chỉ thay đổi qua migration, kể cả khi dev.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    // Production tự chạy migration khi khởi động, nên CSDL trống cũng cài được.
    prodMigrations: migrations,
  }),
  email: emailAdapter,
  sharp,
})
