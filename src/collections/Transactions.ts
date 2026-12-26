import type { CollectionConfig, Field } from 'payload'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

export const transactionResults = [
  { label: 'Khớp đơn, đã duyệt', value: 'matched' },
  { label: 'Sai số tiền', value: 'amount-mismatch' },
  { label: 'Không tìm thấy đơn', value: 'no-order' },
  { label: 'Sai tài khoản nhận', value: 'wrong-account' },
  { label: 'Đơn đã trả trước đó (cần hoàn)', value: 'extra-payment' },
  { label: 'Đơn đã huỷ', value: 'cancelled-order' },
]

const readOnly = (field: Field): Field => ({ ...field, admin: { readOnly: true } }) as Field

/** Incoming transfers reported by SePay. `sepayId` is unique, so one is never applied twice. */
export const Transactions: CollectionConfig = {
  slug: 'transactions',
  labels: { singular: 'Giao dịch', plural: 'Giao dịch' },
  admin: {
    useAsTitle: 'content',
    defaultColumns: ['content', 'amount', 'result', 'order', 'createdAt'],
  },
  access: { create: () => false, read: adminOnly, update: () => false, delete: () => false },
  fields: [
    readOnly({ name: 'sepayId', label: 'Mã giao dịch SePay', type: 'text', required: true, unique: true }),
    readOnly({ name: 'amount', label: 'Số tiền (VND)', type: 'number', required: true }),
    readOnly({ name: 'content', label: 'Nội dung', type: 'text' }),
    readOnly({ name: 'result', label: 'Kết quả', type: 'select', required: true, options: transactionResults }),
    readOnly({ name: 'order', label: 'Đơn hàng', type: 'relationship', relationTo: 'orders' }),
    readOnly({ name: 'gateway', label: 'Ngân hàng', type: 'text' }),
    readOnly({ name: 'accountNumber', label: 'Tài khoản nhận', type: 'text' }),
    readOnly({ name: 'referenceCode', label: 'Mã tham chiếu', type: 'text' }),
  ],
}
