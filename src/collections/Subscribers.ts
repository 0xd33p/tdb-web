import type { CollectionConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

/** Newsletter sign-ups. The public form writes through the server action, not the REST API. */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Người đăng ký', plural: 'Người đăng ký email' },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'createdAt'] },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [{ name: 'email', type: 'email', required: true, unique: true }],
}
