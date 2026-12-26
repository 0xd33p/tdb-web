import type { CollectionConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

/** The drip sequence sent to confirmed subscribers, counted in days after confirmation. */
export const Emails: CollectionConfig = {
  slug: 'sequence-emails',
  labels: { singular: 'Thư trong chuỗi', plural: 'Chuỗi email' },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'delayDays', 'active'],
    description: 'Chỉ thư được bật mới gửi. Liên kết huỷ nhận thư được tự thêm vào cuối.',
  },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  defaultSort: 'delayDays',
  fields: [
    { name: 'subject', label: 'Tiêu đề', type: 'text', required: true },
    {
      name: 'delayDays',
      label: 'Gửi sau xác nhận (ngày)',
      type: 'number',
      required: true,
      unique: true,
      min: 1,
    },
    {
      name: 'body',
      label: 'Nội dung',
      type: 'textarea',
      required: true,
      admin: { description: 'Văn bản thuần. Dòng trống ngăn đoạn; địa chỉ https:// tự thành liên kết.' },
    },
    { name: 'active', label: 'Đang bật', type: 'checkbox', defaultValue: false },
  ],
}
