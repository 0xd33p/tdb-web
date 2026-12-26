import { after } from 'next/server'
import type { CollectionConfig } from 'payload'

import { sendPaidEmail } from '../lib/orders/notify'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const orderStatuses = [
  { label: 'Chờ chuyển khoản', value: 'pending' },
  { label: 'Đã thanh toán', value: 'paid' },
  { label: 'Cần kiểm tra', value: 'review' },
  { label: 'Đã huỷ', value: 'cancelled' },
]

/**
 * Created only by the buy action; paid by the SePay webhook or by an admin. Email and title are
 * copied so the record survives deleting the customer (accounting records must be kept).
 */
export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: { singular: 'Đơn hàng', plural: 'Đơn hàng' },
  admin: {
    useAsTitle: 'code',
    defaultColumns: ['code', 'customerEmail', 'workflowTitle', 'amount', 'status', 'createdAt'],
    description: 'Duyệt tay: đổi Trạng thái sang "Đã thanh toán" sau khi đã thấy tiền về.',
  },
  access: { create: () => false, read: adminOnly, update: adminOnly, delete: () => false },
  fields: [
    { name: 'code', label: 'Mã đơn', type: 'text', required: true, unique: true, admin: { readOnly: true } },
    { name: 'status', label: 'Trạng thái', type: 'select', required: true, defaultValue: 'pending', options: orderStatuses },
    { name: 'amount', label: 'Số tiền (VND)', type: 'number', required: true, admin: { readOnly: true } },
    { name: 'couponCode', label: 'Mã giảm giá', type: 'text', admin: { readOnly: true } },
    { name: 'customer', label: 'Khách hàng', type: 'relationship', relationTo: 'customers', admin: { readOnly: true } },
    { name: 'customerEmail', label: 'Email khách', type: 'email', required: true, admin: { readOnly: true } },
    { name: 'workflow', label: 'Workflow', type: 'relationship', relationTo: 'workflows', admin: { readOnly: true } },
    { name: 'workflowTitle', label: 'Tên workflow', type: 'text', required: true, admin: { readOnly: true } },
    { name: 'paidAt', label: 'Thanh toán lúc', type: 'date', admin: { readOnly: true } },
    { name: 'emailedAt', label: 'Đã gửi email lúc', type: 'date', admin: { readOnly: true } },
    { name: 'note', label: 'Ghi chú', type: 'textarea' },
  ],
  hooks: {
    afterChange: [
      ({ doc, previousDoc, req }) => {
        // Manual approval in /admin. The webhook sends its own email after its transaction commits.
        if (req.user && doc.status === 'paid' && previousDoc?.status !== 'paid') {
          after(() => sendPaidEmail(req.payload, doc.id))
        }
      },
    ],
    beforeChange: [
      ({ data, originalDoc }) => {
        if (data.status === 'paid' && originalDoc?.status !== 'paid') {
          data.paidAt = new Date().toISOString()
        }
        return data
      },
    ],
  },
}
