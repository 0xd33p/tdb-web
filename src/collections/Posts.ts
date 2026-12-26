import type { CollectionConfig } from 'payload'

import { slugify } from '../lib/slug'

const adminOnly = ({ req }: { req: { user: unknown } }) => Boolean(req.user)

/** Blog posts. Public pages read through the local API and filter on `published`. */
export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Bài viết', plural: 'Bài viết' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'published', 'publishedAt'] },
  access: { create: adminOnly, read: adminOnly, update: adminOnly, delete: adminOnly },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
    {
      name: 'slug',
      label: 'Đường dẫn',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar', description: 'Để trống: tự tạo từ tiêu đề.' },
      hooks: {
        beforeValidate: [({ value, data }) => slugify(value || data?.title || '') || value],
      },
    },
    {
      name: 'published',
      label: 'Hiển thị công khai',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Ngày đăng',
      type: 'date',
      admin: { position: 'sidebar', description: 'Để trống: lấy lúc bật hiển thị.' },
      hooks: {
        beforeChange: [
          ({ value, data, originalDoc }) =>
            value ||
            ((data?.published ?? originalDoc?.published) ? new Date().toISOString() : value),
        ],
      },
    },
    {
      name: 'excerpt',
      label: 'Tóm tắt (hiện trên Google)',
      type: 'textarea',
      required: true,
      maxLength: 200,
    },
    { name: 'cover', label: 'Ảnh bìa', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Nội dung', type: 'richText', required: true },
  ],
}
