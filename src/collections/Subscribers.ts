import type { CollectionConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const subscriberStatuses = [
  { label: 'Chờ xác nhận', value: 'pending' },
  { label: 'Đã xác nhận', value: 'active' },
  { label: 'Đã huỷ', value: 'unsubscribed' },
]

/** Newsletter sign-ups. Only `active` (confirmed) addresses receive marketing email. */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Người đăng ký', plural: 'Người đăng ký email' },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'status', 'courseWaitlist', 'createdAt'] },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'status', label: 'Trạng thái', type: 'select', required: true, defaultValue: 'pending', options: subscriberStatuses },
    { name: 'courseWaitlist', label: 'Chờ khoá học', type: 'checkbox', defaultValue: false },
    { name: 'confirmedAt', label: 'Xác nhận lúc', type: 'date', admin: { readOnly: true } },
    { name: 'lastDay', label: 'Đã gửi chuỗi đến ngày', type: 'number', defaultValue: 0, admin: { readOnly: true } },
    { name: 'confirmationSentAt', type: 'date', admin: { hidden: true } },
  ],
}
