import type { TextField } from 'payload'

import { encrypt } from '../lib/crypto'

/** Trường bí mật: lưu dạng mã hoá, trong /admin chỉ thấy chuỗi "enc:v1:...". */
export const secret = (name: string, label: string): TextField => ({
  name,
  label,
  type: 'text',
  admin: { description: 'Được mã hoá khi lưu. Nhập giá trị mới để thay.' },
  hooks: {
    beforeChange: [({ value }) => (typeof value === 'string' ? encrypt(value.trim()) : value)],
  },
})
