import type { GlobalConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

const override = (name: string, label: string) => ({
  name,
  label,
  type: 'richText' as const,
  admin: { description: 'Để trống thì web hiện bản soạn sẵn. Nhập vào đây để thay toàn bộ.' },
})

export const Policies: GlobalConfig = {
  slug: 'policies',
  label: 'Chính sách',
  access: { read: adminOnly, update: adminOnly },
  fields: [
    { name: 'sellerName', label: 'Người bán (họ tên hoặc tên hộ kinh doanh)', type: 'text' },
    { name: 'contactEmail', label: 'Email liên hệ công khai', type: 'email' },
    override('privacy', 'Chính sách bảo mật'),
    override('terms', 'Điều khoản sử dụng'),
    override('refund', 'Chính sách hoàn tiền'),
  ],
}
