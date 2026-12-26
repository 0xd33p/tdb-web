import type { CollectionConfig } from 'payload'

/** Chỉ dành cho quản trị. Tài khoản khách sẽ là collection riêng (DIN-31). */
export const Admins: CollectionConfig = {
  slug: 'admins',
  admin: { useAsTitle: 'email' },
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  fields: [],
}
