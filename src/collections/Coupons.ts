import type { CollectionConfig } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const Coupons: CollectionConfig = {
  slug: 'coupons',
  labels: { singular: 'Mã giảm giá', plural: 'Mã giảm giá' },
  admin: { useAsTitle: 'code', defaultColumns: ['code', 'type', 'value', 'active', 'expiresAt'] },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    {
      name: 'code',
      label: 'Mã',
      type: 'text',
      required: true,
      unique: true,
      hooks: { beforeValidate: [({ value }) => String(value ?? '').trim().toUpperCase()] },
    },
    {
      name: 'type',
      label: 'Kiểu',
      type: 'select',
      required: true,
      defaultValue: 'percent',
      options: [
        { label: 'Phần trăm (%)', value: 'percent' },
        { label: 'Số tiền (VND)', value: 'amount' },
      ],
    },
    { name: 'value', label: 'Giá trị', type: 'number', required: true, min: 1 },
    { name: 'active', label: 'Đang dùng', type: 'checkbox', defaultValue: true },
    { name: 'expiresAt', label: 'Hết hạn', type: 'date' },
    {
      name: 'maxUses',
      label: 'Số đơn đã trả tiền tối đa',
      type: 'number',
      min: 1,
      admin: { description: 'Để trống: không giới hạn.' },
    },
  ],
}
