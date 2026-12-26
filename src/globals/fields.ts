import type { TextField } from 'payload'

import { encrypt } from '../lib/crypto'

/** Secret field: stored encrypted; /admin only shows the "enc:v1:..." string. */
export const secret = (name: string, label: string): TextField => ({
  name,
  label,
  type: 'text',
  admin: { description: 'Được mã hoá khi lưu. Nhập giá trị mới để thay.' },
  hooks: {
    beforeChange: [({ value }) => (typeof value === 'string' ? encrypt(value.trim()) : value)],
  },
})
