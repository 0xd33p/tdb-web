import { APIError, type CollectionConfig } from 'payload'

import { slugify } from '../lib/slug'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

/** Workflow topics. The initial set is inserted by the topics migration. */
export const Topics: CollectionConfig = {
  slug: 'topics',
  labels: { singular: 'Chủ đề', plural: 'Chủ đề' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'order'] },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  defaultSort: 'order',
  fields: [
    { name: 'name', label: 'Tên chủ đề', type: 'text', required: true, unique: true },
    {
      name: 'slug',
      label: 'Đường dẫn',
      type: 'text',
      required: true,
      unique: true,
      admin: { description: 'Để trống: tự tạo từ tên.' },
      hooks: {
        beforeValidate: [({ value, data }) => slugify(value || data?.name || '') || value],
      },
    },
    { name: 'order', label: 'Thứ tự (nhỏ đứng trước)', type: 'number', defaultValue: 0 },
  ],
  hooks: {
    beforeDelete: [
      async ({ id, req }) => {
        const { totalDocs } = await req.payload.count({
          collection: 'workflows',
          where: { topic: { equals: id } },
          req,
        })
        if (totalDocs > 0) {
          throw new APIError('Chủ đề đang có workflow. Đổi chủ đề của chúng trước.', 400)
        }
      },
    ],
  },
}
