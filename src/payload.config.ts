import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Admins } from './collections/Admins'
import { Coupons } from './collections/Coupons'
import { Customers } from './collections/Customers'
import { Emails } from './collections/Emails'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Posts } from './collections/Posts'
import { Subscribers } from './collections/Subscribers'
import { Topics } from './collections/Topics'
import { Transactions } from './collections/Transactions'
import { Workflows } from './collections/Workflows'
import { Integrations } from './globals/Integrations'
import { Marketing } from './globals/Marketing'
import { Policies } from './globals/Policies'
import { SiteSettings } from './globals/SiteSettings'
import { emailAdapter } from './lib/email'
import { requireEnv } from './lib/env'
import { migrations } from './migrations'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  // Set in production so password reset links do not depend on the request Host header.
  serverURL: process.env.SERVER_URL || '',
  admin: {
    user: Admins.slug,
    // No Gravatar, so the admin email hash is not sent to a third party.
    avatar: 'default',
    importMap: { baseDir: dirname },
    components: {
      graphics: {
        Logo: '/shared/components/AdminBrand#Logo',
        Icon: '/shared/components/AdminBrand#Icon',
      },
    },
    meta: { icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/logo-square-light.svg' }] },
  },
  collections: [Admins, Media, Workflows, Topics, Posts, Subscribers, Customers, Orders, Transactions, Coupons, Emails],
  globals: [SiteSettings, Marketing, Policies, Integrations],
  editor: lexicalEditor(),
  secret: requireEnv('PAYLOAD_SECRET'),
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: requireEnv('DATABASE_URL') },
    // Schema changes only through migrations, in development too.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    // Production runs migrations on start, so an empty database can be installed.
    prodMigrations: migrations,
  }),
  email: emailAdapter,
  sharp,
})
