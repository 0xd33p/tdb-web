import type { CollectionConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

/**
 * People who sign in with Google. Deliberately not a Payload auth collection: access rules treat
 * any `req.user` as an administrator, so customers must never become one. Their session is a
 * separate cookie (lib/auth/session.ts). Rows are only created by the Google callback.
 */
export const Customers: CollectionConfig = {
  slug: 'customers',
  labels: { singular: 'Khách hàng', plural: 'Khách hàng' },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'name', 'lastLoginAt', 'blocked'] },
  access: { create: () => false, read: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'email', label: 'Email', type: 'email', required: true, unique: true, admin: { readOnly: true } },
    { name: 'name', label: 'Tên', type: 'text', admin: { readOnly: true } },
    { name: 'googleSub', label: 'Google ID', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    { name: 'blocked', label: 'Chặn đăng nhập', type: 'checkbox', defaultValue: false },
    { name: 'lastLoginAt', label: 'Đăng nhập gần nhất', type: 'date', admin: { readOnly: true } },
  ],
}
