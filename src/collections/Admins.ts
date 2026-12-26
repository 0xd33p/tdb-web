import { APIError, type CollectionConfig } from 'payload'

/** Administrators only. Customers are a separate, non-auth collection (Customers.ts). */
export const Admins: CollectionConfig = {
  slug: 'admins',
  admin: { useAsTitle: 'email' },
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  fields: [],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        // Blocks Payload's create-first-user screen: the first admin is created via /setup only.
        // context can only be set by server code; HTTP requests cannot forge it.
        if (operation === 'create' && !req.user && !req.context.fromSetup) {
          throw new APIError('Tạo tài khoản quản trị qua /setup.', 403, undefined, true)
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ req }) => {
        const { totalDocs } = await req.payload.count({ collection: 'admins', req })
        if (totalDocs <= 1) {
          throw new APIError('Không thể xoá admin cuối cùng.', 400, undefined, true)
        }
      },
    ],
  },
}
