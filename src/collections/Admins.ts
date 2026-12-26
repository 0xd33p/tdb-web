import { APIError, type CollectionConfig } from 'payload'

/** Chỉ dành cho quản trị. Tài khoản khách sẽ là collection riêng (DIN-31). */
export const Admins: CollectionConfig = {
  slug: 'admins',
  admin: { useAsTitle: 'email' },
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  fields: [],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        // Chặn màn hình "tạo admin đầu tiên" của Payload: admin đầu tiên chỉ tạo qua /setup.
        // context chỉ đặt được từ code phía server, request HTTP không giả được.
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
