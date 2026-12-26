import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { requireEnv } from './lib/env'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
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
  editor: lexicalEditor(),
  secret: requireEnv('PAYLOAD_SECRET'),
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: requireEnv('DATABASE_URL') },
    // Schema chỉ thay đổi qua migration, kể cả khi dev.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  // Dev: gửi vào Mailpit. Không có SMTP_HOST thì Payload chỉ ghi email ra log.
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: 'dev@localhost',
        defaultFromName: 'thedeepbuild (dev)',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 1025),
        },
      })
    : undefined,
  sharp,
})
