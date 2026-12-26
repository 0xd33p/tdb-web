import type { GlobalConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const Marketing: GlobalConfig = {
  slug: 'marketing',
  label: 'Quà đăng ký',
  access: { read: adminOnly, update: adminOnly },
  fields: [
    { name: 'giftTitle', label: 'Tên quà tặng (hiện ở ô đăng ký)', type: 'text' },
    {
      name: 'giftUrl',
      label: 'Liên kết nhận quà',
      type: 'text',
      validate: (value: unknown) =>
        !value || /^https:\/\/\S+$/.test(String(value)) || 'Liên kết phải bắt đầu bằng https://',
    },
  ],
}
